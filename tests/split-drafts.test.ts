import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {AddressInfo} from 'node:net';
import {ProductDatabase,PRODUCT_SCHEMA_VERSION} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {OfflineDemoProvider} from '../src/product/ai.js';
import {CommitmentService} from '../src/product/commitments.js';
import {CaptureSagaService} from '../src/product/capture-saga.js';
import {OfferGateway} from './offer-gateway.js';
import {createProductServer} from '../src/product/server.js';
import {AuthorityService} from '../src/product/authority.js';
// @ts-expect-error Browser module.
import {splitDraftSheet} from '../product-public/app-views.js';

async function fixture(path=':memory:',payments=false){
 const db=new ProductDatabase(path),gateway=new OfferGateway(),commitments=payments?new CommitmentService(db,gateway,'http://127.0.0.1:3002','MERCHANT'):undefined,sagas=commitments?new CaptureSagaService(db,commitments,gateway):undefined,service=new ProductService(db,new OfflineDemoProvider(),'offline-demo',commitments,sagas),session=db.createSession();
 service.create(session,'February split group','Review one fictional package for four friends.',true);service.offers.seed(session);await service.solve(session);return {db,service,session,gateway,commitments};
}
function request(f:Awaited<ReturnType<typeof fixture>>,kind='EXACT'){
 const w=f.service.splitDrafts.view(f.session),s=w.source!;return {proposalId:s.proposalId,sourceHash:s.sourceHash,split:kind==='EQUAL'?{kind:'EQUAL',participantIds:s.members.map(m=>m.id)}:kind==='WEIGHTED'?{kind:'WEIGHTED',unitsLabel:'Agreed share units',weights:s.members.map(m=>({participantId:m.id,units:['kelly','lawrence'].includes(m.id)?2:1}))}:{kind:'EXACT',shares:s.originalShares}};
}
function save(f:Awaited<ReturnType<typeof fixture>>,input=request(f)){
 const p=f.service.splitDrafts.preview(f.session,input);return f.service.splitDrafts.save(f.session,{...input,baseDraftId:p.baseDraftId,fingerprint:p.shared.fingerprint,confirmSharedDraft:true});
}
function review(f:Awaited<ReturnType<typeof fixture>>){const d=f.service.splitDrafts.view(f.session).draft!;return f.service.splitDrafts.review(f.session,{draftId:d.id,fingerprint:d.shared.fingerprint,confirmDraftReview:true});}
function legacy(db:ProductDatabase){return Object.fromEntries(db.all<{name:string}>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'split_draft_%' ORDER BY name").map(t=>[t.name,db.all(`SELECT * FROM ${t.name} ORDER BY rowid`)]));}

test('workspace source is the exact current public plan, never a caller-provided quote',async()=>{
 const f=await fixture();try{const w=f.service.splitDrafts.view(f.session);assert.equal(w.source!.totalCents,151500);assert.equal(w.source!.terms.startDate,'2027-02-12');assert.deepEqual(w.source!.originalShares.map(s=>s.amountCents),[39000,39500,39500,33500]);assert.equal(w.paymentEligible,false);assert.equal(w.changesPaymentTerms,false);assert.equal(w.benefitAssignmentsVerified,false);assert.doesNotMatch(JSON.stringify(w.source),/hardMax|preferredMax|merchantBoundaries|costCents|rentalsRequired|statement/);
 const r=request(f);for(const extra of [{totalCents:1},{userId:'sarah'},{groupId:'foreign'},{quotedTotalCents:1}])assert.throws(()=>f.service.splitDrafts.preview(f.session,{...r,...extra}),/INVALID_SPLIT_REQUEST/);
 }finally{f.db.close();}
});

test('equal, units and exact draft previews conserve cents and expose only the actor budget',async()=>{
 const f=await fixture();try{for(const kind of ['EQUAL','WEIGHTED','EXACT']){const before=legacy(f.db),p=f.service.splitDrafts.preview(f.session,request(f,kind));assert.equal(p.shared.shares.reduce((sum,s)=>sum+s.amountCents,0),151500);assert.equal(p.own.share.participantId,'kelly');assert.equal(p.own.spendBoundary.hardMaxCents,45000);assert.deepEqual(legacy(f.db),before);assert.equal(p.paymentEligible,false);}
 }finally{f.db.close();}
});

test('public labels and complete membership are constrained; unsupported/private split fields fail closed',async()=>{
 const f=await fixture();try{const r=request(f);for(const split of [{kind:'EQUAL',participantIds:['kelly']},{kind:'WEIGHTED',unitsLabel:'Alex cannot afford it',weights:['kelly','lawrence','sarah','alex'].map(participantId=>({participantId,units:1}))},{kind:'EXACT',shares:[{participantId:'foreign',amountCents:151500}]},{kind:'EQUAL',participantIds:['kelly','lawrence','sarah','alex'],budget:500}])assert.throws(()=>f.service.splitDrafts.preview(f.session,{...r,split}));
 }finally{f.db.close();}
});

test('explicit shared drafts persist without changing any legacy financial/commercial/authority table',async()=>{
 const f=await fixture(':memory:',true);try{const before=legacy(f.db),w=save(f);assert.ok(w.draft);assert.equal(w.draft.version,1);assert.equal(w.draft.reviewedCount,0);assert.equal(w.draft.ownReviewed,false);assert.deepEqual(legacy(f.db),before);assert.deepEqual(f.gateway.calls,[]);assert.equal(f.service.group(f.session).ready,false);assert.equal(f.service.group(f.session).proposal!.totalCents,151500);
 }finally{f.db.close();}
});

test('saving a shared draft requires organizer, explicit confirmation and exact preview binding',async()=>{
 const f=await fixture();try{const r=request(f),p=f.service.splitDrafts.preview(f.session,r),body={...r,baseDraftId:null,fingerprint:p.shared.fingerprint,confirmSharedDraft:true};
 assert.throws(()=>f.service.splitDrafts.save(f.session,{...body,confirmSharedDraft:false}),/EXPLICIT_SHARE/);assert.throws(()=>f.service.splitDrafts.save(f.session,{...body,fingerprint:'forged'}),/PREVIEW_CHANGED/);
 f.service.switchPersona(f.session,'alex');assert.throws(()=>f.service.splitDrafts.save(f.session,body),/ORGANIZER_ONLY/);assert.equal(f.db.all('SELECT * FROM split_draft_versions').length,0);
 }finally{f.db.close();}
});

test('private spend ceilings never change calculated prices or appear in shared projections',async()=>{
 const f=await fixture();try{const r=request(f,'WEIGHTED'),p=f.service.splitDrafts.preview(f.session,r);assert.equal(p.own.share.amountCents,50500);assert.equal(p.own.spendBoundary.status,'OVER_LIMIT');save(f,r);
 assert.throws(()=>review(f),/PRIVATE_BOUNDARY_BLOCKED/);f.service.switchPersona(f.session,'alex');const w=f.service.splitDrafts.view(f.session);assert.equal(w.draft!.own!.spendBoundary.hardMaxCents,35000);assert.equal(w.draft!.own!.share.amountCents,25250);assert.doesNotMatch(JSON.stringify(w.draft!.shared),/45000|hardMax|private|statement/);assert.equal(w.draft!.reviews.some(r=>(r as any).reason),false);
 }finally{f.db.close();}
});

test('each actor reviews only their exact version; four draft reviews never create readiness or authority',async()=>{
 const f=await fixture(':memory:',true);try{save(f);const before=legacy(f.db);for(const persona of ['kelly','lawrence','sarah','alex']){f.service.switchPersona(f.session,persona);const state=review(f);assert.equal(state.draft!.ownReviewed,true);const again=review(f);assert.equal(again.draft!.id,state.draft!.id);}
 const state=f.service.splitDrafts.view(f.session);assert.equal(state.draft!.reviewedCount,4);assert.equal(state.paymentEligible,false);const after=legacy(f.db);delete before.demo_sessions;delete after.demo_sessions;assert.deepEqual(after,before);assert.equal(f.db.all('SELECT * FROM split_draft_reviews').length,4);assert.equal(f.service.group(f.session).committedCount,0);assert.deepEqual(f.gateway.calls,[]);
 }finally{f.db.close();}
});

test('a changed split makes a new immutable version and never reuses any old review',async()=>{
 const f=await fixture();try{const a=save(f);review(f);const r=request(f);r.split={kind:'EXACT',shares:[{participantId:'kelly',amountCents:40000},{participantId:'lawrence',amountCents:39000},{participantId:'sarah',amountCents:39000},{participantId:'alex',amountCents:33500}]};
 const b=save(f,r);assert.equal(b.draft!.version,2);assert.notEqual(b.draft!.shared.fingerprint,a.draft!.shared.fingerprint);assert.equal(b.draft!.reviewedCount,0);assert.equal(f.db.all('SELECT * FROM split_draft_reviews').length,1);
 assert.throws(()=>f.service.splitDrafts.review(f.session,{draftId:a.draft!.id,fingerprint:a.draft!.shared.fingerprint,confirmDraftReview:true}),/DRAFT_CHANGED/);
 assert.throws(()=>f.db.run("UPDATE split_draft_versions SET fingerprint=? WHERE id=?",'0'.repeat(64),b.draft!.id),/IMMUTABLE/);assert.throws(()=>f.db.run('DELETE FROM split_draft_reviews'),/IMMUTABLE/);
 }finally{f.db.close();}
});

test('duplicate save is idempotent, concurrent different edits reject, and reverting creates a fresh version',async()=>{
 const f=await fixture();try{const r=request(f),p=f.service.splitDrafts.preview(f.session,r),b={...r,baseDraftId:p.baseDraftId,fingerprint:p.shared.fingerprint,confirmSharedDraft:true},a=f.service.splitDrafts.save(f.session,b);assert.equal(f.service.splitDrafts.save(f.session,b).draft!.id,a.draft!.id);review(f);
 const alternate=request(f,'EQUAL'),old=f.service.splitDrafts.preview(f.session,alternate);save(f,request(f,'WEIGHTED'));assert.throws(()=>f.service.splitDrafts.save(f.session,{...alternate,baseDraftId:old.baseDraftId,fingerprint:old.shared.fingerprint,confirmSharedDraft:true}),/DRAFT_CHANGED/);
 const reverted=save(f,r);assert.equal(reverted.draft!.version,3);assert.equal(reverted.draft!.reviewedCount,0);assert.equal(reverted.draft!.shared.fingerprint,a.draft!.shared.fingerprint);assert.notEqual(reverted.draft!.id,a.draft!.id);
 }finally{f.db.close();}
});

test('rule changes that yield identical amounts still require new draft reviews',async()=>{
 const f=await fixture();try{const equal=save(f,request(f,'EQUAL'));review(f);const s=equal.draft!.shared.shares.map(({participantId,amountCents})=>({participantId,amountCents}));const r=request(f);r.split={kind:'EXACT',shares:s};const exact=save(f,r);assert.deepEqual(exact.draft!.shared.shares,equal.draft!.shared.shares);assert.notEqual(exact.draft!.shared.fingerprint,equal.draft!.shared.fingerprint);assert.equal(exact.draft!.reviewedCount,0);
 }finally{f.db.close();}
});

test('review cannot be supplied for another participant or without an explicit gesture field',async()=>{
 const f=await fixture();try{const d=save(f).draft!,b={draftId:d.id,fingerprint:d.shared.fingerprint,confirmDraftReview:true};assert.throws(()=>f.service.splitDrafts.review(f.session,{...b,userId:'alex'}),/INVALID_SPLIT_REQUEST/);assert.throws(()=>f.service.splitDrafts.review(f.session,{...b,confirmDraftReview:false}),/EXPLICIT_REVIEW/);assert.equal(f.db.all('SELECT * FROM split_draft_reviews').length,0);
 }finally{f.db.close();}
});

test('confirmed/missing private maximum is checked again at review, not trusted from the browser',async()=>{
 const f=await fixture();try{save(f);const row=f.db.get<{parsed_json:string}>('SELECT parsed_json FROM constraints WHERE user_id=? AND group_id=?','kelly',f.db.session(f.session.id)!.group_id!)!;
 for(const values of [{hardMax:200,confirmed:1},{hardMax:null,confirmed:1},{hardMax:450,confirmed:0}]){const parsed={...JSON.parse(row.parsed_json),hardMax:values.hardMax,preferredMax:null};f.db.run('UPDATE constraints SET parsed_json=?,confirmed=? WHERE user_id=? AND group_id=?',JSON.stringify(parsed),values.confirmed,'kelly',f.db.session(f.session.id)!.group_id!);assert.throws(()=>review(f),/PRIVATE_BOUNDARY_BLOCKED/);}
 }finally{f.db.close();}
});

test('changed proposal/revision/catalog cannot keep old draft reviews current',async()=>{
 for(const change of ['revision','catalog']){const f=await fixture();try{save(f);review(f);const group=f.db.session(f.session.id)!.group_id!;
 if(change==='revision')f.db.run('UPDATE purchase_goals SET revision=revision+1 WHERE group_id=?',group);
 else{const p=f.db.get<{data_json:string}>("SELECT data_json FROM merchant_packages WHERE id='summit-lodge'")!,json=JSON.parse(p.data_json);json.terms.cancelBy='2026-12-03';f.db.run("UPDATE merchant_packages SET data_json=? WHERE id='summit-lodge'",JSON.stringify(json)); // Group catalog is immutable; change the proposal snapshot to represent a source mismatch.
 const goal=f.db.goal(group),proposal=f.db.latestProposal(goal.id)!,result=JSON.parse(proposal.result_json);result.catalogSnapshot.find((p:any)=>p.id===result.selected.packageId).terms.cancelBy='2027-02-01';f.db.run('UPDATE proposals SET result_json=? WHERE id=?',JSON.stringify(result),proposal.id);}
 const w=f.service.splitDrafts.view(f.session);assert.equal(w.draft!.status,'OUTDATED_DRAFT');assert.equal(w.draft!.reviewedCount,0);assert.equal(w.available,false);assert.throws(()=>review(f),/SOURCE_CHANGED/);
 }finally{f.db.close();}}
});

test('starting a financial task blocks draft editing/review without invoking a provider',async()=>{
 const f=await fixture(':memory:',true);try{save(f);const p=request(f);f.db.run("UPDATE commitments SET create_attempt_at=? WHERE id=?",new Date().toISOString(),f.commitments!.rows(p.proposalId)[0]!.id);const before=legacy(f.db),w=f.service.splitDrafts.view(f.session);assert.equal(w.available,false);assert.equal(w.reason,'PAYMENT_ALREADY_STARTED');assert.throws(()=>f.service.splitDrafts.preview(f.session,p),/PAYMENT_ALREADY_STARTED/);assert.throws(()=>review(f),/PAYMENT_ALREADY_STARTED/);assert.deepEqual(legacy(f.db),before);assert.deepEqual(f.gateway.calls,[]);
 }finally{f.db.close();}
});

test('authenticated actor/group membership is required and no foreign draft can be reviewed',async()=>{
 const f=await fixture();try{const d=save(f).draft!,other=f.db.createSession();f.service.create(other,'Another group','Separate fictional private purchase context.',true);assert.equal(f.service.splitDrafts.view(other).draft,null);assert.throws(()=>f.service.splitDrafts.review(other,{draftId:d.id,fingerprint:d.shared.fingerprint,confirmDraftReview:true}),/DRAFT_CHANGED/);
 f.service.switchPersona(f.session,'merchant');assert.throws(()=>f.service.splitDrafts.view(f.session),/PARTICIPANT_ONLY/);assert.throws(()=>f.service.splitDrafts.view(f.db.createSession()),/GROUP_REQUIRED/);
 }finally{f.db.close();}
});

test('fresh invite identities get their own draft check and cannot impersonate seeded personas',async()=>{
 const db=new ProductDatabase(':memory:');try{const authority=new AuthorityService(db),service=new ProductService(db,new OfflineDemoProvider(),'offline-demo'),organizer=db.createSession();authority.createFresh(organizer,'Independent group','Find one fictional shared purchase for four friends.','Organizer');const invite=authority.invite(organizer),token=new URL(invite.invitePath,'http://localhost').searchParams.get('invite')!,sessions=[organizer];
 for(const name of ['Friend one','Friend two','Friend three']){const s=db.createSession();authority.join(s,token,name);sessions.push(s);}
 for(const [i,s] of sessions.entries()){const actor=db.session(s.id)!;db.run('UPDATE constraints SET parsed_json=?,confirmed=1 WHERE group_id=? AND user_id=?',JSON.stringify({hardMax:900-i*111,preferredMax:null,requirements:[],preferences:[],confidence:1,clarifications:[]}),actor.group_id!,actor.persona);}
 await service.solve(organizer);const w=service.splitDrafts.view(organizer),s=w.source!,r={proposalId:s.proposalId,sourceHash:s.sourceHash,split:{kind:'EQUAL',participantIds:s.members.map(m=>m.id)}},p=service.splitDrafts.preview(organizer,r);service.splitDrafts.save(organizer,{...r,baseDraftId:null,fingerprint:p.shared.fingerprint,confirmSharedDraft:true});
 const friend=sessions[1]!,own=service.splitDrafts.view(friend);assert.equal(own.draft!.own!.share.participantId,db.session(friend.id)!.persona);assert.equal(own.draft!.own!.spendBoundary.hardMaxCents,78900);assert.doesNotMatch(JSON.stringify(own.draft!.shared),/hardMax|90000|78900/);assert.throws(()=>service.switchPersona(friend,'kelly'),/INVITE_IDENTITY_CANNOT_SWITCH/);
 }finally{db.close();}
});

test('saved draft/reviews survive database restart with no proposal mutation or extra version',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'commit-split-')),path=join(dir,'db.sqlite');let f:Awaited<ReturnType<typeof fixture>>|undefined;
 try{f=await fixture(path);const id=f.session.id,d=save(f).draft!;review(f);const before=legacy(f.db);f.db.close();f=undefined;const db=new ProductDatabase(path);try{const service=new ProductService(db,new OfflineDemoProvider(),'offline-demo'),w=service.splitDrafts.view(db.session(id)!);assert.equal(w.draft!.id,d.id);assert.equal(w.draft!.ownReviewed,true);assert.equal(db.all('SELECT * FROM split_draft_versions').length,1);assert.deepEqual(legacy(db),before);assert.equal(db.get<{version:number}>('SELECT MAX(version) AS version FROM schema_migrations')!.version,PRODUCT_SCHEMA_VERSION);}finally{db.close();}
 }finally{f?.db.close();rmSync(dir,{recursive:true,force:true});}
});

