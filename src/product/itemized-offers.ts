import type {ProductDatabase} from './db.js';
import {invariant, validateParsed, type OfferPackageTerms} from './domain.js';
import {compileItemizedQuote, ownItemizedCheck, quoteHash, STUDIO_MERCHANT_ID, STUDIO_STAY_ID, type QuoteConfiguration, type QuoteTemplate} from './itemized-quote.js';

export type ItemQuoteSource = {id:string;group_id:string;version:number;template_json:string;expires_at:string};
export type ItemOfferApplication = {
  source_id:string;group_id:string;offer_id:string;previous_source_id:string;previous_draft_id:string;
  draft_id:string;offer_snapshot_json:string;created_at:string;
};

export function itemOfferApplication(db:ProductDatabase,sourceId:string){
  return db.get<ItemOfferApplication>('SELECT * FROM item_offer_applications WHERE source_id=?',sourceId);
}

export function itemizedOfferTemplate(template:QuoteTemplate,discountPercent:number){
  invariant(template.id===STUDIO_STAY_ID&&template.merchant.id===STUDIO_MERCHANT_ID,'OFFER_WRONG_ITEM_SOURCE',409);
  invariant(Number.isInteger(discountPercent)&&discountPercent>=0&&discountPercent<=10,'MERCHANT_DISCOUNT_BOUNDARY',409);
  const priced=structuredClone(template);
  const pool=priced.lines.find(l=>l.allocation==='GROUP_CHOICE');
  invariant(pool?.unitPriceCents!=null,'ITEM_QUOTE_BLOCKED',409);
  const savingsCents=Math.floor(pool.unitPriceCents*discountPercent/100);
  pool.unitPriceCents-=savingsCents;
  return {priced,savingsCents};
}

export function compileItemizedOffer(template:QuoteTemplate,ids:string[],configuration:QuoteConfiguration,source:{id:string;version:number;expiresAt:string},discountPercent:number){
  // An exact contribution is an agreed dollar amount. A discount cannot silently
  // reinterpret it as a weight or choose who receives the reduction.
  invariant(configuration.sharedSplit.kind!=='EXACT','ITEM_OFFER_EXACT_SPLIT',409);
  const {priced,savingsCents}=itemizedOfferTemplate(template,discountPercent);
  const compiled=compileItemizedQuote(priced,ids,configuration,source);
  const listedDiscounts=compiled.quote.lines.filter(l=>l.kind==='DISCOUNT').reduce((sum,l)=>sum+(l.amountCents??0),0);
  const withinDiscountCap=savingsCents+listedDiscounts<=template.merchantBoundaries.maximumDiscountCents;
  return {priced,savingsCents,compiled,withinDiscountCap};
}

export function itemizedBuyerChecks(rows:ReturnType<ProductDatabase['constraintRows']>,compiled:ReturnType<typeof compileItemizedQuote>){
  return rows.map(row=>ownItemizedCheck(compiled,{persona:row.user_id,parsed:validateParsed(JSON.parse(row.parsed_json)),confirmed:!!row.confirmed}));
}

export function itemizedOfferCovers(template:QuoteTemplate,terms:OfferPackageTerms,groupSize:number){
  return template.id===STUDIO_STAY_ID&&template.merchant.id===terms.merchantId&&terms.eligiblePackageIds.includes(template.id)&&
    groupSize>=terms.minimumGroupSize&&template.terms.startDate>=terms.eligibleStartDate&&template.terms.endDate<=terms.eligibleEndDate;
}

export function itemSourceMatchesCatalog(db:ProductDatabase,source:ItemQuoteSource,template:QuoteTemplate,catalogTemplate:QuoteTemplate|undefined){
  if(!catalogTemplate)return false;
  const application=itemOfferApplication(db,source.id);
  if(!application)return quoteHash(template)===quoteHash(catalogTemplate);
  const base=db.get<ItemQuoteSource>('SELECT * FROM item_quote_sources WHERE id=? AND group_id=?',application.previous_source_id,source.group_id);
  const offer=db.get<{terms_json:string;status:string}>('SELECT terms_json,status FROM merchant_offer_versions WHERE id=?',application.offer_id);
  if(!base||!offer||offer.status==='DRAFT'||offer.terms_json!==application.offer_snapshot_json||
    quoteHash(JSON.parse(base.template_json))!==quoteHash(catalogTemplate))return false;
  const terms=JSON.parse(application.offer_snapshot_json) as OfferPackageTerms;
  if(!itemizedOfferCovers(catalogTemplate,terms,template.groupSize))return false;
  const repriced=itemizedOfferTemplate(catalogTemplate,terms.discountPercent);
  return repriced.savingsCents>0&&repriced.savingsCents<=catalogTemplate.merchantBoundaries.maximumDiscountCents&&
    quoteHash(repriced.priced)===quoteHash(template)&&
    Date.parse(source.expires_at)<=Math.min(Date.parse(base.expires_at),Date.parse(terms.validUntil));
}

// A repriced draft reserves one redemption before a payable proposal exists.
// Active sagas keep their reservation through reconciliation and recovery.
export function offerRedemptionCount(db:ProductDatabase,offerId:string,now=Date.now()){
  const legacy=db.get<{n:number}>("SELECT COUNT(*) AS n FROM offer_applications WHERE offer_id=? AND state IN ('RESERVED','CONSUMED')",offerId)!.n;
  const itemized=db.get<{n:number}>(`
    SELECT COUNT(*) AS n FROM item_offer_applications a
    JOIN item_quote_sources s ON s.id=a.source_id
    JOIN item_quote_drafts d ON d.id=a.draft_id
    JOIN purchase_goals g ON g.group_id=a.group_id
    LEFT JOIN item_payment_proposals p ON p.draft_id=a.draft_id
    LEFT JOIN capture_sagas c ON c.proposal_id=p.proposal_id
    WHERE a.offer_id=? AND (
      (c.id IS NOT NULL AND c.state!='COMPENSATED')
      OR (c.id IS NULL AND s.expires_at>? AND d.goal_revision=g.revision
        AND NOT EXISTS(SELECT 1 FROM item_quote_sources newer WHERE newer.group_id=a.group_id AND newer.version>s.version)
        AND NOT EXISTS(SELECT 1 FROM item_quote_drafts newer WHERE newer.group_id=a.group_id AND newer.version>d.version))
    )`,offerId,new Date(now).toISOString())!.n;
  return legacy+itemized;
}
