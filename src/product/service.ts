import { randomUUID } from 'node:crypto';
import { ProductDatabase, type Session } from './db.js';
import { invariant, normalize, validateParsed, publicPackage, PERSONAS, ITEM_ROOM_KEYS, type MerchantPackage, type ParsedConstraint, type SolverResult, type Evaluation } from './domain.js';
import { solve, publicFacts, renderExplanation } from './solver.js';
import type { AiProvider } from './ai.js';
import type { CommitmentService } from './commitments.js';
import type { CaptureSagaService } from './capture-saga.js';
import { catalogForGroup } from './catalog.js';
import { ConsumerOfferService } from './offers.js';
import { AuthorityService } from './authority.js';
import { needsPriceGuide } from './needs-guide.js';
import {createNeedsDraft,decodeNeedsDraft,setDraftBudget,applyQuestionAnswer,quickNeedsKeys,type NeedsDraft} from './needs-conversation.js';
import {itemizedResearchFacts} from './itemized-needs.js';
import {projectItemizedDemand} from './itemized-demand.js';
import {CatalogResearchContext,priceContextFingerprint} from './catalog-research.js';
import {SplitDraftService} from './split-drafts.js';
import {ItemizedQuoteService} from './itemized-service.js';
import {isItemPayment,type ItemPaymentResult} from './itemized-binding.js';

