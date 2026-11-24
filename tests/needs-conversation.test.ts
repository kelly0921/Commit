import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {AddressInfo} from 'node:net';
import {ProductDatabase} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {OfflineDemoProvider,OpenAiProvider,type AiProvider} from '../src/product/ai.js';
import {createProductServer} from '../src/product/server.js';
import {createNeedsDraft,decodeNeedsDraft,setDraftBudget,applyQuestionAnswer,type QuestionSpec} from '../src/product/needs-conversation.js';
import type {ParsedConstraint} from '../src/product/domain.js';
// @ts-expect-error Browser module.
import {createAppViews} from '../product-public/app-views.js';

const parsed:ParsedConstraint={hardMax:450,preferredMax:400,requirements:[{key:'ownBed',value:true,visibility:'PRIVATE'}],preferences:[{key:'canDrive',value:true,weight:2,visibility:'PRIVATE'}],confidence:.8,clarifications:['Do you need rentals?']};
const specs:QuestionSpec[]=[{kind:'SUPPORTED',key:'rentalsRequired',text:'Do you need rentals?'}];
const answer={disposition:'ANSWER',value:false,evidence:'No, I own my equipment.'};
function setup(ai:AiProvider=new OfflineDemoProvider(),path=':memory:'){
 const db=new ProductDatabase(path),service=new ProductService(db,ai,'offline-demo'),session=db.createSession();service.create(session,'Needs conversation','Find one shared purchase for four friends.',true);return {db,service,session,ai};
}
function snapshot(db:ProductDatabase){return Object.fromEntries(db.all<{name:string}>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map(t=>[t.name,db.all(`SELECT * FROM ${t.name} ORDER BY rowid`)]));}

test('a targeted answer retains all other private hard boundaries and preferences verbatim',()=>{
 const draft=createNeedsDraft(parsed,specs),before=structuredClone(draft),next=applyQuestionAnswer(draft,'q1',answer.evidence,answer);
 assert.deepEqual(draft,before);assert.equal(next.parsed.hardMax,450);assert.equal(next.parsed.preferredMax,400);
 assert.deepEqual(next.parsed.preferences,draft.parsed.preferences);assert.deepEqual(next.parsed.requirements[0],draft.parsed.requirements[0]);
 assert.deepEqual(next.parsed.requirements[1],{key:'rentalsRequired',value:false,visibility:'PRIVATE'});assert.deepEqual(next.parsed.clarifications,[]);assert.equal(next.turnCount,1);
});

test('a typed budget completes only a missing ceiling without reinterpreting must-haves',()=>{
 const draft=createNeedsDraft({...parsed,hardMax:null,clarifications:[]},[]),next=setDraftBudget(draft,500,400);
 assert.equal(next.parsed.hardMax,500);assert.deepEqual(next.parsed.requirements,draft.parsed.requirements);assert.deepEqual(next.parsed.preferences,draft.parsed.preferences);assert.equal(next.questions.length,0);
 assert.throws(()=>setDraftBudget(createNeedsDraft({...parsed,clarifications:[]},[]),900,400),/EDIT_BOUNDARIES/);
 for(const max of [-1,500.001,Infinity,'500'])assert.throws(()=>setDraftBudget(draft,max,400));
 assert.throws(()=>setDraftBudget(draft,350,400),/PREFERENCE_EXCEEDS/);
});

test('unsupported and conflicting conditions are sticky and cannot be answered away',()=>{
 const q:QuestionSpec[]=[...specs,{kind:'UNSUPPORTED',key:null,text:'A private bathroom is unsupported.'},{kind:'CONFLICT',key:null,text:'Resolve the incompatible dates.'}];
 const draft=createNeedsDraft({...parsed,clarifications:q.map(r=>r.text)},q),next=applyQuestionAnswer(draft,'q1',answer.evidence,answer);
 assert.deepEqual(next.parsed.clarifications,q.slice(1).map(r=>r.text));
 assert.throws(()=>applyQuestionAnswer(draft,'q2','Yes',{disposition:'ANSWER',value:true,evidence:'Yes'}),/NEEDS_EDIT_REQUIRED/);
 const missing=createNeedsDraft({...parsed,hardMax:null,clarifications:['Private bathroom required.']},[{kind:'UNSUPPORTED',key:null,text:'Private bathroom required.'}]);
 assert.deepEqual(setDraftBudget(missing,450,400).parsed.clarifications,['Private bathroom required.']);
});

