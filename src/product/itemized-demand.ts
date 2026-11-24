import {randomBytes} from 'node:crypto';
import type {MerchantDemand,Blocker} from '../merchant/demand.js';
import type {ProductDatabase} from './db.js';
import {itemAgreement,itemContextHash,type ItemDraft,type ItemSource} from './itemized-binding.js';
import {quoteCatalog,quoteHash,STUDIO_STAY_ID} from './itemized-quote.js';
import {compileItemizedOffer,itemOfferApplication,itemizedBuyerChecks} from './itemized-offers.js';

// The merchant surface consumes only the anonymous row and scenario outcomes.
export function projectItemizedDemand(db:ProductDatabase,groupId:string,now=Date.now()){
  const binding=db.get<{cohort_id:string}>('SELECT cohort_id FROM group_projection_bindings WHERE group_id=?',groupId);
  const clear=()=>{
    if(!binding)return;
    db.transaction(()=>{
      db.run('DELETE FROM group_projection_bindings WHERE group_id=?',groupId);
      db.run('DELETE FROM merchant_demand_projection WHERE cohort_id=?',binding.cohort_id);
    });
  };
  const source=db.get<ItemSource&{template_id:string}>('SELECT * FROM item_quote_sources WHERE group_id=? ORDER BY version DESC LIMIT 1',groupId);
  const draft=db.get<ItemDraft>('SELECT * FROM item_quote_drafts WHERE group_id=? ORDER BY version DESC LIMIT 1',groupId);
  if(source?.template_id!==STUDIO_STAY_ID||Date.parse(source.expires_at)<=now||!draft||draft.source_id!==source.id||
    itemOfferApplication(db,source.id)||draft.context_hash!==itemContextHash(db,source))return clear();
  const constraints=db.constraintRows(groupId);
  if(constraints.length!==4)return clear();
  const base=itemAgreement(db,draft),q=base.q;
  if(base.result.configuration.sharedSplit.kind==='EXACT'||quoteHash(q)!==quoteHash(quoteCatalog().find(t=>t.id===q.id)??null))return clear();
  const collected=constraints.every(c=>c.confirmed);
  const checks=itemizedBuyerChecks(constraints,base.compiled);
  const feasible=collected&&checks.every(c=>c?.canReview);
  const total=base.result.shared.quotedTotalCents;
  const ref={id:source.id,version:source.version,expiresAt:source.expires_at};
  const curve=Array.from({length:11},(_,discountPercent)=>{
    const after=compileItemizedOffer(q,base.members.map(m=>m.id),base.result.configuration,ref,discountPercent);
    const valid=after.withinDiscountCap&&!!after.compiled.allocation;
    return {
      discountPercent,feasible:valid&&collected&&itemizedBuyerChecks(constraints,after.compiled).every(c=>c?.canReview),
      totalCents:after.compiled.quote.totalCents??total,
      blockedByMerchantFloor:!after.withinDiscountCap||after.compiled.blockers.some(b=>b.includes('merchant boundaries')),
      expiresAt:source.expires_at
    };
  });
  const eligible=curve.find(c=>c.discountPercent>0&&c.feasible);
  const nonPrice=checks.some(c=>c?.requirements.some(r=>!r.passed));
  const blocker:Blocker=!collected?'PARTICIPATION':nonPrice?'CONFIGURATION':!feasible?'PRICE':'PARTICIPATION';
  const current=db.latestProposal(db.goal(groupId).id);
  const committedCount=current?.revision===draft.goal_revision&&current.state==='PROPOSED'?db.get<{n:number}>(`
    SELECT COUNT(*) AS n FROM commitments c JOIN proposal_allocations a ON a.id=c.allocation_id
    WHERE a.proposal_id=? AND c.state='AUTHORIZED'`,current.id)!.n:0;
  const cohortId=binding?.cohort_id??'L-'+randomBytes(8).toString('hex');
  const row:MerchantDemand={cohortId,groupSize:4,targetDate:q.terms.startDate,endDate:q.terms.endDate,month:q.terms.startDate.slice(0,7),
    currentPackageId:q.id,packageName:q.title,potentialGmvCents:total,
    stage:!feasible?'INTENT':committedCount===4?'FULLY_COMMITTED':committedCount?'PARTIALLY_COMMITTED':'FEASIBLE',
    blocker,priceGapBand:blocker==='PRICE'?eligible?(eligible.discountPercent<=5?'0_5_PERCENT':'5_10_PERCENT'):'10_PLUS_PERCENT':'NOT_APPLICABLE',
    qualityTier:q.attributes.accommodationQuality!>=4?'Premium':'Standard',constraintsCollected:collected,feasible,committedCount,
    nearConversion:(!feasible&&!!eligible)||(feasible&&committedCount>=3),potentialEligible:feasible||!!eligible};
  db.transaction(()=>{
    db.run('INSERT INTO merchant_demand_projection VALUES(?,?,?,?) ON CONFLICT(cohort_id) DO UPDATE SET data_json=excluded.data_json,curve_json=excluded.curve_json,updated_at=excluded.updated_at',cohortId,JSON.stringify(row),JSON.stringify(curve),new Date(now).toISOString());
    if(!binding)db.run('INSERT INTO group_projection_bindings VALUES(?,?)',groupId,cohortId);
  });
  return row;
}