export class ProductService {
  get itemizedQuotes(){return new ItemizedQuoteService(this.database,undefined,undefined,this.commitments);}
  get splitDrafts(){return new SplitDraftService(this.database);}
  private readonly activeResearch=new Set<string>();
  get offers(){return new ConsumerOfferService(this.database,this.commitments);}
  constructor(readonly database: ProductDatabase, readonly ai: AiProvider, readonly aiMode: 'openai' | 'offline-demo',readonly commitments?:CommitmentService,readonly sagas?:CaptureSagaService) {}
  private current(session: Session) { const fresh=this.database.session(session.id); invariant(fresh,'SESSION_EXPIRED',401); return fresh; }
  private participant(session: Session) { const fresh=this.current(session); invariant(fresh.persona!=='merchant','PARTICIPANT_ONLY',403); invariant(fresh.group_id,'CREATE_OR_TRY_DEMO_FIRST',409); return fresh as Session & {group_id:string}; }
  private needsMutable(fresh:Session&{group_id:string}) {this.database.assertMutable(fresh.group_id);invariant(!this.database.get('SELECT s.id FROM capture_sagas s JOIN proposals p ON p.id=s.proposal_id JOIN purchase_goals g ON g.id=p.goal_id JOIN item_quote_sources q ON q.group_id=g.group_id WHERE g.group_id=? LIMIT 1',fresh.group_id),'TRANSACTION_TERMS_FROZEN',409);}
  private unchanged(session: Session, revision: number) { const fresh=this.participant(session); this.needsMutable(fresh); invariant(fresh.persona===session.persona && fresh.group_id===session.group_id,'PERSONA_CHANGED',409); invariant(this.database.goal(fresh.group_id).revision===revision,'PLAN_CHANGED_TRY_AGAIN',409); return fresh; }
  sessionView(session: Session) { const fresh=this.current(session);const joined=!!this.database.get('SELECT user_id FROM joined_identities WHERE session_id=?',fresh.id);const user=joined?this.database.get<{id:string;name:string;color:string}>('SELECT * FROM users WHERE id=?',fresh.persona):undefined;return {persona:fresh.persona,hasGroup:!!fresh.group_id,groupId:fresh.group_id,csrfToken:fresh.csrf_token,aiMode:this.aiMode,personas:joined?[user!]:[...PERSONAS,{id:'merchant',name:'Summit Weekend',color:'amber'}],demo:true,joinedIdentity:joined}; }
  switchPersona(session: Session, persona: unknown) { invariant(!this.database.get('SELECT user_id FROM joined_identities WHERE session_id=?',session.id),'INVITE_IDENTITY_CANNOT_SWITCH',403);invariant(typeof persona==='string' && [...PERSONAS.map(p=>p.id),'merchant'].includes(persona),'INVALID_PERSONA');this.database.run('UPDATE demo_sessions SET persona=? WHERE id=?',persona,session.id);return this.sessionView(session); }
  create(session: Session, name: unknown, description: unknown, seeded=false) { invariant(!this.database.get('SELECT user_id FROM joined_identities WHERE session_id=?',session.id),'INVITE_IDENTITY_CANNOT_USE_DEMO',403); invariant(typeof name==='string' && name.trim().length>=3 && name.trim().length<=80,'INVALID_PLAN_NAME');invariant(typeof description==='string' && description.trim().length>=10 && description.trim().length<=1000,'INVALID_GOAL');invariant(this.current(session).persona!=='merchant','PARTICIPANT_ONLY',403);this.database.assertMutable(this.current(session).group_id);this.database.createGroup(session,name.trim(),description.trim(),seeded);return this.group(session); }
  private catalogPackages(groupId?:string) {return catalogForGroup(this.database,groupId);}
  catalog() {return {merchant:{id:'summit-weekend',name:'Summit Weekend',fictional:true},packages:this.catalogPackages().map(publicPackage)};}
  private projection(e: Evaluation, persona: string, result:SolverResult) {
    const pkg=result.catalogSnapshot.find(p=>p.id===e.packageId)!;
    const publicFailures=e.checks.filter(c=>!c.passed && !c.userId && c.visibility==='PUBLIC').map(c=>c.key);
    return {package:publicPackage(pkg),feasible:e.feasible,publicFailures,groupNeedsMet:e.feasible,ownChecks:e.checks.filter(c=>c.userId===persona),ownAllocation:e.allocations.find(a=>a.userId===persona) ?? null,totalCents:e.totalCents,rank:e.rank,qualityScore:e.scores?.quality??null,priceEfficiency:e.scores?.priceEfficiency??null,
      comparisonLabels:!e.feasible?[]:[...(result.comparisons.recommendedId===e.packageId?['Best Value / Recommended']:[]),...(result.comparisons.lowestCostId===e.packageId?['Lowest Cost']:[]),...(result.comparisons.bestExperienceId===e.packageId?['Best Experience']:[])]};
  }
  group(session: Session) {
    const fresh=this.participant(session);const db=this.database;this.commitments?.reconcileIntegrity(fresh.group_id,fresh.persona);const goal=db.goal(fresh.group_id);const group=db.get<{name:string}>('SELECT name FROM groups WHERE id=?',fresh.group_id)!;
    const row=db.latestProposal(goal.id);const current=row && row.revision===goal.revision && row.state!=='PROPOSAL_STALE' ? row : undefined;
    const itemized=current&&isItemPayment(db,current)?JSON.parse(current.result_json) as ItemPaymentResult:null;
    const result=current&&!itemized ? JSON.parse(current.result_json) as SolverResult : null;
    if(current?.state==='PROPOSED' && this.commitments)db.transaction(()=>this.commitments!.ensure(current,fresh.persona));
    const progress=current && ['PROPOSED','CONFIRMED','REPLAN_REQUIRED'].includes(current.state)?this.commitments?.progress(current):undefined;
    const saga=this.sagas?.view(fresh)??null;
    const paymentSteps=itemized&&saga?db.all<{user_id:string;operation:string;state:string;verified_at:string|null;attempts:number}>('SELECT a.user_id,f.operation,f.state,f.verified_at,f.attempts FROM financial_steps f JOIN commitments c ON c.id=f.commitment_id JOIN proposal_allocations a ON a.id=c.allocation_id WHERE f.saga_id=?',saga.id):[];
    const members=db.constraintRows(fresh.group_id).map(member=>{
      const parsed=validateParsed(JSON.parse(member.parsed_json));const allocation=(itemized?.allocations??result?.selected?.allocations)?.find(a=>a.userId===member.user_id);
      const steps=paymentSteps.filter(s=>s.user_id===member.user_id),verified=(op:string)=>steps.some(s=>s.operation===op&&s.state==='SUCCEEDED'&&s.verified_at);
      const status=verified('REFUND')?'REFUNDED':verified('CAPTURE')?'CAPTURED':verified('VOID')?'VOIDED':steps.some(s=>s.operation==='CAPTURE'&&s.attempts>0&&['REQUESTING','UNKNOWN'].includes(s.state))?'PAYMENT_PROCESSING':progress?.statuses[member.user_id]??'NOT_STARTED';
      return {id:member.user_id,name:member.name,color:PERSONAS.find(p=>p.id===member.user_id)?.color??'blue',organizer:db.organizer(fresh.group_id,member.user_id),constraintsConfirmed:!!member.confirmed,shareCents:allocation?.shareCents ?? null,commitmentStatus:status,publicRequirements:parsed.requirements.filter(r=>r.visibility==='PUBLIC'),publicPreferences:parsed.preferences.filter(r=>r.visibility==='PUBLIC')};
    });
    return {name:group.name,goal:goal.description,revision:goal.revision,state:progress?.state??goal.state,persona:fresh.persona,members,capturedCents:progress?.capturedCents??0,committedCount:progress?.committedCount??0,authorizedCents:itemized&&saga?members.filter(m=>m.commitmentStatus==='AUTHORIZED').reduce((n,m)=>n+(m.shareCents??0),0):progress?.authorizedCents??0,ready:progress?.ready??false,captureDetected:progress?.captureDetected??false,commitmentDeadline:progress?.deadline??null,paymentsAvailable:this.commitments?.available??false,phase:this.sagas?3:this.commitments?2:1,saga,negativeTestAvailable:this.sagas?.allowNegativeTest??false,availableOffers:this.offers.available(fresh),appliedOffer:this.offers.applied(fresh),proposal:current && (result||itemized) ? {id:current.id,revision:current.revision,feasible:itemized?true:result!.feasible,package:result?.selected ? publicPackage(result.catalogSnapshot.find(p=>p.id===result.selected!.packageId)!):null,itemized,totalCents:itemized?.shared.quotedTotalCents??result?.selected?.totalCents??null,explanation:current.explanation,explanationSource:current.explanation_source,valuePolicyVersion:itemized?.policyVersion??result!.policyVersion,ownAllocation:result?.selected?.allocations.find(a=>a.userId===fresh.persona) ?? null,evaluations:result?result.evaluations.map(e=>this.projection(e,fresh.persona,result)):[]}:null};
  }
  ownConstraint(session: Session) {const fresh=this.participant(session);const row=this.database.constraintRows(fresh.group_id).find(c=>c.user_id===fresh.persona)!;return {statement:row.statement,parsed:validateParsed(JSON.parse(row.parsed_json)),confirmed:!!row.confirmed,source:row.source,version:row.version,revision:this.database.goal(fresh.group_id).revision};}
  resumableConstraintDraft(session: Session) {
    const fresh=this.participant(session),revision=this.database.goal(fresh.group_id).revision,now=Date.now();
    const draft=this.database.get<{id:string;statement:string;parsed_json:string;source:string;goal_revision:number;created_at:string}>(
      'SELECT id,statement,parsed_json,source,goal_revision,created_at FROM constraint_drafts WHERE group_id=? AND user_id=? AND goal_revision=? AND created_at>? AND created_at<=? ORDER BY created_at DESC,rowid DESC LIMIT 1',
      fresh.group_id,fresh.persona,revision,new Date(now-600000).toISOString(),new Date(now).toISOString());
    if(!draft)return null;
    // Reading a private draft never confirms needs, recomputes a plan or grants authority.
    const payload=decodeNeedsDraft(draft.parsed_json);
    if(payload.quoteScope!==this.itemizedQuotes.needsSource(fresh)?.scope)return null;
    return {draftId:draft.id,statement:draft.statement,parsed:payload.parsed,questions:payload.questions,turnCount:payload.turnCount,source:draft.source,revision,expiresAt:new Date(Date.parse(draft.created_at)+600000).toISOString()};
  }
  private guideNeeds(session:Session,draftId:unknown){
    const fresh=this.participant(session),own=this.ownConstraint(fresh);let parsed=own.parsed;
    if(draftId !== undefined) {
      invariant(typeof draftId==='string','INVALID_DRAFT');
      const draft=this.database.get<{parsed_json:string;goal_revision:number;created_at:string}>('SELECT parsed_json,goal_revision,created_at FROM constraint_drafts WHERE id=? AND group_id=? AND user_id=?',draftId,fresh.group_id,fresh.persona);
      invariant(draft,'DRAFT_NOT_FOUND',404);invariant(Date.now()-Date.parse(draft.created_at)<600000,'DRAFT_EXPIRED',409);
      invariant(draft.goal_revision===own.revision,'PLAN_CHANGED_TRY_AGAIN',409);
      const payload=decodeNeedsDraft(draft.parsed_json);
      invariant(payload.quoteScope===this.itemizedQuotes.needsSource(fresh)?.scope,'NEEDS_QUOTE_CHANGED',409);
      parsed=payload.parsed;
    }
    return {fresh,own,parsed};
  }
  quoteGuide(session:Session,draftId?:unknown){
    const {fresh,parsed}=this.guideNeeds(session,draftId);
    return this.itemizedQuotes.needsGuide(fresh,parsed);
  }
  priceGuide(session: Session, draftId?: unknown) {
    const {fresh,own,parsed}=this.guideNeeds(session,draftId);
    const merchant=this.database.get<{merchant_id:string}>('SELECT merchant_id FROM groups WHERE id=?',fresh.group_id)!.merchant_id;
    const catalog=this.catalogPackages(fresh.group_id);invariant(catalog.every(p=>p.merchantId===merchant),'MERCHANT_IDENTITY_MISMATCH',409);
    const identities=this.database.all<{user_id:string}>('SELECT user_id FROM group_members WHERE group_id=? ORDER BY user_id',fresh.group_id).map(m=>m.user_id);
    const guide={...needsPriceGuide(catalog,identities,fresh.persona,parsed,own.revision),unresolvedNeeds:parsed.hardMax===null||parsed.clarifications.length>0};
    return {...guide,contextFingerprint:priceContextFingerprint(catalog,guide)};
  }
  async research(session:Session,question:unknown,draftId?:unknown){
    const fresh=this.participant(session);invariant(typeof question==='string'&&question.trim().length>=3&&question.length<=500,'INVALID_RESEARCH_QUESTION');
    const key=fresh.group_id+'/'+fresh.persona;invariant(!this.activeResearch.has(key),'RESEARCH_BUSY',409);
    this.activeResearch.add(key);
    try{
      const itemized=this.quoteGuide(fresh,draftId);
      if(itemized){
        invariant(this.ai.quoteResearch,'RESEARCH_NOT_AVAILABLE',503);
        const facts=itemizedResearchFacts(itemized);
        const result=await this.ai.quoteResearch(question.trim(),facts);
        const current=this.participant(fresh);
        invariant(current.persona===fresh.persona&&current.group_id===fresh.group_id,'PERSONA_CHANGED',409);
        invariant(this.quoteGuide(current,draftId)?.contextFingerprint===itemized.contextFingerprint,'RESEARCH_CONTEXT_CHANGED',409);
        invariant(result.source===(this.aiMode==='openai'?'OPENAI':'OFFLINE_DEMO'),'INVALID_AI_SOURCE',502);
        const {factIds}=result;
        invariant(Array.isArray(factIds)&&factIds.length>=1&&factIds.length<=4&&new Set(factIds).size===factIds.length&&factIds.every(id=>facts.some(f=>f.id===id)),'UNGROUNDED_RESEARCH_SELECTION',502);
        const id='quote-'+itemized.sourceId;
        return {
          source:{
            id,kind:'FICTIONAL_MERCHANT_QUOTE' as const,label:`${itemized.title} · fictional quote v${itemized.sourceVersion}`,
            observedAt:new Date().toISOString(),contextFingerprint:itemized.contextFingerprint,
            groupSize:itemized.groupSize,joinedCount:itemized.joinedCount
          },
          facts:factIds.map(factId=>({...facts.find(f=>f.id===factId)!,sourceId:id})),aiSource:result.source,explorationOnly:true,groupFitVerified:false,bookingVerified:false,commitmentEligible:false
        };
      }
      invariant(this.ai.research,'RESEARCH_NOT_AVAILABLE',503);
      const guide=this.priceGuide(fresh,draftId),context=new CatalogResearchContext(this.catalogPackages(fresh.group_id),guide);
      const result=await this.ai.research(question.trim(),context),current=this.participant(fresh);
      invariant(current.persona===fresh.persona&&current.group_id===fresh.group_id,'PERSONA_CHANGED',409);
      invariant(this.priceGuide(current,draftId).contextFingerprint===context.source.contextFingerprint,'RESEARCH_CONTEXT_CHANGED',409);
      invariant(result.source===(this.aiMode==='openai'?'OPENAI':'OFFLINE_DEMO'),'INVALID_AI_SOURCE',502);
      return {...context.render(result.selection),aiSource:result.source};
    }finally{this.activeResearch.delete(key);}
  }
  async interpret(session: Session, statement: unknown) {
    const fresh=this.participant(session);this.needsMutable(fresh);invariant(typeof statement==='string' && statement.trim().length>=10 && statement.length<=2000,'INVALID_STATEMENT');const revision=this.database.goal(fresh.group_id).revision;
    const quote=this.itemizedQuotes.needsSource(fresh);
    const interpreted=await this.ai.interpret(statement.trim(),quote?.category);const parsed=validateParsed(interpreted.parsed,true);invariant(interpreted.source==='OPENAI'||interpreted.source==='OFFLINE_DEMO','INVALID_AI_SOURCE',502);
    const current=this.unchanged(fresh,revision);
    invariant(this.itemizedQuotes.needsSource(current)?.scope===quote?.scope,'NEEDS_QUOTE_CHANGED',409);
    if(quote?.category!=='STAY')invariant(!parsed.requirements.some(r=>ITEM_ROOM_KEYS.includes(r.key))&&!interpreted.questions?.some(q=>q.key&&ITEM_ROOM_KEYS.includes(q.key)),'INVALID_AI_SCHEMA',502);
    const id=randomUUID(),payload=createNeedsDraft(parsed,interpreted.questions,quote?.scope);
    this.database.run('INSERT INTO constraint_drafts VALUES(?,?,?,?,?,?,?,?)',id,fresh.group_id,fresh.persona,revision,statement.trim(),JSON.stringify(payload),interpreted.source,new Date().toISOString());
    return {draftId:id,parsed:payload.parsed,questions:payload.questions,turnCount:0,source:interpreted.source,revision};
  }
  private editableNeedsDraft(session:Session,draftId:unknown){
    const fresh=this.participant(session);this.needsMutable(fresh);invariant(typeof draftId==='string','INVALID_DRAFT');
    const row=this.database.get<{id:string;statement:string;parsed_json:string;source:string;goal_revision:number;created_at:string}>('SELECT * FROM constraint_drafts WHERE id=? AND group_id=? AND user_id=?',draftId,fresh.group_id,fresh.persona);
    invariant(row,'DRAFT_NOT_FOUND',404);const age=Date.now()-Date.parse(row.created_at);invariant(age>=0&&age<600000,'DRAFT_EXPIRED',409);
    invariant(row.goal_revision===this.database.goal(fresh.group_id).revision,'PLAN_CHANGED_TRY_AGAIN',409);
    const payload=decodeNeedsDraft(row.parsed_json);
    invariant(payload.quoteScope===this.itemizedQuotes.needsSource(fresh)?.scope,'NEEDS_QUOTE_CHANGED',409);
    invariant(this.resumableConstraintDraft(fresh)?.draftId===draftId,'NEEDS_DRAFT_CHANGED',409);
    invariant(payload.turnCount<5,'NEEDS_FOLLOWUP_LIMIT',409);return {fresh,row,payload};
  }
  private saveNeedsAnswer(loaded:ReturnType<ProductService['editableNeedsDraft']>,payload:NeedsDraft,statement:string){
    return this.database.transaction(()=>{
      this.unchanged(loaded.fresh,loaded.row.goal_revision);const current=this.editableNeedsDraft(loaded.fresh,loaded.row.id);
      invariant(current.row.parsed_json===loaded.row.parsed_json&&current.row.statement===loaded.row.statement,'NEEDS_DRAFT_CHANGED',409);
      this.database.run('UPDATE constraint_drafts SET statement=?,parsed_json=? WHERE id=? AND group_id=? AND user_id=?',statement,JSON.stringify(payload),loaded.row.id,loaded.fresh.group_id,loaded.fresh.persona);
      return {draftId:loaded.row.id,statement,parsed:payload.parsed,questions:payload.questions,turnCount:payload.turnCount,source:loaded.row.source,revision:loaded.row.goal_revision};
    });
  }
  completeNeedsBudget(session:Session,draftId:unknown,budget:unknown){
    invariant(budget!==null&&typeof budget==='object'&&!Array.isArray(budget),'INVALID_NEEDS_ANSWER');
    const fields=budget as Record<string,unknown>;invariant(Object.keys(fields).length===2&&Object.hasOwn(fields,'hardMax')&&Object.hasOwn(fields,'preferredMax'),'INVALID_NEEDS_ANSWER');
    const loaded=this.editableNeedsDraft(session,draftId),payload=setDraftBudget(loaded.payload,fields.hardMax,fields.preferredMax);
    const statement=loaded.row.statement+`\nBudget answer: hard maximum $${payload.parsed.hardMax!.toFixed(2)}${payload.parsed.preferredMax===null?'':`; preferred $${payload.parsed.preferredMax.toFixed(2)}`}.`;
    invariant(statement.length<=2000,'NEEDS_CONTEXT_FULL',409);return this.saveNeedsAnswer(loaded,payload,statement);
  }
  async answerNeedsQuestion(session:Session,draftId:unknown,questionId:unknown,answer:unknown){
    invariant(typeof questionId==='string'&&typeof answer==='string'&&answer.trim().length>0&&answer.length<=600,'INVALID_NEEDS_ANSWER');
    const loaded=this.editableNeedsDraft(session,draftId),question=loaded.payload.questions.find(q=>q.id===questionId);
    const reply=answer.trim();
    const quickChoice=!!loaded.payload.quoteScope&&quickNeedsKeys.includes(question?.key??'')&&['Yes','No'].includes(reply);
    const roomConflict=question?.kind==='CONFLICT'&&question.key!==null&&ITEM_ROOM_KEYS.includes(question.key);
    invariant(question&&(question.kind==='SUPPORTED'&&question.key!=='hardMax'||roomConflict&&quickChoice),'NEEDS_EDIT_REQUIRED',409);
    const statement=loaded.row.statement+`\nAnswer to ${question.text}: ${answer.trim()}`;invariant(statement.length<=2000,'NEEDS_CONTEXT_FULL',409);
    let patch;
    if(quickChoice){
      patch={disposition:'ANSWER',value:reply==='Yes',evidence:reply};
    }else{
      invariant(this.ai.answerQuestion,'NEEDS_EDIT_REQUIRED',409);
      const result=await this.ai.answerQuestion({key:question.key,text:question.text},reply);
      invariant(result.source===loaded.row.source,'AI_SOURCE_CHANGED',409);
      patch=result.patch;
    }
    const payload=applyQuestionAnswer(loaded.payload,questionId,reply,patch);
    return this.saveNeedsAnswer(loaded,payload,statement);
  }
  confirm(session: Session, draftId: unknown, input: unknown) {
    const fresh=this.participant(session);invariant(typeof draftId==='string','INVALID_DRAFT');
    return this.database.transaction(()=>{
      this.needsMutable(fresh);
      const draft=this.database.get<{statement:string;parsed_json:string;source:string;goal_revision:number;created_at:string}>('SELECT * FROM constraint_drafts WHERE id=? AND group_id=? AND user_id=?',draftId,fresh.group_id,fresh.persona);
      invariant(draft,'DRAFT_NOT_FOUND',404);invariant(Date.now()-Date.parse(draft.created_at)<600000,'DRAFT_EXPIRED',409);
      const payload=decodeNeedsDraft(draft.parsed_json),original=payload.parsed;
      const quote=this.itemizedQuotes.needsSource(fresh);
      invariant(payload.quoteScope===quote?.scope,'NEEDS_QUOTE_CHANGED',409);
      invariant(!original.clarifications.length,'CLARIFY_BEFORE_CONFIRMING',409);
      const parsed=validateParsed(input);invariant(parsed.hardMax!==null && parsed.clarifications.length===0,'HARD_MAX_REQUIRED');
      if(quote)invariant(parsed.requirements.length===original.requirements.length&&parsed.requirements.every(r=>original.requirements.some(o=>r.key===o.key&&r.value===o.value)),'EDIT_BOUNDARIES_TO_CHANGE',409);
      else invariant(!parsed.requirements.some(r=>ITEM_ROOM_KEYS.includes(r.key)),'UNSUPPORTED_OR_DUPLICATE_CONSTRAINT');
      const goal=this.database.goal(fresh.group_id);invariant(goal.revision===draft.goal_revision,'PLAN_CHANGED_TRY_AGAIN',409);
      const revision=goal.revision+1;
      this.commitments?.markStale(goal.id,fresh.persona);
      this.database.run('UPDATE constraints SET statement=?,parsed_json=?,confirmed=1,version=version+1,source=?,updated_at=? WHERE group_id=? AND user_id=?',draft.statement,JSON.stringify(parsed),draft.source,new Date().toISOString(),fresh.group_id,fresh.persona);
      this.database.run("UPDATE proposals SET state='PROPOSAL_STALE' WHERE goal_id=? AND state!='CONFIRMED' AND NOT EXISTS(SELECT 1 FROM capture_sagas s WHERE s.proposal_id=proposals.id AND s.frozen_at IS NOT NULL)",goal.id);
      this.database.run("UPDATE purchase_goals SET revision=?,state='COLLECTING_CONSTRAINTS' WHERE id=?",revision,goal.id);
      this.database.run('DELETE FROM constraint_drafts WHERE id=?',draftId);this.database.audit(fresh.persona,'CONSTRAINT_CONFIRMED',goal.id,revision);
      if(quote)projectItemizedDemand(this.database,fresh.group_id);
      return this.ownConstraint(fresh);
    });
  }
  async solve(session: Session) { invariant(this.database.constraintRows(this.current(session).group_id!).length===4,'INVITE_FOUR_PARTICIPANTS_FIRST',409);
    const fresh=this.participant(session);const db=this.database;const goal=db.goal(fresh.group_id);invariant(!db.get('SELECT id FROM item_quote_sources WHERE group_id=? LIMIT 1',fresh.group_id),'ITEMIZED_QUOTE_REVIEW_ONLY',409);
    const existing=db.latestProposal(goal.id);if(existing?.revision===goal.revision && existing.state!=='PROPOSAL_STALE') return this.group(fresh);
    const catalog=this.catalogPackages(fresh.group_id);const catalogSnapshot=JSON.stringify(catalog);const merchant=db.get<{merchant_id:string}>('SELECT merchant_id FROM groups WHERE id=?',fresh.group_id)!.merchant_id;
    invariant(catalog.every(p=>p.merchantId===merchant),'MERCHANT_IDENTITY_MISMATCH',409);
    const members=db.constraintRows(fresh.group_id).map(row=>normalize(validateParsed(JSON.parse(row.parsed_json)),row.user_id,row.name,!!row.confirmed));
    const result=solve(catalog,members);const facts=publicFacts(result,catalog);const explained=await this.ai.explain(facts);
    invariant(explained.source==='OPENAI'||explained.source==='OFFLINE_DEMO','INVALID_AI_SOURCE',502);const explanation=renderExplanation(explained.selection,facts);this.unchanged(fresh,goal.revision);
    db.transaction(()=>{
      invariant(db.goal(fresh.group_id).revision===goal.revision,'PLAN_CHANGED_TRY_AGAIN',409);
      invariant(JSON.stringify(this.catalogPackages(fresh.group_id))===catalogSnapshot && db.get<{merchant_id:string}>('SELECT merchant_id FROM groups WHERE id=?',fresh.group_id)!.merchant_id===merchant,'CATALOG_CHANGED_TRY_AGAIN',409);
      if(db.latestProposal(goal.id)?.revision===goal.revision) return;
      const proposalId=randomUUID();const state=result.feasible?'PROPOSED':'REPLAN_REQUIRED';
      db.run('INSERT INTO proposals(id,goal_id,revision,package_id,state,result_json,explanation,explanation_source,created_at) VALUES(?,?,?,?,?,?,?,?,?)',proposalId,goal.id,goal.revision,result.selected?.packageId ?? null,state,JSON.stringify(result),explanation,explained.source,new Date().toISOString());
      for(const allocation of result.selected?.allocations ?? []) db.run('INSERT INTO proposal_allocations VALUES(?,?,?,?,?)',randomUUID(),proposalId,allocation.userId,allocation.shareCents,JSON.stringify(allocation.components));
      if(result.feasible && this.commitments)this.commitments.ensure(db.latestProposal(goal.id)!,fresh.persona);
      db.run('UPDATE purchase_goals SET state=? WHERE id=?',state,goal.id);db.audit(fresh.persona,'PROPOSAL_EVALUATED',proposalId,goal.revision);
    });
    return this.group(fresh);
  }
}