test('a typed budget conflict is resolved in one entry and preserves unrelated blockers and requirements',()=>{
 const questions:QuestionSpec[]=[{kind:'SUPPORTED',key:'hardMax',text:'Enter your limit.'},
  {kind:'CONFLICT',key:'hardMax',text:'Your limits conflict.'},{kind:'UNSUPPORTED',key:null,text:'A rental car is unavailable.'}];
 const draft=createNeedsDraft({...parsed,clarifications:questions.map(q=>q.text)},questions);
 assert.equal(draft.parsed.hardMax,null);
 assert.deepEqual(draft.questions.map(q=>q.kind),['CONFLICT','UNSUPPORTED']);
 const resolved=setDraftBudget(draft,470,400);
 assert.equal(resolved.parsed.hardMax,470);
 assert.equal(resolved.parsed.preferredMax,400);
 assert.deepEqual(resolved.parsed.requirements,parsed.requirements);
 assert.deepEqual(resolved.parsed.clarifications,['A rental car is unavailable.']);
});

test('a typed room conflict withholds the disputed rule until an explicit quote-scoped choice',()=>{
 const question:QuestionSpec={kind:'CONFLICT',key:'privateRoom',text:'Choose your room requirement.'};
 const input:ParsedConstraint={...parsed,requirements:[...parsed.requirements,{key:'privateRoom',value:true,visibility:'PRIVATE'}],clarifications:[question.text]};
 const draft=createNeedsDraft(input,[question],'a'.repeat(64));
 assert.deepEqual(draft.parsed.requirements,parsed.requirements);
 assert.deepEqual(decodeNeedsDraft(JSON.stringify(draft)),draft);
 assert.throws(()=>applyQuestionAnswer(draft,'q1','Maybe',{disposition:'ANSWER',value:true,evidence:'Maybe'}),/NEEDS_EDIT_REQUIRED/);
 const next=applyQuestionAnswer(draft,'q1','No',{disposition:'ANSWER',value:false,evidence:'No'});
 assert.deepEqual(next.parsed.requirements,[...parsed.requirements,{key:'privateRoom',value:false,visibility:'PRIVATE'}]);
 assert.deepEqual(next.questions,[]);
 assert.equal(next.parsed.hardMax,450);
 assert.throws(()=>applyQuestionAnswer(createNeedsDraft(input,[question]),'q1','Yes',{disposition:'ANSWER',value:true,evidence:'Yes'}),/NEEDS_EDIT_REQUIRED/);
});

test('patches cannot alter other fields, invent evidence or apply invalid field types',()=>{
 const draft=createNeedsDraft(parsed,specs);
 for(const patch of [{...answer,hardMax:999},{...answer,authorized:true},{...answer,evidence:'not in the answer'},{...answer,value:4}])assert.throws(()=>applyQuestionAnswer(draft,'q1',answer.evidence,patch));
 for(const disposition of ['UNRESOLVED','NEEDS_EDIT'])assert.throws(()=>applyQuestionAnswer(draft,'q1','Maybe',{disposition,value:null,evidence:''}));
 assert.equal(draft.parsed.hardMax,450);assert.equal(draft.questions.length,1);
});

test('an already-established hard field becomes an explicit edit conflict, never a silent overwrite',()=>{
 const draft=createNeedsDraft({...parsed,requirements:[...parsed.requirements,{key:'rentalsRequired',value:true,visibility:'PRIVATE'}]},specs);
 assert.equal(draft.questions[0]!.kind,'CONFLICT');assert.throws(()=>applyQuestionAnswer(draft,'q1',answer.evidence,answer),/NEEDS_EDIT_REQUIRED/);
});

test('legacy private draft JSON remains readable and untyped clarifications fail closed',()=>{
 const legacy=decodeNeedsDraft(JSON.stringify(parsed));assert.equal(legacy.parsed.hardMax,450);assert.equal(legacy.questions[0]!.kind,'UNSUPPORTED');
 assert.throws(()=>applyQuestionAnswer(legacy,'q1',answer.evidence,answer),/NEEDS_EDIT_REQUIRED/);
 const encoded=createNeedsDraft(parsed,specs);assert.deepEqual(decodeNeedsDraft(JSON.stringify(encoded)),encoded);
 for(const raw of ['null','[]','{"draftFormat":"unknown"}'])assert.throws(()=>decodeNeedsDraft(raw));
});

