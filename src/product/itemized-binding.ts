import {ProductDatabase,type ProposalRow} from './db.js';
import {invariant,validateParsed,ProductError,type Rule,type OfferPackageTerms} from './domain.js';
import {compileItemizedQuote,ownItemizedCheck,validateQuoteTemplate,publicQuoteTemplate,quoteCatalog,quoteHash,type QuoteConfiguration} from './itemized-quote.js';
import {groupAllocationProjection} from './allocation-agreement.js';
import {itemOfferApplication,itemSourceMatchesCatalog,type ItemQuoteSource} from './itemized-offers.js';

export const ITEM_PAYMENT_POLICY='itemized-agreement-v1';
export type ItemSource=ItemQuoteSource;
export type ItemDraft={id:string;group_id:string;source_id:string;version:number;goal_revision:number;context_hash:string;configuration_json:string;fingerprint:string};
export type ItemPaymentResult={kind:'ITEMIZED_AGREEMENT';policyVersion:typeof ITEM_PAYMENT_POLICY;draftId:string;fingerprint:string;quote:ReturnType<typeof compileItemizedQuote>['quote'];configuration:QuoteConfiguration;shared:ReturnType<typeof groupAllocationProjection>;allocations:{userId:string;name:string;shareCents:number}[];offer?:{terms:OfferPackageTerms;previousSourceId:string;previousDraftId:string}};
export type ItemEnvelope={kind:'ITEMIZED_AGREEMENT';proposalId:string;proposalVersion:number;merchantId:string;quoteId:string;participantId:string;amountCeilingCents:number;buyerHardMaxCents:number;buyerHardConditions:Rule[];currency:'USD';agreement:ItemPaymentResult;merchantBoundaryFingerprint:string;valuePolicyVersion:typeof ITEM_PAYMENT_POLICY};
export const itemBinding=(db:ProductDatabase,p:ProposalRow)=>db.get<{draft_id:string;fingerprint:string;group_id:string}>('SELECT * FROM item_payment_proposals WHERE proposal_id=?',p.id);
export const isItemPayment=(db:ProductDatabase,p:ProposalRow)=>!!itemBinding(db,p)||JSON.parse(p.result_json).kind==='ITEMIZED_AGREEMENT';
export function itemContextHash(db:ProductDatabase,source:ItemSource){const q=validateQuoteTemplate(JSON.parse(source.template_json)),goal=db.goal(source.group_id),members=db.all('SELECT m.user_id AS id,u.name FROM group_members m JOIN users u ON u.id=m.user_id WHERE m.group_id=? ORDER BY u.rowid',source.group_id);return quoteHash({sourceId:source.id,expiresAt:source.expires_at,template:publicQuoteTemplate(q),revision:goal.revision,members});}
export function itemAgreement(db:ProductDatabase,draft:ItemDraft){
 const source=db.get<ItemSource>('SELECT * FROM item_quote_sources WHERE id=? AND group_id=?',draft.source_id,draft.group_id);invariant(source,'ITEM_SOURCE_REQUIRED',409);
 const q=validateQuoteTemplate(JSON.parse(source.template_json)),members=db.all<{id:string;name:string}>('SELECT m.user_id AS id,u.name FROM group_members m JOIN users u ON u.id=m.user_id WHERE m.group_id=? ORDER BY u.rowid',draft.group_id);
 const compiled=compileItemizedQuote(q,members.map(m=>m.id),JSON.parse(draft.configuration_json),{id:source.id,version:source.version,expiresAt:source.expires_at});invariant(compiled.allocation&&compiled.blockers.length===0&&compiled.allocation.fingerprint===draft.fingerprint,'ITEM_AGREEMENT_INVALID',409);
 const offer=itemOfferApplication(db,source.id);
 invariant(!offer||offer.draft_id===draft.id,'ITEM_OFFER_DRAFT_CHANGED',409);
 const result:ItemPaymentResult={kind:'ITEMIZED_AGREEMENT',policyVersion:ITEM_PAYMENT_POLICY,draftId:draft.id,fingerprint:draft.fingerprint,quote:compiled.quote,configuration:compiled.configuration as QuoteConfiguration,shared:groupAllocationProjection(compiled.allocation),allocations:members.map(m=>({userId:m.id,name:m.name,shareCents:compiled.allocation!.shares.find(s=>s.participantId===m.id)!.amountCents})),
  ...(offer?{offer:{terms:JSON.parse(offer.offer_snapshot_json),previousSourceId:offer.previous_source_id,previousDraftId:offer.previous_draft_id}}:{})};
 return {source,q,compiled,members,result};
}
export function assertItemAgreementCurrent(db:ProductDatabase,draft:ItemDraft){
 const a=itemAgreement(db,draft),latest=db.get<{id:string}>('SELECT id FROM item_quote_sources WHERE group_id=? ORDER BY version DESC LIMIT 1',draft.group_id),latestDraft=db.get<{id:string}>('SELECT id FROM item_quote_drafts WHERE group_id=? ORDER BY version DESC LIMIT 1',draft.group_id);
 invariant(latest?.id===a.source.id&&latestDraft?.id===draft.id&&Date.parse(a.source.expires_at)>Date.now()&&itemSourceMatchesCatalog(db,a.source,a.q,quoteCatalog().find(q=>q.id===a.q.id)),'ITEM_SOURCE_EXPIRED_OR_CHANGED',409);
 invariant(draft.goal_revision===db.goal(draft.group_id).revision&&draft.context_hash===itemContextHash(db,a.source),'ITEM_SOURCE_CHANGED',409);
 invariant(a.result.allocations.length===4&&a.result.allocations.every(s=>Number.isSafeInteger(s.shareCents)&&s.shareCents>0&&s.shareCents<=10000000),'ITEM_POSITIVE_SHARES_REQUIRED',409);
 for(const m of a.members){const c=db.get<{parsed_json:string;confirmed:number;version:number}>('SELECT * FROM constraints WHERE group_id=? AND user_id=?',draft.group_id,m.id)!;invariant(ownItemizedCheck(a.compiled,{persona:m.id,parsed:validateParsed(JSON.parse(c.parsed_json)),confirmed:!!c.confirmed})?.canReview,'ITEM_AGREEMENT_BOUNDARIES_FAILED',409);}
 return a;
}
export function assertItemPaymentCurrent(db:ProductDatabase,p:ProposalRow){
 const binding=itemBinding(db,p);invariant(binding,'ITEM_PAYMENT_BINDING_REQUIRED',409);const draft=db.get<ItemDraft>('SELECT * FROM item_quote_drafts WHERE id=? AND group_id=?',binding.draft_id,binding.group_id);invariant(draft,'ITEM_DRAFT_CHANGED',409);
 const a=assertItemAgreementCurrent(db,draft),goal=db.goal(binding.group_id);invariant(p.goal_id===goal.id&&p.revision===goal.revision&&binding.fingerprint===draft.fingerprint&&JSON.stringify(a.result)===p.result_json,'ITEM_PAYABLE_TERMS_CHANGED',409);
 const acceptances=db.all<{user_id:string;boundary_version:number;fingerprint:string}>('SELECT * FROM item_agreement_acceptances WHERE draft_id=?',draft.id);
 invariant(acceptances.length===4&&a.members.every(m=>acceptances.some(r=>r.user_id===m.id&&r.fingerprint===draft.fingerprint&&r.boundary_version===db.get<{version:number}>('SELECT version FROM constraints WHERE group_id=? AND user_id=?',draft.group_id,m.id)!.version)),'ITEM_FRESH_ACCEPTANCES_REQUIRED',409);
 const allocations=db.all<{user_id:string;share_cents:number;components_json:string}>('SELECT * FROM proposal_allocations WHERE proposal_id=?',p.id);
 invariant(allocations.length===4&&a.result.allocations.every(s=>allocations.some(r=>r.user_id===s.userId&&r.share_cents===s.shareCents&&r.components_json===JSON.stringify({agreementFingerprint:draft.fingerprint,items:a.result.shared.shares.find(x=>x.participantId===s.userId)!.items})))&&allocations.reduce((n,s)=>n+s.share_cents,0)===a.result.shared.quotedTotalCents,'ALLOCATION_INTEGRITY_FAILED',409);
 return a;
}
export function itemPaymentFingerprint(db:ProductDatabase,p:ProposalRow){
 const binding=itemBinding(db,p),group=db.get<{group_id:string;description:string}>('SELECT group_id,description FROM purchase_goals WHERE id=?',p.goal_id)!,source=db.get<ItemSource>('SELECT * FROM item_quote_sources WHERE group_id=? ORDER BY version DESC LIMIT 1',group.group_id),draft=db.get('SELECT * FROM item_quote_drafts WHERE group_id=? ORDER BY version DESC LIMIT 1',group.group_id);
 return quoteHash({id:p.id,revision:p.revision,policy:ITEM_PAYMENT_POLICY,goal:group.description,binding,result:p.result_json,source,draft,sourceUnexpired:!!source&&Date.parse(source.expires_at)>Date.now(),currentCatalog:source?quoteCatalog().find(q=>q.id===validateQuoteTemplate(JSON.parse(source.template_json)).id):null,members:db.all('SELECT user_id,role FROM group_members WHERE group_id=? ORDER BY user_id',group.group_id),constraints:db.all('SELECT user_id,version,confirmed,parsed_json FROM constraints WHERE group_id=? ORDER BY user_id',group.group_id),acceptances:binding?db.all('SELECT * FROM item_agreement_acceptances WHERE draft_id=? ORDER BY user_id',binding.draft_id):[],allocations:db.all('SELECT * FROM proposal_allocations WHERE proposal_id=? ORDER BY user_id',p.id)});
}
export function itemEnvelope(db:ProductDatabase,p:ProposalRow,userId:string,amount:number):ItemEnvelope{
 const a=assertItemPaymentCurrent(db,p),own=db.get<{parsed_json:string}>('SELECT parsed_json FROM constraints WHERE group_id=? AND user_id=?',a.source.group_id,userId)!;const parsed=validateParsed(JSON.parse(own.parsed_json));invariant(a.result.allocations.some(s=>s.userId===userId&&s.shareCents===amount)&&parsed.hardMax!==null,'ITEM_EXACT_SHARE_REQUIRED',409);
 return {kind:'ITEMIZED_AGREEMENT',proposalId:p.id,proposalVersion:p.revision,merchantId:a.q.merchant.id,quoteId:a.source.id,participantId:userId,amountCeilingCents:amount,buyerHardMaxCents:Math.round(parsed.hardMax*100),buyerHardConditions:parsed.requirements,currency:'USD',agreement:a.result,merchantBoundaryFingerprint:quoteHash(a.q.merchantBoundaries),valuePolicyVersion:ITEM_PAYMENT_POLICY};
}
export function itemPaymentValid(db:ProductDatabase,p:ProposalRow){try{assertItemPaymentCurrent(db,p);return true;}catch(e){if(e instanceof ProductError)return false;throw e;}}
export function cleanupResourceHash(db:ProductDatabase,proposalId:string){return quoteHash(db.all('SELECT c.id,c.paypal_order_id,c.paypal_authorization_id,c.authorization_status,c.state,c.pending_operation,c.lock_owner,c.capture_detected FROM commitments c JOIN proposal_allocations a ON a.id=c.allocation_id WHERE a.proposal_id=? ORDER BY c.id',proposalId));}
export function itemCleanupRequired(db:ProductDatabase,groupId:string){
 return db.all<{id:string}>('SELECT p.id FROM item_payment_proposals b JOIN proposals p ON p.id=b.proposal_id WHERE b.group_id=? AND p.state=\'PROPOSAL_STALE\' ORDER BY p.revision',groupId).filter(p=>{
  const resources=db.all<{paypal_order_id:string|null;pending_operation:string|null;lock_owner:string|null}>('SELECT c.* FROM commitments c JOIN proposal_allocations a ON a.id=c.allocation_id WHERE a.proposal_id=?',p.id);
  if(!resources.some(c=>c.paypal_order_id||c.pending_operation||c.lock_owner))return false;
  return !db.get('SELECT id FROM item_cleanup_receipts WHERE proposal_id=? AND resource_fingerprint=?',p.id,cleanupResourceHash(db,p.id));
 }).map(p=>p.id);
}
