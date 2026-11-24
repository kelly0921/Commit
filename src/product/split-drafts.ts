import {createHash,randomUUID} from 'node:crypto';
import {ProductDatabase,type Session} from './db.js';
import {cents,invariant,publicPackage,validateParsed,type SolverResult} from './domain.js';
import {catalogForGroup} from './catalog.js';
import {previewAllocationAgreement,checkPrivateSpendBoundaries,groupAllocationProjection,participantAllocationProjection,type AllocationSplit} from './allocation-agreement.js';

type DraftRow={id:string;group_id:string;proposal_id:string;proposal_revision:number;version:number;source_hash:string;input_json:string;fingerprint:string;created_by:string;created_at:string};
function fields(value:unknown,keys:string[]){invariant(value!==null&&typeof value==='object'&&!Array.isArray(value),'INVALID_SPLIT_REQUEST');const data=value as Record<string,unknown>;invariant(Object.keys(data).length===keys.length&&keys.every(k=>Object.hasOwn(data,k)),'INVALID_SPLIT_REQUEST');return data;}
const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export class SplitDraftService {
 constructor(readonly db:ProductDatabase){}
 private actor(session:Session){const fresh=this.db.session(session.id);invariant(fresh,'SESSION_EXPIRED',401);invariant(fresh.persona!=='merchant','PARTICIPANT_ONLY',403);invariant(fresh.group_id&&this.db.get('SELECT user_id FROM group_members WHERE group_id=? AND user_id=?',fresh.group_id,fresh.persona),'SPLIT_GROUP_REQUIRED',403);return fresh as Session&{group_id:string};}
 private latest(groupId:string){return this.db.get<DraftRow>('SELECT * FROM split_draft_versions WHERE group_id=? ORDER BY version DESC LIMIT 1',groupId);}
 private source(fresh:ReturnType<SplitDraftService['actor']>){
  const goal=this.db.goal(fresh.group_id),proposal=this.db.latestProposal(goal.id);
  if(!proposal||proposal.revision!==goal.revision||proposal.state!=='PROPOSED')return null;
  const result=JSON.parse(proposal.result_json) as SolverResult,selected=result.selected;if(!result.feasible||!selected)return null;
  const pkg=result.catalogSnapshot.find(p=>p.id===selected.packageId);invariant(pkg,'SPLIT_SOURCE_INVALID',409);
  const members=this.members(fresh.group_id);
  invariant(selected.allocations.length===members.length&&selected.allocations.every(a=>members.some(m=>m.id===a.userId)),'SPLIT_SOURCE_INVALID',409);
  // Never reinterpret a changed catalog as the frozen source of this draft.
  const current=catalogForGroup(this.db,fresh.group_id).find(p=>p.id===pkg.id);
  if(!current||hash(publicPackage(current))!==hash(publicPackage(pkg)))return null;
  const financial=this.db.get(`SELECT c.id FROM commitments c JOIN proposal_allocations a ON a.id=c.allocation_id WHERE a.proposal_id=? AND (c.state!='NOT_STARTED' OR c.paypal_order_id IS NOT NULL OR c.create_attempt_at IS NOT NULL OR c.authorize_attempt_at IS NOT NULL OR c.pending_operation IS NOT NULL)`,proposal.id);
  const saga=this.db.get('SELECT id FROM capture_sagas WHERE proposal_id=?',proposal.id);
  const source={kind:'FICTIONAL_PLAN' as const,proposalId:proposal.id,proposalRevision:proposal.revision,merchantId:pkg.merchantId,packageId:pkg.id,packageName:pkg.name,terms:{...pkg.terms},totalCents:selected.totalCents,members,originalShares:members.map(m=>({participantId:m.id,amountCents:selected.allocations.find(a=>a.userId===m.id)!.shareCents})),packageTerms:publicPackage(pkg)};
  return {...source,sourceHash:hash(source),editable:!financial&&!saga};
 }
 private members(groupId:string){return this.db.all<{id:string;name:string}>("SELECT m.user_id AS id,u.name FROM group_members m JOIN users u ON u.id=m.user_id WHERE group_id=? ORDER BY CASE m.user_id WHEN 'kelly' THEN 0 WHEN 'lawrence' THEN 1 WHEN 'sarah' THEN 2 ELSE 3 END,m.user_id",groupId);}
 private calculation(source:NonNullable<ReturnType<SplitDraftService['source']>>,value:unknown){
  const preview=previewAllocationAgreement({currency:'USD',quote:{merchantId:source.merchantId,quoteId:source.proposalId,version:'proposal-'+source.proposalRevision,termsHash:source.sourceHash},quotedTotalCents:source.totalCents,participantIds:source.members.map(m=>m.id),items:[{id:'package',description:'Current package — '+source.packageName,kind:'ITEM',amountCents:source.totalCents,split:value}]});
  const split=preview.items[0]!.split,ids=split.kind==='EQUAL'?split.participantIds:split.kind==='WEIGHTED'?split.weights.map(r=>r.participantId):split.shares.map(r=>r.participantId);
  invariant(ids.length===source.members.length,'SPLIT_ALL_PARTICIPANTS_REQUIRED');
  if(split.kind==='WEIGHTED')invariant(split.unitsLabel==='Agreed share units','SPLIT_PUBLIC_LABEL_REQUIRED');
  return preview;
 }
 private privateView(fresh:ReturnType<SplitDraftService['actor']>,preview:ReturnType<typeof previewAllocationAgreement>){
  const row=this.db.get<{parsed_json:string;confirmed:number;version:number}>('SELECT parsed_json,confirmed,version FROM constraints WHERE group_id=? AND user_id=?',fresh.group_id,fresh.persona)!;
  const own=validateParsed(JSON.parse(row.parsed_json)),check=checkPrivateSpendBoundaries(preview,[{participantId:fresh.persona,hardMaxCents:own.hardMax===null?null:cents(own.hardMax),confirmed:!!row.confirmed}]);
  return {view:participantAllocationProjection(preview,check,fresh.persona),version:row.version};
 }
 view(session:Session){
  const fresh=this.actor(session),source=this.source(fresh),row=this.latest(fresh.group_id),organizer=this.db.organizer(fresh.group_id,fresh.persona);
  let draft=null;
  if(row){const preview=previewAllocationAgreement(JSON.parse(row.input_json));invariant(preview.fingerprint===row.fingerprint,'SPLIT_DRAFT_CORRUPT',500);
   const current=source?.sourceHash===row.source_hash,own=preview.participantIds.includes(fresh.persona)?this.privateView(fresh,preview):null;
   const reviews=current?this.db.all<{user_id:string;reviewed_at:string}>(`SELECT r.user_id,r.reviewed_at FROM split_draft_reviews r JOIN constraints c ON c.group_id=r.group_id AND c.user_id=r.user_id WHERE r.draft_id=? AND r.allocation_fingerprint=? AND c.version=r.boundary_version`,row.id,preview.fingerprint):[];
   draft={id:row.id,version:row.version,status:current?'CURRENT_DRAFT' as const:'OUTDATED_DRAFT' as const,sourceProposalId:row.proposal_id,sourceProposalRevision:row.proposal_revision,shared:groupAllocationProjection(preview),own:own?.view??null,reviews:preview.participantIds.map(id=>({participantId:id,reviewed:reviews.some(r=>r.user_id===id)})),reviewedCount:reviews.length,ownReviewed:reviews.some(r=>r.user_id===fresh.persona),canReview:!!current&&!!source?.editable&&own?.view.spendBoundary.status==='WITHIN_LIMIT'&&!reviews.some(r=>r.user_id===fresh.persona),createdAt:row.created_at};
  }
  return {kind:'SPLIT_DRAFT_WORKSPACE' as const,organizer,members:this.members(fresh.group_id),source:source?{...source,packageTerms:undefined}:null,available:!!source?.editable,reason:!source?'CURRENT_PLAN_REQUIRED':!source.editable?'PAYMENT_ALREADY_STARTED':null,draft,paymentEligible:false,changesPaymentTerms:false,benefitAssignmentsVerified:false};
 }
 private requestSource(fresh:ReturnType<SplitDraftService['actor']>,data:Record<string,unknown>){
  const source=this.source(fresh);invariant(source,'SPLIT_CURRENT_PLAN_REQUIRED',409);invariant(source.editable,'SPLIT_PAYMENT_ALREADY_STARTED',409);
  invariant(data.proposalId===source.proposalId&&data.sourceHash===source.sourceHash,'SPLIT_SOURCE_CHANGED',409);return source;
 }
 preview(session:Session,input:unknown){
  const fresh=this.actor(session),data=fields(input,['proposalId','sourceHash','split']),source=this.requestSource(fresh,data),preview=this.calculation(source,data.split),own=this.privateView(fresh,preview);
  return {sourceHash:source.sourceHash,proposalId:source.proposalId,baseDraftId:this.latest(fresh.group_id)?.id??null,shared:groupAllocationProjection(preview),own:own.view,paymentEligible:false,changesPaymentTerms:false};
 }
 save(session:Session,input:unknown){
  const data=fields(input,['proposalId','sourceHash','split','baseDraftId','fingerprint','confirmSharedDraft']);invariant(data.confirmSharedDraft===true,'SPLIT_EXPLICIT_SHARE_REQUIRED');
  return this.db.transaction(()=>{
   const fresh=this.actor(session);invariant(this.db.organizer(fresh.group_id,fresh.persona),'ORGANIZER_ONLY',403);
   const source=this.requestSource(fresh,data),preview=this.calculation(source,data.split);invariant(data.fingerprint===preview.fingerprint,'SPLIT_PREVIEW_CHANGED',409);
   const latest=this.latest(fresh.group_id);
   // Retry only the identical latest draft; an old fingerprint never revives old reviews.
   if(latest?.fingerprint===preview.fingerprint&&latest.source_hash===source.sourceHash)return this.view(fresh);
   invariant(data.baseDraftId===(latest?.id??null),'SPLIT_DRAFT_CHANGED',409);
   const input={currency:preview.currency,quote:preview.quote,quotedTotalCents:preview.quotedTotalCents,participantIds:preview.participantIds,items:preview.items.map(({allocations:_allocations,...item})=>item)};
   this.db.run('INSERT INTO split_draft_versions(id,group_id,proposal_id,proposal_revision,version,source_hash,input_json,fingerprint,created_by,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',randomUUID(),fresh.group_id,source.proposalId,source.proposalRevision,(latest?.version??0)+1,source.sourceHash,JSON.stringify(input),preview.fingerprint,fresh.persona,new Date().toISOString());
   return this.view(fresh);
  });
 }
 review(session:Session,input:unknown){
  const data=fields(input,['draftId','fingerprint','confirmDraftReview']);invariant(data.confirmDraftReview===true,'SPLIT_EXPLICIT_REVIEW_REQUIRED');
  return this.db.transaction(()=>{
   const fresh=this.actor(session),row=this.latest(fresh.group_id);invariant(row&&row.id===data.draftId&&row.fingerprint===data.fingerprint,'SPLIT_DRAFT_CHANGED',409);
   const source=this.source(fresh);invariant(source&&source.sourceHash===row.source_hash,'SPLIT_SOURCE_CHANGED',409);invariant(source.editable,'SPLIT_PAYMENT_ALREADY_STARTED',409);
   const preview=previewAllocationAgreement(JSON.parse(row.input_json));invariant(preview.fingerprint===row.fingerprint,'SPLIT_DRAFT_CORRUPT',500);
   const own=this.privateView(fresh,preview);invariant(own.view.spendBoundary.status==='WITHIN_LIMIT','SPLIT_PRIVATE_BOUNDARY_BLOCKED',409);
   this.db.run('INSERT OR IGNORE INTO split_draft_reviews VALUES(?,?,?,?,?,?)',row.id,fresh.group_id,fresh.persona,preview.fingerprint,own.version,new Date().toISOString());
   return this.view(fresh);
  });
 }
}