test('question metadata rejects unsupported field keys, duplicate targets and mismatched text',()=>{
 for(const q of [[{kind:'SUPPORTED',key:'privateBathroom',text:'Bathroom?'}],[...specs,...specs],[{kind:'UNSUPPORTED',key:'ownBed',text:'Room?'}]])assert.throws(()=>createNeedsDraft(parsed,q as any));
 assert.throws(()=>createNeedsDraft(parsed,[{...specs[0]!,text:'A different question'}]));
});

test('follow-up count is bounded without resetting the private draft lifetime',()=>{
 const draft=createNeedsDraft(parsed,specs);draft.turnCount=5;assert.throws(()=>applyQuestionAnswer(draft,'q1',answer.evidence,answer),/NEEDS_FOLLOWUP_LIMIT/);
});

test('budget completion calls no model, saves no boundaries and creates no commercial/financial state',async()=>{
 const f=setup();try{
  const own=f.service.ownConstraint(f.session),draft=await f.service.interpret(f.session,'I need rentals.'),created=f.db.get<{created_at:string}>('SELECT created_at FROM constraint_drafts WHERE id=?',draft.draftId)!.created_at;
  f.ai.interpret=async()=>{throw Error('Must not reinterpret budget');};f.ai.answerQuestion=async()=>{throw Error('Must not call answer model');};
  const next=f.service.completeNeedsBudget(f.session,draft.draftId,{hardMax:450,preferredMax:400});
  assert.equal(next.parsed.hardMax,450);assert.equal(next.parsed.requirements[0]!.key,'rentalsRequired');assert.deepEqual(next.parsed.clarifications,[]);
  assert.deepEqual(f.service.ownConstraint(f.session),own);assert.equal(f.db.get<{created_at:string}>('SELECT created_at FROM constraint_drafts WHERE id=?',draft.draftId)!.created_at,created);
  assert.equal(f.db.all('SELECT * FROM proposals').length,0);assert.equal(f.db.all('SELECT * FROM commitments').length,0);assert.equal(f.db.all('SELECT * FROM consumer_mandates').length,0);
 }finally{f.db.close();}
});

test('a short answer resolves a pending rental question without changing an existing maximum',async()=>{
 const f=setup();try{
  const own=f.service.ownConstraint(f.session),draft=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.');
  const q=draft.questions.find(q=>q.key==='rentalsRequired')!;assert.ok(q);assert.ok(!draft.parsed.requirements.some(r=>r.key==='rentalsRequired'));
  const next=await f.service.answerNeedsQuestion(f.session,draft.draftId,q.id,'No, I own my equipment.');
  assert.equal(next.parsed.hardMax,450);assert.deepEqual(next.parsed.requirements,[{key:'rentalsRequired',value:false,visibility:'PRIVATE'}]);assert.equal(next.questions.length,0);
  assert.deepEqual(f.service.ownConstraint(f.session),own);assert.deepEqual(f.service.resumableConstraintDraft(f.session)!.parsed,next.parsed);
  assert.equal(f.service.confirm(f.session,draft.draftId,next.parsed).confirmed,true);
 }finally{f.db.close();}
});

test('unclear, extra-condition and provider-failure answers leave the original draft untouched',async()=>{
 const f=setup();try{
  const draft=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.'),q=draft.questions.find(q=>q.key==='rentalsRequired')!,before=snapshot(f.db);
  await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,draft.draftId,q.id,'Maybe'),/NEEDS_ANSWER_UNCLEAR/);
  await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,draft.draftId,q.id,'Yes, and a helicopter is mandatory.'),/NEEDS_EDIT_REQUIRED/);
  f.ai.answerQuestion=async()=>{throw Error('AI_PROVIDER_UNAVAILABLE');};await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,draft.draftId,q.id,'No'),/AI_PROVIDER/);
  assert.deepEqual(snapshot(f.db),before);
 }finally{f.db.close();}
});