test('HTTP split APIs use private sessions, Origin/CSRF and sanitized no-store responses',async()=>{
 const f=await fixture(),server=createProductServer(f.service);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+(server.address() as AddressInfo).port;
 try{const r=request(f),post=(headers:Record<string,string>)=>fetch(origin+'/api/split-draft/preview',{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(r)});
 assert.equal((await post({origin})).status,401);assert.equal((await post({origin,cookie:'commit_demo='+f.session.id})).status,403);assert.equal((await post({origin:'https://foreign.example',cookie:'commit_demo='+f.session.id,'x-csrf-token':f.session.csrf_token})).status,403);
 const response=await post({origin,cookie:'commit_demo='+f.session.id,'x-csrf-token':f.session.csrf_token});assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.doesNotMatch(response.headers.get('content-security-policy')!,/unsafe-inline/);assert.equal((await response.json() as any).own.share.participantId,'kelly');
 }finally{await new Promise<void>(r=>server.close(()=>r()));f.db.close();}
});

test('view distinguishes draft review from payment and never infers private room assignments',async()=>{
 const f=await fixture();try{const w=save(f),html=splitDraftSheet(w,{},null,'kelly','<unsafe>');assert.match(html,/Exploratory draft · no payment changes/);assert.match(html,/does not change inclusions, assign rooms/);assert.match(html,/Mark draft reviewed/);assert.match(html,/Only you · private budget check/);assert.match(html,/&lt;unsafe&gt;/);assert.doesNotMatch(html,/PayPal|Authorize|Everyone’s in|Finalize/);
 const src=readFileSync('src/product/split-drafts.ts','utf8');assert.doesNotMatch(src,/\.authorize\(|\.capture\(|\.solve\(|\.enqueue\(|\.mandate\(|\.publish\(/);
 }finally{f.db.close();}
});
