import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {cents,invariant,type ParsedConstraint} from './domain.js';
import {QUALITY_FLOORS} from './solver.js';
import {previewAllocationAgreement,checkPrivateSpendBoundaries,participantAllocationProjection,type AllocationSplit} from './allocation-agreement.js';

export type Benefit={id:string;label:string;mode:'SINGLE'|'MULTIPLE'|'ALL';required:boolean;inventory:number;feature:'OWN_BED'|'EQUIPMENT_RENTAL'|'GROUP_PURCHASE';privateRoom:boolean;privateBathroom:boolean;detail:string};
type QuoteLine={id:string;label:string;kind:'ITEM'|'FEE'|'TAX'|'DISCOUNT';unitPriceCents:number|null;unitCostCents:number;benefitId:string|null;basis:'FIXED'|'PER_RECIPIENT';allocation:'GROUP_CHOICE'|'GROUP_EQUAL'|'BENEFICIARIES'};
export type QuoteTemplate={id:string;version:string;title:string;category:'STAY'|'SHARED_PURCHASE';merchant:{id:string;name:string};sourceKind:'FICTIONAL_MERCHANT_QUOTE';groupSize:number;validForSeconds:number;terms:{startDate:string;endDate:string;cancelBy:string;refundPercent:number;fulfillment:string};attributes:{rating:number;reviewCount:number;accommodationQuality:number|null;distanceMinutes:number|null;parkingIncluded:boolean|null;wifiRequired:boolean|null;breakfastRequired:boolean|null;flexibleCancellationRequired:boolean};benefits:Benefit[];lines:QuoteLine[];merchantBoundaries:{minimumTotalCents:number;minimumMarginBps:number;maximumDiscountCents:number;eligibleStartDate:string;eligibleEndDate:string}};
export type QuoteConfiguration={assignments:{benefitId:string;participantIds:string[]}[];sharedSplit:AllocationSplit};
export const quoteHash=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export function quoteFields(value:unknown,keys:string[]){invariant(value!==null&&typeof value==='object'&&!Array.isArray(value),'INVALID_ITEM_QUOTE');const row=value as Record<string,unknown>;invariant(Object.keys(row).length===keys.length&&keys.every(k=>Object.hasOwn(row,k)),'INVALID_ITEM_QUOTE_FIELDS');return row;}
const identifier=(v:unknown)=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/.test(v);
const text=(v:unknown,max=180)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const integer=(v:unknown,min=0,max=100000000)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const date=(v:unknown)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function validateQuoteTemplate(value:unknown):QuoteTemplate{
 const q=quoteFields(value,['id','version','title','category','merchant','sourceKind','groupSize','validForSeconds','terms','attributes','benefits','lines','merchantBoundaries']);
 invariant(identifier(q.id)&&identifier(q.version)&&text(q.title)&&['STAY','SHARED_PURCHASE'].includes(q.category as string)&&q.sourceKind==='FICTIONAL_MERCHANT_QUOTE'&&q.groupSize===4&&integer(q.validForSeconds,60,86400),'INVALID_ITEM_QUOTE');
 const merchant=quoteFields(q.merchant,['id','name']);invariant(identifier(merchant.id)&&text(merchant.name),'INVALID_ITEM_QUOTE');
 const terms=quoteFields(q.terms,['startDate','endDate','cancelBy','refundPercent','fulfillment']);invariant(date(terms.startDate)&&date(terms.endDate)&&date(terms.cancelBy)&&(terms.startDate as string)<=(terms.endDate as string)&&(terms.cancelBy as string)<=(terms.startDate as string)&&integer(terms.refundPercent,0,100)&&text(terms.fulfillment,400),'INVALID_ITEM_QUOTE');
 const a=quoteFields(q.attributes,['rating','reviewCount','accommodationQuality','distanceMinutes','parkingIncluded','wifiRequired','breakfastRequired','flexibleCancellationRequired']);
 invariant(typeof a.rating==='number'&&Number.isFinite(a.rating)&&a.rating>=0&&a.rating<=5&&Number.isInteger(a.rating*10)&&integer(a.reviewCount,0,1000000)&&(a.accommodationQuality===null||integer(a.accommodationQuality,1,5))&&(a.distanceMinutes===null||integer(a.distanceMinutes,0,600))&&['parkingIncluded','wifiRequired','breakfastRequired'].every(k=>a[k]===null||typeof a[k]==='boolean')&&typeof a.flexibleCancellationRequired==='boolean','INVALID_ITEM_QUOTE');
 invariant(q.category!=='STAY'||a.accommodationQuality!==null,'INVALID_ITEM_QUOTE');
 invariant(Array.isArray(q.benefits)&&q.benefits.length>0&&q.benefits.length<=20,'INVALID_ITEM_QUOTE');
 const ids=new Set<string>();for(const value of q.benefits){const b=quoteFields(value,['id','label','mode','required','inventory','feature','privateRoom','privateBathroom','detail']);invariant(identifier(b.id)&&!ids.has(b.id as string)&&text(b.label)&&text(b.detail,400)&&['SINGLE','MULTIPLE','ALL'].includes(b.mode as string)&&typeof b.required==='boolean'&&integer(b.inventory,0,50)&&['OWN_BED','EQUIPMENT_RENTAL','GROUP_PURCHASE'].includes(b.feature as string)&&typeof b.privateRoom==='boolean'&&typeof b.privateBathroom==='boolean','INVALID_ITEM_QUOTE');ids.add(b.id as string);invariant(b.mode!=='SINGLE'||b.inventory===0||b.inventory===1,'INVALID_ITEM_QUOTE');}
 invariant(Array.isArray(q.lines)&&q.lines.length>0&&q.lines.length<=30,'INVALID_ITEM_QUOTE');const lineIds=new Set<string>();let pools=0;
 for(const value of q.lines){const l=quoteFields(value,['id','label','kind','unitPriceCents','unitCostCents','benefitId','basis','allocation']);invariant(identifier(l.id)&&!lineIds.has(l.id as string)&&text(l.label)&&['ITEM','FEE','TAX','DISCOUNT'].includes(l.kind as string)&&(l.unitPriceCents===null||integer(l.unitPriceCents))&&integer(l.unitCostCents)&&['FIXED','PER_RECIPIENT'].includes(l.basis as string)&&['GROUP_CHOICE','GROUP_EQUAL','BENEFICIARIES'].includes(l.allocation as string)&&(l.benefitId===null||ids.has(l.benefitId as string)),'INVALID_ITEM_QUOTE');lineIds.add(l.id as string);
  invariant(l.allocation!=='BENEFICIARIES'||l.benefitId!==null,'INVALID_ITEM_QUOTE');invariant(l.basis!=='PER_RECIPIENT'||l.allocation==='BENEFICIARIES','INVALID_ITEM_QUOTE');
  if(l.allocation==='GROUP_CHOICE'){pools++;invariant(l.kind==='ITEM'&&l.basis==='FIXED'&&l.benefitId===null,'INVALID_ITEM_QUOTE');}
 }invariant(pools===1,'ITEM_QUOTE_ONE_SHARED_POOL_REQUIRED');
 const m=quoteFields(q.merchantBoundaries,['minimumTotalCents','minimumMarginBps','maximumDiscountCents','eligibleStartDate','eligibleEndDate']);invariant(integer(m.minimumTotalCents)&&integer(m.minimumMarginBps,0,10000)&&integer(m.maximumDiscountCents)&&date(m.eligibleStartDate)&&date(m.eligibleEndDate)&&(m.eligibleStartDate as string)<=(m.eligibleEndDate as string),'INVALID_ITEM_QUOTE');
 return structuredClone(q) as unknown as QuoteTemplate;
}
export const STUDIO_STAY_ID='summit-itemized-stay';
export const STUDIO_MERCHANT_ID='summit-weekend';
export function quoteCatalog(){
 const data:unknown=JSON.parse(readFileSync(new URL('./quote-catalog.json',import.meta.url),'utf8'));
 invariant(Array.isArray(data)&&data.length<20,'INVALID_ITEM_QUOTE');
 const rows=data.map(validateQuoteTemplate),sample=rows.find(q=>q.id==='shared-stay');
 invariant(sample,'ITEM_SOURCE_NOT_FOUND');
 rows.push(validateQuoteTemplate({...sample,id:STUDIO_STAY_ID,title:'Summit itemized stay',merchant:{id:STUDIO_MERCHANT_ID,name:'Summit Weekend'},
  merchantBoundaries:{...sample.merchantBoundaries,minimumMarginBps:2000,maximumDiscountCents:4000}}));
 invariant(new Set(rows.map(r=>r.id)).size===rows.length,'INVALID_ITEM_QUOTE');
 return rows;
}
export function publicQuoteTemplate(q:QuoteTemplate){const {merchantBoundaries:_private,...base}=q;return {...base,lines:q.lines.map(({unitCostCents:_cost,...l})=>l)};}
export function defaultQuoteConfiguration(q:QuoteTemplate,ids:string[]):QuoteConfiguration{let index=0;return {assignments:q.benefits.map(b=>({benefitId:b.id,participantIds:b.mode==='ALL'?[...ids]:b.required&&b.mode==='SINGLE'&&index<ids.length?[ids[index++]!]:[]})),sharedSplit:{kind:'EQUAL',participantIds:[...ids]}};}
export function compileItemizedQuote(q:QuoteTemplate,ids:string[],value:unknown,source:{id:string;version:number;expiresAt:string}){
 invariant(ids.length===q.groupSize&&new Set(ids).size===ids.length,'ITEM_QUOTE_FOUR_MEMBERS_REQUIRED');const config=quoteFields(value,['assignments','sharedSplit']);invariant(Array.isArray(config.assignments)&&config.assignments.length===q.benefits.length,'INVALID_BENEFIT_ASSIGNMENTS');
 const seen=new Set<string>(),assignments=config.assignments.map(value=>{const a=quoteFields(value,['benefitId','participantIds']);const b=q.benefits.find(b=>b.id===a.benefitId);invariant(b&&!seen.has(b.id)&&Array.isArray(a.participantIds)&&new Set(a.participantIds).size===a.participantIds.length&&a.participantIds.every(id=>typeof id==='string'&&ids.includes(id)),'INVALID_BENEFIT_ASSIGNMENTS');seen.add(b.id);const participants=[...a.participantIds as string[]].sort();
  invariant(b.mode==='ALL'?participants.length===ids.length:b.mode==='SINGLE'?participants.length===(b.required?1:participants.length)&&participants.length<=1:!b.required||participants.length>0,'BENEFIT_ASSIGNMENT_REQUIRED');
  invariant(b.mode==='ALL'?b.inventory>=1:participants.length<=b.inventory,'BENEFIT_INVENTORY_UNAVAILABLE');return {benefitId:b.id,participantIds:participants};}).sort((a,b)=>a.benefitId.localeCompare(b.benefitId));
 if(q.category==='STAY')for(const id of ids)invariant(assignments.filter(a=>a.participantIds.includes(id)&&q.benefits.find(b=>b.id===a.benefitId)!.feature==='OWN_BED').length===1,'ONE_SLEEPING_UNIT_PER_PERSON_REQUIRED');
 const benefits=q.benefits.map(b=>({...b,participantIds:assignments.find(a=>a.benefitId===b.id)!.participantIds}));
 const lines=q.lines.flatMap(l=>{const participants=l.benefitId?assignments.find(a=>a.benefitId===l.benefitId)!.participantIds:ids,quantity=l.basis==='PER_RECIPIENT'?participants.length:1;
  if(l.allocation==='BENEFICIARIES'&&participants.length===0)return [];
  return [{id:l.id,description:l.label,kind:l.kind,quantity,unitPriceCents:l.unitPriceCents,amountCents:l.unitPriceCents===null?null:l.unitPriceCents*quantity,allocation:l.allocation,benefitId:l.benefitId,participants}];});
 const unknown=lines.filter(l=>l.amountCents===null).map(l=>l.description),quality=q.attributes.rating>=QUALITY_FLOORS.minRating&&q.attributes.reviewCount>=QUALITY_FLOORS.minReviewCount&&(q.category!=='STAY'||q.attributes.accommodationQuality!>=QUALITY_FLOORS.minAccommodationQuality);
 const knownSubtotalCents=lines.reduce((n,l)=>n+(l.kind==='DISCOUNT'?-1:1)*(l.amountCents??0),0),totalCents=unknown.length?null:knownSubtotalCents;
 const body={sourceKind:q.sourceKind,sourceId:source.id,sourceVersion:source.version,templateId:q.id,templateVersion:q.version,merchant:q.merchant,title:q.title,category:q.category,expiresAt:source.expiresAt,terms:q.terms,attributes:q.attributes,benefits,lines};
 const termsHash=quoteHash(body),cost=lines.reduce((sum,l)=>sum+q.lines.find(x=>x.id===l.id)!.unitCostCents*l.quantity,0),discount=lines.filter(l=>l.kind==='DISCOUNT').reduce((sum,l)=>sum+(l.amountCents??0),0),m=q.merchantBoundaries;
 const merchant=totalCents!==null&&totalCents>=m.minimumTotalCents&&discount<=m.maximumDiscountCents&&q.terms.startDate>=m.eligibleStartDate&&q.terms.endDate<=m.eligibleEndDate&&BigInt(totalCents-cost)*10000n>=BigInt(totalCents)*BigInt(m.minimumMarginBps);
 const blockers=[...(unknown.length?['Unconfirmed cost: '+unknown.join(', ')]:[]),...(!quality?['The quote is below the required quality floor.']:[]),...(!unknown.length&&!merchant?['The quote does not meet merchant boundaries.']:[])];
 if(blockers.length)return {quote:{...body,termsHash,totalCents,knownSubtotalCents,complete:unknown.length===0},configuration:{assignments,sharedSplit:config.sharedSplit},allocation:null,blockers};
 const allocation=previewAllocationAgreement({currency:'USD',quote:{merchantId:q.merchant.id,quoteId:source.id,version:String(source.version),termsHash},quotedTotalCents:totalCents,participantIds:ids,items:lines.map(l=>({id:l.id,description:l.description,kind:l.kind,amountCents:l.amountCents,split:l.allocation==='GROUP_CHOICE'?config.sharedSplit:{kind:'EQUAL',participantIds:l.participants}}))});
 const split=allocation.items.find(l=>q.lines.find(x=>x.id===l.id)!.allocation==='GROUP_CHOICE')!.split,participants=split.kind==='EQUAL'?split.participantIds:split.kind==='WEIGHTED'?split.weights.map(x=>x.participantId):split.shares.map(x=>x.participantId);
 invariant(participants.length===ids.length,'SPLIT_ALL_PARTICIPANTS_REQUIRED');if(split.kind==='WEIGHTED')invariant(split.unitsLabel==='Agreed share units','SPLIT_PUBLIC_LABEL_REQUIRED');
 return {quote:{...body,termsHash,totalCents,knownSubtotalCents,complete:true},configuration:{assignments,sharedSplit:split},allocation,blockers};
}
export function ownItemizedCheck(compiled:ReturnType<typeof compileItemizedQuote>,own:{persona:string;parsed:ParsedConstraint;confirmed:boolean}){
 if(!compiled.allocation)return null;
 const spend=checkPrivateSpendBoundaries(compiled.allocation,[{participantId:own.persona,hardMaxCents:own.parsed.hardMax===null?null:cents(own.parsed.hardMax),confirmed:own.confirmed}]);
 const projected=participantAllocationProjection(compiled.allocation,spend,own.persona),q=compiled.quote,mine=q.benefits.filter(b=>b.participantIds.includes(own.persona));
 const requirements=own.parsed.requirements.map(r=>{let actual:boolean|number|null=null;
  if(r.key==='ownBed')actual=q.category==='STAY'?mine.some(b=>b.feature==='OWN_BED'):null;
  else if(r.key==='privateRoom'||r.key==='privateBathroom')actual=q.category==='STAY'?mine.some(b=>b.feature==='OWN_BED'&&b[r.key as 'privateRoom'|'privateBathroom']):null;
  else if(r.key==='rentalsRequired')actual=q.category==='STAY'?mine.some(b=>b.feature==='EQUIPMENT_RENTAL'):null;
  else if(r.key==='minRefundPercent')actual=q.terms.refundPercent;
  else if(r.key==='minRating')actual=q.attributes.rating;
  else if(r.key==='minReviewCount')actual=q.attributes.reviewCount;
  else if(r.key==='minAccommodationQuality')actual=q.attributes.accommodationQuality;
  else if(r.key==='maxDistanceMinutes')actual=q.attributes.distanceMinutes;
  else if(['parkingIncluded','wifiRequired','breakfastRequired','flexibleCancellationRequired'].includes(r.key))actual=q.attributes[r.key as keyof typeof q.attributes];
  const passed=typeof r.value==='boolean'?!r.value||actual===true:actual!==null&&(r.key==='maxDistanceMinutes'?Number(actual)<=r.value:Number(actual)>=r.value);
  return {key:r.key,passed,unsupported:actual===null&&r.value!==false};
 });
 return {...projected,requirements,benefits:mine,canReview:own.confirmed&&own.parsed.clarifications.length===0&&projected.spendBoundary.status==='WITHIN_LIMIT'&&requirements.every(r=>r.passed)};
}