test('unsupported conditions still block confirmation after a budget or another supported answer',async()=>{
 const ai:AiProvider={async interpret(){const q:QuestionSpec[]=[...specs,{kind:'UNSUPPORTED',key:null,text:'Private bathroom required.'}];return {parsed:{...parsed,clarifications:q.map(r=>r.text)},questions:q,source:'OPENAI'};},async answerQuestion(){return {patch:answer as any,source:'OPENAI'};},async explain(){throw Error('No solver');}};
 const f=setup(ai);try{const d=await f.service.interpret(f.session,'My max is $450. My bathroom requirement remains.');const n=await f.service.answerNeedsQuestion(f.session,d.draftId,d.questions[0]!.id,answer.evidence);assert.deepEqual(n.parsed.clarifications,['Private bathroom required.']);assert.throws(()=>f.service.confirm(f.session,d.draftId,{...n.parsed,clarifications:[]}),/CLARIFY_BEFORE_CONFIRMING/);}finally{f.db.close();}
});

test('ownership, expiry, revision and latest-draft checks run before any answer model call',async()=>{
 const f=setup();let calls=0;try{
  const d=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.');f.ai.answerQuestion=async()=>{calls++;return {patch:answer as any,source:'OFFLINE_DEMO'};};
  const other=f.db.createSession();f.db.run('UPDATE demo_sessions SET group_id=?,persona=? WHERE id=?',f.db.session(f.session.id)!.group_id,'lawrence',other.id);
  await assert.rejects(()=>f.service.answerNeedsQuestion(other,d.draftId,'q1',answer.evidence),/DRAFT_NOT_FOUND/);
  await f.service.interpret(f.session,'My hard maximum is $500. I might need rentals.');await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/NEEDS_DRAFT_CHANGED/);
  f.db.run('UPDATE constraint_drafts SET created_at=?',new Date(Date.now()-600001).toISOString());await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/DRAFT_EXPIRED/);
  f.db.run('UPDATE constraint_drafts SET created_at=?',new Date().toISOString());f.db.run('UPDATE purchase_goals SET revision=revision+1');await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/PLAN_CHANGED/);
  f.service.switchPersona(f.session,'merchant');await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/PARTICIPANT_ONLY/);assert.equal(calls,0);
 }finally{f.db.close();}
});

test('changed persona/group state while a model answer runs cannot write the result',async()=>{
 const f=setup();try{
  const d=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.');
  f.ai.answerQuestion=async()=>{f.service.switchPersona(f.session,'lawrence');return {patch:answer as any,source:'OFFLINE_DEMO'};};
  await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/PERSONA_CHANGED/);
  f.service.switchPersona(f.session,'kelly');assert.equal(f.service.resumableConstraintDraft(f.session)!.turnCount,0);
 }finally{f.db.close();}
});

test('a concurrently revised draft rejects an older answer instead of overwriting it',async()=>{
 const f=setup();try{
  const d=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.');
  f.ai.answerQuestion=async()=>{f.db.run('UPDATE constraint_drafts SET statement=? WHERE id=?','Newer private statement.',d.draftId);return {patch:answer as any,source:'OFFLINE_DEMO'};};
  await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/NEEDS_DRAFT_CHANGED/);assert.equal(f.service.resumableConstraintDraft(f.session)!.turnCount,0);
 }finally{f.db.close();}
});

test('source changes and repeated resolved questions cannot silently re-run or confirm anything',async()=>{
 const f=setup();try{
  const d=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.');
  f.ai.answerQuestion=async()=>({patch:answer as any,source:'OPENAI'});await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/AI_SOURCE_CHANGED/);
  f.ai.answerQuestion=async()=>({patch:answer as any,source:'OFFLINE_DEMO'});await f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence);
  f.ai.answerQuestion=async()=>{throw Error('Must not re-run');};await assert.rejects(()=>f.service.answerNeedsQuestion(f.session,d.draftId,'q1',answer.evidence),/NEEDS_EDIT_REQUIRED/);
 }finally{f.db.close();}
});

