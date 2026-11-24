import {randomUUID} from 'node:crypto';
import {ProductDatabase,type Session} from './db.js';
import {invariant,validateParsed,ProductError,type ParsedConstraint,type OfferPackageTerms} from './domain.js';
import {groupAllocationProjection} from './allocation-agreement.js';
import {quoteCatalog,validateQuoteTemplate,publicQuoteTemplate,defaultQuoteConfiguration,compileItemizedQuote,ownItemizedCheck,quoteFields,quoteHash,STUDIO_STAY_ID,type QuoteTemplate} from './itemized-quote.js';
import {CommitmentService} from './commitments.js';
import {itemBinding,assertItemAgreementCurrent,itemAgreement,itemCleanupRequired,cleanupResourceHash,itemContextHash} from './itemized-binding.js';
import {itemizedNeedsGuide} from './itemized-needs.js';
import {compileItemizedOffer,itemOfferApplication,itemSourceMatchesCatalog,itemizedBuyerChecks,itemizedOfferCovers,offerRedemptionCount} from './itemized-offers.js';
import {projectItemizedDemand} from './itemized-demand.js';

type SourceRow={id:string;group_id:string;version:number;template_id:string;template_json:string;issued_at:string;expires_at:string;created_by:string};
type DraftRow={id:string;group_id:string;source_id:string;version:number;goal_revision:number;context_hash:string;configuration_json:string;fingerprint:string;created_by:string;created_at:string};
export class ItemizedQuoteService {
 constructor(readonly db:ProductDatabase,readonly catalog:()=>QuoteTemplate[]=quoteCatalog,readonly now:()=>number=Date.now,readonly commitments=new CommitmentService(db,undefined)){}
 private templates(){const rows=this.catalog().map(validateQuoteTemplate);invariant(rows.length>0&&rows.length<=20&&new Set(rows.map(r=>r.id)).size===rows.length,'INVALID_ITEM_QUOTE');return rows;}
 private actor(session:Session){const f=this.db.session(session.id);invariant(f?.group_id&&f.persona!=='merchant'&&this.db.get('SELECT user_id FROM group_members WHERE group_id=? AND user_id=?',f.group_id,f.persona),'PARTICIPANT_ONLY',403);return f as Session&{group_id:string};}
 private latestSource(group:string){return this.db.get<SourceRow>('SELECT * FROM item_quote_sources WHERE group_id=? ORDER BY version DESC LIMIT 1',group);}
 private latestDraft(group:string){return this.db.get<DraftRow>('SELECT * FROM item_quote_drafts WHERE group_id=? ORDER BY version DESC LIMIT 1',group);}
 private context(f:ReturnType<ItemizedQuoteService['actor']>){
  const members=this.db.all<{id:string;name:string}>('SELECT m.user_id AS id,u.name FROM group_members m JOIN users u ON u.id=m.user_id WHERE m.group_id=? ORDER BY u.rowid',f.group_id),goal=this.db.goal(f.group_id),source=this.latestSource(f.group_id);
  const invited=!!this.db.get('SELECT j.user_id FROM joined_identities j JOIN group_members m ON m.user_id=j.user_id WHERE m.group_id=? LIMIT 1',f.group_id);
  const proposal=this.db.latestProposal(goal.id),legacy=!!proposal&&!itemBinding(this.db,proposal),finished=!!this.db.get('SELECT s.id FROM capture_sagas s JOIN proposals p ON p.id=s.proposal_id WHERE p.goal_id=?',goal.id),eligible=invited&&!legacy&&!finished&&members.length<=4;
  const template=source?validateQuoteTemplate(JSON.parse(source.template_json)):null,current=template?this.templates().find(t=>t.id===template.id):null;
  const offer=source?itemOfferApplication(this.db,source.id):undefined;
  const sourceCurrent=!!source&&!!template&&itemSourceMatchesCatalog(this.db,source,template,current??undefined)&&Date.parse(source.expires_at)>this.now();
  const contextHash=source&&template?quoteHash({sourceId:source.id,expiresAt:source.expires_at,template:publicQuoteTemplate(template),revision:goal.revision,members}):null;
  return {members,goal,source,template,eligible,sourceCurrent,contextHash,proposal,finished,offer};
 }
 private owner(f:ReturnType<ItemizedQuoteService['actor']>,compiled:ReturnType<typeof compileItemizedQuote>){const row=this.db.get<{parsed_json:string;confirmed:number;version:number}>('SELECT parsed_json,confirmed,version FROM constraints WHERE group_id=? AND user_id=?',f.group_id,f.persona)!;return {view:compiled.allocation?.participantIds.includes(f.persona)?ownItemizedCheck(compiled,{persona:f.persona,parsed:validateParsed(JSON.parse(row.parsed_json)),confirmed:!!row.confirmed}):null,version:row.version};}
 private compile(c:ReturnType<ItemizedQuoteService['context']>,configuration:unknown){invariant(c.source&&c.template,'ITEM_SOURCE_REQUIRED',409);return compileItemizedQuote(c.template,c.members.map(m=>m.id),configuration,{id:c.source.id,version:c.source.version,expiresAt:c.source.expires_at});}
 private projection(f:ReturnType<ItemizedQuoteService['actor']>,compiled:ReturnType<typeof compileItemizedQuote>){return {quote:compiled.quote,configuration:compiled.configuration,shared:compiled.allocation?groupAllocationProjection(compiled.allocation):null,own:this.owner(f,compiled).view,blockers:compiled.blockers,paymentEligible:false,changesPaymentTerms:false,supplierVerified:false};}
 private offersForDraft(f:ReturnType<ItemizedQuoteService['actor']>,c:ReturnType<ItemizedQuoteService['context']>,draft:DraftRow|undefined){
  if(!draft||!c.source||!c.template||c.template.id!==STUDIO_STAY_ID||c.offer||!c.eligible||!c.sourceCurrent||
    c.members.length!==4||draft.source_id!==c.source.id||draft.context_hash!==c.contextHash)return [];
  const {compiled:before,result}=itemAgreement(this.db,draft);
  if(result.configuration.sharedSplit.kind==='EXACT')return [];
  const members=this.db.constraintRows(f.group_id);
  if(!members.every(m=>m.confirmed))return [];
  const now=this.now(),template=c.template,source=c.source,oldShares=before.allocation!.shares;
  return this.db.all<{id:string;terms_json:string}>("SELECT id,terms_json FROM merchant_offer_versions WHERE merchant_id=? AND status='PUBLISHED' ORDER BY version DESC",template.merchant.id).flatMap(row=>{
   const terms=JSON.parse(row.terms_json) as OfferPackageTerms;
   if(!itemizedOfferCovers(template,terms,members.length)||now<Date.parse(terms.validFrom)||now>=Date.parse(terms.validUntil)||
     offerRedemptionCount(this.db,row.id,now)>=terms.maxRedemptions||
     this.db.get('SELECT source_id FROM item_offer_applications WHERE offer_id=? AND group_id=?',row.id,f.group_id))return [];
   const expiry=new Date(Math.min(Date.parse(source.expires_at),Date.parse(terms.validUntil))).toISOString();
   const evaluated=compileItemizedOffer(template,c.members.map(m=>m.id),result.configuration,{id:source.id,version:source.version,expiresAt:expiry},terms.discountPercent);
   const {allocation}=evaluated.compiled;
   if(!allocation||!evaluated.withinDiscountCap||evaluated.savingsCents<=0||!itemizedBuyerChecks(members,evaluated.compiled).every(check=>check?.canReview)||
     allocation.shares.some(s=>s.amountCents<=0||s.amountCents>10000000))return [];
   return [{row,priced:evaluated.priced,configuration:result.configuration,expiry,view:{
     id:row.id,version:terms.version,discountPercent:terms.discountPercent,savingsCents:evaluated.savingsCents,
     beforeTotalCents:before.quote.totalCents!,afterTotalCents:allocation.quotedTotalCents,sourceId:source.id,draftId:draft.id,
     terms,shares:c.members.map(m=>({name:m.name,participantId:m.id,beforeCents:oldShares.find(s=>s.participantId===m.id)!.amountCents,
       afterCents:allocation.shares.find(s=>s.participantId===m.id)!.amountCents}))
   }}];
  });
 }
 needsSource(session:Session){
  const actor=this.actor(session);
  if(!this.latestSource(actor.group_id))return null;
  const {source,template,sourceCurrent}=this.context(actor);
  return source&&template?{category:template.category,scope:quoteHash({id:source.id,sourceCurrent})}:null;
 }
 needsGuide(session:Session,needs:ParsedConstraint){
  const f=this.actor(session);
  if(!this.latestSource(f.group_id))return null;
  const c=this.context(f);
  if(!c.source||!c.template)return null;
  const ids=c.members.map(m=>m.id),row=this.latestDraft(f.group_id);
  const currentDraft=row?.source_id===c.source.id&&row.context_hash===c.contextHash?row:null;
  const base=c.eligible&&ids.length===c.template.groupSize&&(!c.offer||currentDraft)?{
   configuration:currentDraft?JSON.parse(currentDraft.configuration_json):defaultQuoteConfiguration(c.template,ids),
   draftVersion:currentDraft?.version??null,
   ...(c.offer?{fixed:true}:{})
  }:null;
  return itemizedNeedsGuide(c.template,{id:c.source.id,version:c.source.version,expiresAt:c.source.expires_at,current:c.sourceCurrent},ids,f.persona,needs,base);
 }
 view(session:Session){
  const f=this.actor(session),c=this.context(f),organizer=this.db.organizer(f.group_id,f.persona),row=this.latestDraft(f.group_id);let draft=null;
  const configurationAtSave=row?JSON.parse(row.configuration_json):null,split=configurationAtSave?.sharedSplit;
  const savedIds:string[]=split?.kind==='EQUAL'?split.participantIds:split?.kind==='WEIGHTED'?split.weights.map((w:{participantId:string})=>w.participantId):split?.kind==='EXACT'?split.shares.map((s:{participantId:string})=>s.participantId):[];
  const sameMembers=savedIds.length===c.members.length&&c.members.every(m=>savedIds.includes(m.id));
  if(row&&c.source&&c.template&&row.source_id===c.source.id&&c.members.length===4&&sameMembers){
   const compiled=this.compile(c,configurationAtSave);invariant(compiled.allocation?.fingerprint===row.fingerprint,'ITEM_DRAFT_CORRUPT',500);
   const current=c.eligible&&c.sourceCurrent&&row.context_hash===c.contextHash;
   const historical=c.finished&&!!this.db.get('SELECT proposal_id FROM item_payment_proposals WHERE draft_id=?',row.id);
   const reviews=historical?this.db.all<{user_id:string}>('SELECT user_id FROM item_quote_reviews WHERE draft_id=? AND fingerprint=?',row.id,row.fingerprint):current?this.db.all<{user_id:string}>(`SELECT r.user_id FROM item_quote_reviews r JOIN constraints c ON c.group_id=r.group_id AND c.user_id=r.user_id WHERE r.draft_id=? AND r.fingerprint=? AND r.boundary_version=c.version`,row.id,row.fingerprint):[];
   const result=this.projection(f,compiled);draft={id:row.id,version:row.version,current,historical,...result,reviews:c.members.map(m=>({participantId:m.id,reviewed:reviews.some(r=>r.user_id===m.id)})),reviewedCount:reviews.length,ownReviewed:reviews.some(r=>r.user_id===f.persona),canReview:current&&!!result.own?.canReview&&!reviews.some(r=>r.user_id===f.persona)};
  }
  const configuration=c.template&&c.members.length===4?defaultQuoteConfiguration(c.template,c.members.map(m=>m.id)):null;let suggested=null,defaultUnavailable=false;
  if(configuration&&c.sourceCurrent&&c.eligible)try{suggested=this.projection(f,this.compile(c,configuration));}catch(e){if(!(e instanceof ProductError))throw e;defaultUnavailable=true;}
  const accepted=draft?.historical?this.db.all<{user_id:string}>('SELECT user_id FROM item_agreement_acceptances WHERE draft_id=? AND fingerprint=?',draft.id,draft.shared!.fingerprint):draft?.current?this.db.all<{user_id:string}>('SELECT a.user_id FROM item_agreement_acceptances a JOIN constraints c ON c.group_id=a.group_id AND c.user_id=a.user_id WHERE a.draft_id=? AND a.fingerprint=? AND a.boundary_version=c.version',draft.id,draft.shared!.fingerprint):[];
  const payable=row?this.db.get<{proposal_id:string}>('SELECT proposal_id FROM item_payment_proposals WHERE draft_id=?',row.id):null;
  const offerOptions=this.offersForDraft(f,c,row).map(o=>o.view);
  const appliedOffer=c.offer?JSON.parse(c.offer.offer_snapshot_json) as OfferPackageTerms:null;
  return {kind:'ITEMIZED_QUOTE_WORKSPACE',eligible:c.eligible,organizer,members:c.members,catalog:c.eligible?this.templates().map(publicQuoteTemplate):[],active:c.source&&c.template?{id:c.source.id,version:c.source.version,expiresAt:c.source.expires_at,template:publicQuoteTemplate(c.template),current:c.sourceCurrent,contextHash:c.contextHash,configuration}:null,draft,suggested,defaultUnavailable,previousDraftOutdated:!!row&&!draft,canConfigure:c.eligible&&c.sourceCurrent&&c.members.length===4&&!c.offer,paymentEligible:!!payable&&!!draft?.current&&!itemCleanupRequired(this.db,f.group_id).length,changesPaymentTerms:false,agreement:{acceptedCount:accepted.length,ownAccepted:accepted.some(a=>a.user_id===f.persona),canAccept:!!draft?.current&&!!draft.own?.canReview&&!accepted.some(a=>a.user_id===f.persona)&&!payable,proposalId:payable?.proposal_id??null,cleanupRequired:itemCleanupRequired(this.db,f.group_id).length>0},offerOptions,appliedOffer,finished:c.finished};
 }
 private invalidate(f:ReturnType<ItemizedQuoteService['actor']>){
  this.db.assertMutable(f.group_id);const goal=this.db.goal(f.group_id),p=this.db.latestProposal(goal.id);if(!p||p.state==='PROPOSAL_STALE')return;
  invariant(itemBinding(this.db,p),'ITEM_FRESH_GROUP_REQUIRED',409);invariant(!this.db.get('SELECT id FROM capture_sagas WHERE proposal_id=?',p.id),'TRANSACTION_TERMS_FROZEN',409);
  this.commitments.markStale(goal.id,f.persona);this.db.run("UPDATE proposals SET state='PROPOSAL_STALE',financial_state='PROPOSAL_STALE' WHERE id=?",p.id);this.db.run("UPDATE purchase_goals SET revision=revision+1,state='COLLECTING_CONSTRAINTS' WHERE id=?",goal.id);this.db.audit(f.persona,'ITEMIZED_TERMS_CHANGED',p.id,p.revision);
 }
 select(session:Session,input:unknown){
  const v=quoteFields(input,['templateId','baseSourceId','confirmSource']);invariant(v.confirmSource===true,'ITEM_EXPLICIT_SOURCE_REQUIRED');
  return this.db.transaction(()=>{const f=this.actor(session),c=this.context(f);invariant(this.db.organizer(f.group_id,f.persona),'ORGANIZER_ONLY',403);invariant(c.eligible,'ITEM_FRESH_GROUP_REQUIRED',409);invariant(v.baseSourceId===(c.source?.id??null),'ITEM_SOURCE_CHANGED',409);
   const template=this.templates().find(t=>t.id===v.templateId);invariant(template,'ITEM_SOURCE_NOT_FOUND',404);
   invariant(this.db.get<{auto_finalize:number}>('SELECT auto_finalize FROM group_agent_settings WHERE group_id=? ORDER BY version DESC LIMIT 1',f.group_id)?.auto_finalize!==1,'ITEM_EXPLICIT_FINALIZATION_REQUIRED',409);
   if(c.sourceCurrent&&c.template?.id===template.id&&!c.offer)return this.view(f);
   this.invalidate(f);
   const id=randomUUID(),issued=new Date(this.now()).toISOString(),expires=new Date(this.now()+template.validForSeconds*1000).toISOString();
   this.db.run('INSERT INTO item_quote_sources(id,group_id,version,template_id,template_json,issued_at,expires_at,created_by) VALUES(?,?,?,?,?,?,?,?)',id,f.group_id,(c.source?.version??0)+1,template.id,JSON.stringify(template),issued,expires,f.persona);
   // Remove only this group's obsolete derived legacy projection, never commercial evidence.
   const binding=this.db.get<{cohort_id:string}>('SELECT cohort_id FROM group_projection_bindings WHERE group_id=?',f.group_id);
   if(binding){this.db.run('DELETE FROM group_projection_bindings WHERE group_id=?',f.group_id);this.db.run('DELETE FROM merchant_demand_projection WHERE cohort_id=?',binding.cohort_id);}
   return this.view(f);
  });
 }
 private checked(f:ReturnType<ItemizedQuoteService['actor']>,v:Record<string,unknown>){const c=this.context(f);invariant(c.eligible&&c.sourceCurrent,'ITEM_SOURCE_EXPIRED_OR_CHANGED',409);invariant(!c.offer,'ITEM_OFFER_DRAFT_CHANGED',409);invariant(c.source?.id===v.sourceId&&c.contextHash===v.contextHash,'ITEM_SOURCE_CHANGED',409);invariant(c.members.length===4,'ITEM_QUOTE_FOUR_MEMBERS_REQUIRED',409);return c;}
 preview(session:Session,input:unknown){const v=quoteFields(input,['sourceId','contextHash','configuration']),f=this.actor(session),c=this.checked(f,v),compiled=this.compile(c,v.configuration);return {...this.projection(f,compiled),sourceId:c.source!.id,contextHash:c.contextHash,baseDraftId:this.latestDraft(f.group_id)?.id??null};}
 save(session:Session,input:unknown){
  const v=quoteFields(input,['sourceId','contextHash','configuration','baseDraftId','fingerprint','confirmSharedDraft']);invariant(v.confirmSharedDraft===true,'ITEM_EXPLICIT_SHARE_REQUIRED');
  return this.db.transaction(()=>{const f=this.actor(session);invariant(this.db.organizer(f.group_id,f.persona),'ORGANIZER_ONLY',403);const current=this.context(f),old=this.latestDraft(f.group_id);if(current.eligible&&current.sourceCurrent&&current.source?.id===v.sourceId&&old&&old.fingerprint===v.fingerprint&&old.context_hash===current.contextHash&&this.compile(current,v.configuration).allocation?.fingerprint===v.fingerprint)return this.view(f);const c=this.checked(f,v),compiled=this.compile(c,v.configuration);invariant(compiled.allocation&&compiled.blockers.length===0,'ITEM_QUOTE_BLOCKED',409);invariant(compiled.allocation.fingerprint===v.fingerprint,'ITEM_PREVIEW_CHANGED',409);
   if(old&&old.fingerprint===v.fingerprint&&old.context_hash===c.contextHash)return this.view(f);
   invariant(v.baseDraftId===(old?.id??null),'ITEM_DRAFT_CHANGED',409);
   this.invalidate(f);const next=this.context(f);
   this.db.run('INSERT INTO item_quote_drafts VALUES(?,?,?,?,?,?,?,?,?,?)',randomUUID(),f.group_id,c.source!.id,(old?.version??0)+1,next.goal.revision,next.contextHash!,JSON.stringify(compiled.configuration),compiled.allocation.fingerprint,f.persona,new Date(this.now()).toISOString());
   projectItemizedDemand(this.db,f.group_id,this.now());return this.view(f);
  });
 }
 applyOffer(session:Session,input:unknown){
  const v=quoteFields(input,['offerId','sourceId','draftId','confirmRepricedDraft']);
  invariant(v.confirmRepricedDraft===true&&typeof v.offerId==='string'&&typeof v.sourceId==='string'&&typeof v.draftId==='string','ITEM_EXPLICIT_OFFER_REQUIRED',403);
  return this.db.transaction(()=>{
   const f=this.actor(session),c=this.context(f),draft=this.latestDraft(f.group_id);
   invariant(this.db.organizer(f.group_id,f.persona),'ORGANIZER_ONLY',403);
   const existing=c.offer;
   if(existing&&existing.offer_id===v.offerId&&existing.previous_source_id===v.sourceId&&existing.previous_draft_id===v.draftId&&draft?.id===existing.draft_id)return this.view(f);
   invariant(c.source?.id===v.sourceId&&draft?.id===v.draftId,'ITEM_DRAFT_CHANGED',409);
   const selected=this.offersForDraft(f,c,draft).find(o=>o.row.id===v.offerId);
   invariant(selected,'ITEM_OFFER_UNAVAILABLE',409);
   this.db.assertMutable(f.group_id);
   if(c.proposal)invariant(!this.db.get(`SELECT c.id FROM commitments c JOIN proposal_allocations a ON a.id=c.allocation_id
    WHERE a.proposal_id=? AND (c.pending_operation IS NOT NULL OR c.lock_owner IS NOT NULL OR c.capture_detected=1 OR c.state='CAPTURED')`,c.proposal.id),'PAYMENT_IN_PROGRESS_TRY_AGAIN',409);
   this.invalidate(f);
   const created=new Date(this.now()).toISOString(),sourceId=randomUUID(),draftId=randomUUID(),version=c.source!.version+1;
   const source={id:sourceId,group_id:f.group_id,version,template_json:JSON.stringify(selected.priced),expires_at:selected.expiry};
   const compiled=compileItemizedQuote(selected.priced,c.members.map(m=>m.id),selected.configuration,{id:sourceId,version,expiresAt:selected.expiry});
   invariant(compiled.allocation?.quotedTotalCents===selected.view.afterTotalCents,'ITEM_OFFER_CHANGED',409);
   this.db.run('INSERT INTO item_quote_sources VALUES(?,?,?,?,?,?,?,?)',sourceId,f.group_id,version,selected.priced.id,source.template_json,created,selected.expiry,f.persona);
   const goal=this.db.goal(f.group_id);
   this.db.run('INSERT INTO item_quote_drafts VALUES(?,?,?,?,?,?,?,?,?,?)',draftId,f.group_id,sourceId,draft!.version+1,goal.revision,
    itemContextHash(this.db,source),JSON.stringify(compiled.configuration),compiled.allocation.fingerprint,f.persona,created);
   this.db.run('INSERT INTO item_offer_applications VALUES(?,?,?,?,?,?,?,?)',sourceId,f.group_id,selected.row.id,c.source!.id,draft!.id,draftId,selected.row.terms_json,created);
   this.db.audit(f.persona,'ITEM_OFFER_APPLIED_TO_DRAFT',draftId,goal.revision);
   projectItemizedDemand(this.db,f.group_id,this.now());
   return this.view(f);
  });
 }
 review(session:Session,input:unknown){const v=quoteFields(input,['draftId','fingerprint','confirmDraftReview']);invariant(v.confirmDraftReview===true,'ITEM_EXPLICIT_REVIEW_REQUIRED');return this.db.transaction(()=>{const f=this.actor(session),c=this.context(f),row=this.latestDraft(f.group_id);invariant(row&&row.id===v.draftId&&row.fingerprint===v.fingerprint,'ITEM_DRAFT_CHANGED',409);invariant(c.eligible&&c.sourceCurrent&&row.source_id===c.source?.id&&row.context_hash===c.contextHash,'ITEM_SOURCE_CHANGED',409);const compiled=this.compile(c,JSON.parse(row.configuration_json));invariant(compiled.allocation?.fingerprint===row.fingerprint,'ITEM_DRAFT_CORRUPT',500);const own=this.owner(f,compiled);invariant(own.view?.canReview,'ITEM_OWN_BOUNDARIES_BLOCKED',409);this.db.run('INSERT OR IGNORE INTO item_quote_reviews VALUES(?,?,?,?,?,?)',row.id,f.group_id,f.persona,row.fingerprint,own.version,new Date(this.now()).toISOString());return this.view(f);});}
 accept(session:Session,input:unknown){
  const v=quoteFields(input,['draftId','fingerprint','confirmAgreement']);invariant(v.confirmAgreement===true,'ITEM_EXPLICIT_ACCEPTANCE_REQUIRED');
  return this.db.transaction(()=>{const f=this.actor(session),c=this.context(f),row=this.latestDraft(f.group_id);invariant(c.eligible&&c.sourceCurrent&&row&&row.id===v.draftId&&row.fingerprint===v.fingerprint&&row.context_hash===c.contextHash,'ITEM_SOURCE_CHANGED',409);this.db.assertMutable(f.group_id);
   const own=this.owner(f,this.compile(c,JSON.parse(row.configuration_json)));invariant(own.view?.canReview,'ITEM_OWN_BOUNDARIES_BLOCKED',409);
   this.db.run('INSERT OR IGNORE INTO item_agreement_acceptances VALUES(?,?,?,?,?,?)',row.id,f.group_id,f.persona,row.fingerprint,own.version,new Date(this.now()).toISOString());
   const count=this.db.get<{n:number}>('SELECT COUNT(*) AS n FROM item_agreement_acceptances WHERE draft_id=?',row.id)!.n;
   if(count===4&&!this.db.get('SELECT proposal_id FROM item_payment_proposals WHERE draft_id=?',row.id)){
    const a=assertItemAgreementCurrent(this.db,row),id=randomUUID(),created=new Date(this.now()).toISOString();
    this.db.run("INSERT INTO proposals(id,goal_id,revision,package_id,state,result_json,explanation,explanation_source,created_at) VALUES(?,?,?,NULL,'PROPOSED',?,?,'OFFLINE_DEMO',?)",id,c.goal.id,c.goal.revision,JSON.stringify(a.result),'Exact itemized agreement accepted by all four participants. No payment is approved.',created);
    for(const s of a.result.allocations)this.db.run('INSERT INTO proposal_allocations VALUES(?,?,?,?,?)',randomUUID(),id,s.userId,s.shareCents,JSON.stringify({agreementFingerprint:row.fingerprint,items:a.result.shared.shares.find(x=>x.participantId===s.userId)!.items}));
    this.db.run('INSERT INTO item_payment_proposals VALUES(?,?,?,?,?)',id,f.group_id,row.id,row.fingerprint,created);this.commitments.ensure(this.db.get('SELECT * FROM proposals WHERE id=?',id)!,f.persona);this.db.run("UPDATE purchase_goals SET state='PROPOSED' WHERE id=?",c.goal.id);this.db.audit(f.persona,'PROPOSAL_EVALUATED',id,c.goal.revision);
   }return this.view(f);
  });
 }
 async cleanup(session:Session,input:unknown){const v=quoteFields(input,['confirmCleanup']);invariant(v.confirmCleanup===true,'ITEM_EXPLICIT_CLEANUP_REQUIRED');const f=this.actor(session);invariant(this.db.organizer(f.group_id,f.persona),'ORGANIZER_ONLY',403);this.db.assertMutable(f.group_id);
  for(const id of itemCleanupRequired(this.db,f.group_id)){const result=await this.commitments.cleanupSuperseded(f,id);invariant(result.complete,'STALE_AUTHORIZATION_CLEANUP_REQUIRED',409);const fresh=this.actor(f);invariant(fresh.persona===f.persona&&fresh.group_id===f.group_id,'PERSONA_CHANGED',409);this.db.run('INSERT INTO item_cleanup_receipts VALUES(?,?,?,?,?)',randomUUID(),f.group_id,id,cleanupResourceHash(this.db,id),new Date(this.now()).toISOString());}return this.view(f);
 }
}