test('single-question provider input excludes all prior private statements, ceilings and peers',async()=>{
 let sent:any;const provider=new OpenAiProvider('test-key','configured-model',async(_url,init)=>{sent=JSON.parse(init!.body as string);return new Response(JSON.stringify({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(answer)}]}]}));});
 await provider.answerQuestion({key:'rentalsRequired',text:'Do you need rentals?'},answer.evidence);
 assert.deepEqual(JSON.parse(sent.input),{question:{key:'rentalsRequired',text:'Do you need rentals?'},answer:answer.evidence});assert.equal(sent.store,false);assert.equal(sent.tools,undefined);assert.equal(sent.previous_response_id,undefined);assert.equal(sent.text.format.strict,true);
});

test('typed conversation metadata and answers survive database reopening without reinterpretation',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'commit-needs-chat-')),path=join(dir,'test.sqlite');let f:ReturnType<typeof setup>|undefined;
 try{
  f=setup(new OfflineDemoProvider(),path);const s=f.session.id,d=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.');f.db.close();f=undefined;
  const db=new ProductDatabase(path);try{const service=new ProductService(db,new OfflineDemoProvider(),'offline-demo'),session=db.session(s)!;assert.equal(service.resumableConstraintDraft(session)!.questions[0]!.key,'rentalsRequired');await service.answerNeedsQuestion(session,d.draftId,'q1',answer.evidence);assert.equal(service.resumableConstraintDraft(session)!.parsed.hardMax,450);}finally{db.close();}
 }finally{f?.db.close();rmSync(dir,{recursive:true,force:true});}
});

test('HTTP answer mode requires the existing participant cookie, Origin and CSRF',async()=>{
 const f=setup(),server=createProductServer(f.service);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+(server.address() as AddressInfo).port;
 try{const d=await f.service.interpret(f.session,'My hard maximum is $450. I might need rentals.'),body=JSON.stringify({draftId:d.draftId,questionId:'q1',answer:answer.evidence});
  const post=(headers:Record<string,string>)=>fetch(origin+'/api/constraints/interpret',{method:'POST',headers:{'content-type':'application/json',...headers},body});
  assert.equal((await post({origin})).status,401);assert.equal((await post({cookie:'commit_demo='+f.session.id,origin})).status,403);
  assert.equal((await post({cookie:'commit_demo='+f.session.id,origin:'https://foreign.example','x-csrf-token':f.session.csrf_token})).status,403);
  const result=await post({cookie:'commit_demo='+f.session.id,origin,'x-csrf-token':f.session.csrf_token});assert.equal(result.status,200);assert.equal(result.headers.get('cache-control'),'no-store');assert.equal((await result.json() as any).parsed.hardMax,450);
 }finally{await new Promise<void>(r=>server.close(()=>r()));f.db.close();}
});

test('supported review questions use an inline answer while unsupported needs keep the explicit edit path',()=>{
 const p=createNeedsDraft(parsed,specs),session={persona:'kelly',personas:[],aiMode:'openai'},own={statement:'Original private words',parsed};
 const supported=createAppViews({session,draft:{...p,draftId:'d'},needsAnswer:'<untrusted>',path:'/constraints'}).constraintsPage(own);
 assert.match(supported,/name="needsAnswer"/);assert.match(supported,/data-action="needs-answer" data-question-id="q1"/);assert.match(supported,/&lt;untrusted&gt;/);assert.match(supported,/type="submit" disabled/);
 const u=createNeedsDraft(parsed);const unsupported=createAppViews({session,draft:{...u,draftId:'d'},path:'/constraints'}).constraintsPage(own);assert.doesNotMatch(unsupported,/data-action="needs-answer"/);assert.match(unsupported,/Edit my needs/);
});

test('semantic evaluation inputs are versioned, synthetic and contain independent interpretation/answer cases',()=>{
 const data=JSON.parse(readFileSync(new URL('../evals/needs-cases.json',import.meta.url),'utf8'));
 assert.equal(data.version,'needs-semantics-v1');assert.equal(data.interpretations.length,20);assert.equal(data.answers.length,9);
 assert.equal(new Set([...data.interpretations,...data.answers].map((r:any)=>r.id)).size,29);
 assert.ok(data.answers.some((r:any)=>r.expect.disposition==='NEEDS_EDIT'));assert.ok(data.interpretations.some((r:any)=>r.expect.hardMax===null));
});
