import test from 'node:test';
import assert from 'node:assert/strict';
import type {AddressInfo} from 'node:net';
import {ProductDatabase} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {OfflineDemoProvider,OpenAiProvider,type AiProvider} from '../src/product/ai.js';
import {CatalogResearchContext,priceContextFingerprint} from '../src/product/catalog-research.js';
import {GroundedCatalogAgent} from '../src/product/research-agent.js';
import {createProductServer} from '../src/product/server.js';
import {PACKAGES} from '../src/product/seed.js';
import {catalogForGroup} from '../src/product/catalog.js';
import {discountedCatalog} from '../src/product/catalog.js';
import {winterCatalog} from '../src/merchant/demand.js';
import {readFileSync} from 'node:fs';
// @ts-expect-error Browser module.
import {createAppViews} from '../product-public/app-views.js';

function setup(ai:AiProvider=new OfflineDemoProvider()){
 const db=new ProductDatabase(':memory:'),service=new ProductService(db,ai,'offline-demo'),session=db.createSession();
 service.create(session,'Research group','Find one shared purchase for four friends.',true);return {db,service,session,ai};
}
function context(f:ReturnType<typeof setup>){return new CatalogResearchContext(catalogForGroup(f.db,f.db.session(f.session.id)!.group_id!),f.service.priceGuide(f.session),'2026-11-08T12:00:00.000Z');}
function snapshot(db:ProductDatabase){return Object.fromEntries(db.all<{name:string}>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map(t=>[t.name,db.all(`SELECT * FROM ${t.name} ORDER BY rowid`)]));}
const complete=(output:unknown[])=>new Response(JSON.stringify({status:'completed',output}));
const call=(name='read_price_guide',args:unknown={},id='call1')=>({type:'function_call',call_id:id,name,arguments:JSON.stringify(args)});
const selection=(ids:string[])=>({type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify({factIds:ids})}]});

test('grounded estimates reuse exact deterministic owner components and source qualifications',()=>{
 const f=setup();try{const c=context(f),r=c.run('read_price_guide',{}),answer=c.render({factIds:['package:summit-lodge:estimate']});
 assert.match(answer.facts[0]!.text,/\$390\.00 = shared lodging\/parking \$240\.00 \+ lift ticket \$95\.00 \+ equipment rental \$55\.00/);
 assert.equal(r.source.kind,'FICTIONAL_CATALOG');assert.equal(r.source.observedAt,'2026-11-08T12:00:00.000Z');assert.equal(answer.groupFitVerified,false);assert.equal(answer.bookingVerified,false);assert.equal(answer.commitmentEligible,false);assert.equal(answer.explorationOnly,true);
 assert.equal(answer.source.contextFingerprint,f.service.priceGuide(f.session).contextFingerprint);
 }finally{f.db.close();}
});

test('source projection excludes merchant boundaries, peers and raw private constraints',()=>{
 const f=setup();try{const r=JSON.stringify(context(f).run('read_price_guide',{}));
 for(const value of ['merchantBoundaries','minimumMarginBps','costCents','hardMax','preferredMax','lawrence','sarah','alex',"I'd prefer"] )assert.ok(!r.includes(value),value);
 const before=f.service.priceGuide(f.session).contextFingerprint;
 f.db.run("UPDATE constraints SET statement=? WHERE user_id='lawrence' AND group_id=?",'PRIVATE-PEER-SECRET',f.db.session(f.session.id)!.group_id!);
 assert.equal(f.service.priceGuide(f.session).contextFingerprint,before);assert.ok(!JSON.stringify(context(f).run('read_package_facts',{packageId:null,topic:'LIMITATIONS'})).includes('PRIVATE-PEER-SECRET'));
 }finally{f.db.close();}
});

test('unknown room, transport, booking, refund, allocation and peer details stay explicit unknowns',()=>{
 const f=setup();try{const c=context(f);c.run('read_package_facts',{packageId:null,topic:'LIMITATIONS'});
 const answer=c.render({factIds:['unknown:rooms','unknown:transport','unknown:booking','unknown:refund','unknown:allocation','unknown:privacy']});
 assert.match(answer.facts[0]!.text,/own-bed supplement does not establish a private room/);assert.match(answer.facts[1]!.text,/ski equipment, not a rental car/);assert.match(answer.facts[2]!.text,/not establish a booking/);assert.match(answer.facts[3]!.text,/beyond that deadline is not verified/);
 }finally{f.db.close();}
});

test('inclusions, refund, quality and dates are declared catalog facts, never AI prose',()=>{
 const f=setup();try{const c=context(f);for(const topic of ['INCLUSIONS','REFUND','QUALITY','TERMS'])c.run('read_package_facts',{packageId:'summit-lodge',topic});
 const a=c.render({factIds:['package:summit-lodge:amenities','package:summit-lodge:refund','package:summit-lodge:quality','package:summit-lodge:dates']});
 assert.match(a.facts[0]!.text,/breakfast/);assert.match(a.facts[1]!.text,/100%.*2026-12-04/);assert.match(a.facts[2]!.text,/4\.6\/5, 240 reviews/);assert.match(a.facts[3]!.text,/2026-12-11–2026-12-13/);
 }finally{f.db.close();}
});

test('quality/cap/availability failures cannot appear as an estimate or best-value recommendation',()=>{
 const f=setup();try{const c=context(f),r=c.run('read_price_guide',{});assert.ok(!r.facts.some(x=>/package:(trail-cabin|north-peak|cozy-loft):estimate/.test(x.id)));
 assert.match(r.facts.find(x=>x.id==='guide:lowest-estimate')!.text,/not a best-value recommendation/);
 c.run('read_package_facts',{packageId:'trail-cabin',topic:'QUALITY'});assert.match(c.render({factIds:['package:trail-cabin:quality']}).facts[0]!.text,/not in your current estimate comparison/);
 }finally{f.db.close();}
});

test('strict tool arguments reject cross-scope IDs, arbitrary tools and private selectors',()=>{
 const f=setup();try{for(const [name,args] of [['capture',{}],['read_price_guide',{userId:'sarah'}],['read_package_facts',{packageId:'foreign',topic:'REFUND'}],['read_package_facts',{packageId:'summit-lodge',topic:'PRIVATE'}],['read_package_facts',{packageId:null,topic:'REFUND',groupId:'foreign'}]])assert.throws(()=>context(f).run(name,args));
 const c=context(f);for(let i=0;i<4;i++)c.run('read_price_guide',{});assert.throws(()=>c.run('read_price_guide',{}),/RESEARCH_TOOL_LIMIT/);
 }finally{f.db.close();}
});

test('final selection requires retrieved, unique fact IDs and disallows invented text',()=>{
 const f=setup();try{const c=context(f);assert.throws(()=>c.render({factIds:['guide:range']}),/UNGROUNDED/);c.run('read_price_guide',{});
 for(const value of [{factIds:['invented']},{factIds:['guide:range'],text:'Guaranteed booking'},{factIds:['guide:range','guide:range']},{factIds:[]},null])assert.throws(()=>c.render(value));
 assert.equal(c.render({factIds:['guide:range']}).facts.length,1);
 }finally{f.db.close();}
});

test('fingerprint is stable with its own fingerprint attached and changes with public terms',()=>{
 const f=setup();try{const guide=f.service.priceGuide(f.session),catalog=structuredClone(PACKAGES);assert.equal(priceContextFingerprint(catalog,guide),guide.contextFingerprint);
 catalog[1]!.merchantBoundaries.costCents++;assert.equal(priceContextFingerprint(catalog,guide),guide.contextFingerprint);
 catalog[1]!.terms.cancelBy='2026-12-03';assert.notEqual(priceContextFingerprint(catalog,guide),guide.contextFingerprint);
 }finally{f.db.close();}
});

test('scoped February/repriced catalog facts cannot silently use global December prices',async()=>{
 const f=setup();try{
 const group=f.db.session(f.session.id)!.group_id!,base=winterCatalog({packageId:'summit-lodge',targetDate:'2027-02-12',endDate:'2027-02-14'});
 const offer={discountPercent:8,eligiblePackageIds:['summit-lodge']} as any,repriced=discountedCatalog(base,offer);
 // Synthetic catalog input only: this is not publication/acceptance or new provider evidence.
 f.db.run('INSERT INTO group_catalogs VALUES(?,?,?)',group,JSON.stringify(repriced),'synthetic-research-test');
 const before=snapshot(f.db),r=await f.service.research(f.session,'What is included in summit-lodge?');assert.match(r.facts[0]!.text,/\$358\.80/);assert.deepEqual(snapshot(f.db),before);
 const c=context(f);c.run('read_package_facts',{packageId:'summit-lodge',topic:'TERMS'});assert.match(c.render({factIds:['package:summit-lodge:dates']}).facts[0]!.text,/2027-02-12–2027-02-14/);
 assert.equal(JSON.parse(f.db.get<{data_json:string}>("SELECT data_json FROM merchant_packages WHERE id='summit-lodge'")!.data_json).sharedBaseCostCents,96000);
 }finally{f.db.close();}
});

test('unaffordable owner conditions remain gates, never relaxed to answer a price question',async()=>{
 const f=setup();try{const d=await f.service.interpret(f.session,'My hard maximum is $200. I need rentals.');const before=snapshot(f.db),r=await f.service.research(f.session,'What is included?',d.draftId);
 assert.match(r.facts[0]!.text,/No catalog estimate passes/);assert.deepEqual(snapshot(f.db),before);assert.equal(f.service.resumableConstraintDraft(f.session)!.parsed.hardMax,200);
 }finally{f.db.close();}
});

test('research service is strictly read-only across every database table and uses only saved/draft own scope',async()=>{
 const f=setup();try{const before=snapshot(f.db),r=await f.service.research(f.session,'What is included in summit-lodge?');assert.deepEqual(snapshot(f.db),before);assert.equal(r.aiSource,'OFFLINE_DEMO');assert.equal(r.source.groupSize,4);
 const d=await f.service.interpret(f.session,'My hard maximum is $450. I own my equipment.');const b=snapshot(f.db);const a=await f.service.research(f.session,'What is included in summit-lodge?',d.draftId);assert.match(a.facts[0]!.text,/\$335\.00/);assert.deepEqual(snapshot(f.db),b);
 }finally{f.db.close();}
});

test('foreign, expired and revised draft scope is rejected before research',async()=>{
 const f=setup();try{const d=await f.service.interpret(f.session,'My hard maximum is $450. I own my equipment.');f.service.switchPersona(f.session,'alex');await assert.rejects(()=>f.service.research(f.session,'What is included?',d.draftId),/DRAFT_NOT_FOUND/);f.service.switchPersona(f.session,'kelly');
 f.db.run('UPDATE constraint_drafts SET created_at=? WHERE id=?','2000-01-01T00:00:00Z',d.draftId);await assert.rejects(()=>f.service.research(f.session,'What is included?',d.draftId),/DRAFT_EXPIRED/);
 f.db.run('UPDATE constraint_drafts SET created_at=?,goal_revision=goal_revision+1 WHERE id=?',new Date().toISOString(),d.draftId);await assert.rejects(()=>f.service.research(f.session,'What is included?',d.draftId),/PLAN_CHANGED/);
 }finally{f.db.close();}
});

test('changed persona, draft needs or public catalog rejects a response that finishes late',async()=>{
 for(const change of ['persona','needs','catalog']){const f=setup();try{const d=await f.service.interpret(f.session,'My hard maximum is $450. I need rentals.');f.ai.research=async(_q,c)=>{c.run('read_price_guide',{});
 if(change==='persona')f.service.switchPersona(f.session,'alex');
 if(change==='needs'){const row=f.db.get<{parsed_json:string}>('SELECT parsed_json FROM constraint_drafts WHERE id=?',d.draftId)!;const p=JSON.parse(row.parsed_json);p.parsed.hardMax=300;f.db.run('UPDATE constraint_drafts SET parsed_json=? WHERE id=?',JSON.stringify(p),d.draftId);}
 if(change==='catalog'){const p=structuredClone(PACKAGES[1]!);p.terms.cancelBy='2026-12-02';f.db.run('UPDATE merchant_packages SET data_json=? WHERE id=?',JSON.stringify(p),p.id);}
 return {selection:{factIds:['guide:range']},source:'OFFLINE_DEMO'};};
 await assert.rejects(()=>f.service.research(f.session,'What is included?',d.draftId),change==='persona'?/PERSONA_CHANGED/:/RESEARCH_CONTEXT_CHANGED/);
 }finally{f.db.close();}}
});

test('same-person concurrent questions are bounded and failures release the guard',async()=>{
 const f=setup();try{let release!:()=>void;f.ai.research=async(_q,c)=>{await new Promise<void>(r=>release=r);c.run('read_price_guide',{});return {selection:{factIds:['guide:range']},source:'OFFLINE_DEMO'};};
 const pending=f.service.research(f.session,'What is included?');await assert.rejects(()=>f.service.research(f.session,'Another question?'),/RESEARCH_BUSY/);release();await pending;
 f.ai.research=async()=>{throw Error('Provider unavailable');};const before=snapshot(f.db);for(let i=0;i<2;i++)await assert.rejects(()=>f.service.research(f.session,'What is included?'),/Provider unavailable/);assert.deepEqual(snapshot(f.db),before);
 }finally{f.db.close();}
});

test('merchant, missing group, invalid question and mismatched provider mode cannot research',async()=>{
 const f=setup();try{for(const q of ['',null,'ab','x'.repeat(501)])await assert.rejects(()=>f.service.research(f.session,q),/INVALID_RESEARCH_QUESTION/);
 f.ai.research=async(_q,c)=>{c.run('read_price_guide',{});return {selection:{factIds:['guide:range']},source:'OPENAI'};};await assert.rejects(()=>f.service.research(f.session,'What is included?'),/INVALID_AI_SOURCE/);
 f.service.switchPersona(f.session,'merchant');await assert.rejects(()=>f.service.research(f.session,'What is included?'),/PARTICIPANT_ONLY/);
 await assert.rejects(()=>f.service.research(f.db.createSession(),'What is included?'),/CREATE_OR_TRY_DEMO/);
 }finally{f.db.close();}
});

test('tool calling is strict, bounded, stateless and preserves full reasoning/phase history',async()=>{
 const f=setup();try{const bodies:any[]=[],reasoning={type:'reasoning',id:'reason1',encrypted_content:'opaque-test-reasoning',summary:[]},phase={...selection(['guide:range']),phase:'commentary'};
 const agent=new GroundedCatalogAgent('test-key','configured-model',async(_url,init)=>{const b=JSON.parse(init!.body as string);bodies.push(b);return bodies.length===1?complete([reasoning,phase,call()]):complete([selection(['guide:range'])]);});
 const c=context(f);assert.deepEqual(await agent.select('What is included?',c),{factIds:['guide:range']});assert.equal(bodies.length,2);
 for(const b of bodies){assert.equal(b.store,false);assert.equal(b.parallel_tool_calls,false);assert.equal(b.text.format.strict,true);assert.equal(b.previous_response_id,undefined);assert.equal(b.tools.length,2);for(const t of b.tools){assert.equal(t.strict,true);assert.equal(t.parameters.additionalProperties,false);}}
 assert.equal(bodies[0].tool_choice,'required');assert.deepEqual(bodies[1].input.slice(1,4),[reasoning,phase,call()]);assert.equal(bodies[1].input[4].type,'function_call_output');assert.equal(bodies[1].input[4].call_id,'call1');assert.ok(!JSON.stringify(bodies).includes('merchantBoundaries'));
 }finally{f.db.close();}
});

test('provider cannot return prose-only facts before reading or select an unreturned fact',async()=>{
 const f=setup();try{const noTools=new GroundedCatalogAgent('test-key','model',async()=>complete([selection(['guide:range'])]));await assert.rejects(()=>noTools.select('Question',context(f)),/RESEARCH_TOOL_REQUIRED/);
 let count=0;const unseen=new GroundedCatalogAgent('test-key','model',async()=>complete([++count===1?call():selection(['package:summit-lodge:refund'])]));await assert.rejects(()=>unseen.select('Question',context(f)),/UNGROUNDED/);
 }finally{f.db.close();}
});

test('repeated calls cannot exceed four tool operations or duplicate a call ID',async()=>{
 const f=setup();try{let count=0;const agent=new GroundedCatalogAgent('test-key','model',async()=>complete([call('read_price_guide',{},'c'+(++count))]));await assert.rejects(()=>agent.select('Question',context(f)),/RESEARCH_TOOL_LIMIT/);assert.equal(count,5);
 const dup=new GroundedCatalogAgent('test-key','model',async()=>complete([call()]));await assert.rejects(()=>dup.select('Question',context(f)),/RESEARCH_INVALID_RESPONSE/);
 }finally{f.db.close();}
});

test('provider errors/refusals/malformed responses fail closed without an offline fallback',async()=>{
 const f=setup();try{const cases:[()=>Promise<Response>,RegExp][]=[
 [async()=>new Response('{}',{status:429}),/AI_RATE_LIMITED/],
 [async()=>new Response('{}',{status:401}),/AI_CREDENTIALS_REJECTED/],
 [async()=>new Response('bad-json'),/AI_INVALID_RESPONSE/],
 [async()=>new Response(JSON.stringify({status:'incomplete',output:[]})),/AI_INCOMPLETE_RESPONSE/],
 [async()=>{throw Error('Raw provider credential must not escape');},/AI_PROVIDER_UNAVAILABLE/],
 [async()=>complete([call('capture')]),/RESEARCH_TOOL_NOT_ALLOWED/],
 [async()=>complete([call(),call('read_price_guide',{},'c2')]),/RESEARCH_INVALID_RESPONSE/]
 ];for(const [request,error] of cases)await assert.rejects(()=>new GroundedCatalogAgent('test-key','model',request).select('Question',context(f)),error);
 let count=0;await assert.rejects(()=>new GroundedCatalogAgent('test-key','model',async()=>complete(++count===1?[call()]:[{type:'message',content:[{type:'refusal',refusal:'No'}]}])).select('Question',context(f)),/AI_REFUSED/);
 }finally{f.db.close();}
});

test('OpenAI provider exposes only selected server facts to the service',async()=>{
 const f=setup();try{let count=0;const p=new OpenAiProvider('test-key','configured-model',async()=>complete([++count===1?call():selection(['guide:range'])]));const r=await p.research('What is included?',context(f));assert.equal(r.source,'OPENAI');assert.deepEqual(r.selection,{factIds:['guide:range']});
 }finally{f.db.close();}
});

test('HTTP catalog questions retain existing cookie/Origin/CSRF and cannot select another actor',async()=>{
 const f=setup(),server=createProductServer(f.service);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+(server.address() as AddressInfo).port;
 try{const post=(headers:Record<string,string>)=>fetch(origin+'/api/constraints/research',{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify({question:'What is included?',groupId:'foreign',persona:'sarah'})});
 assert.equal((await post({origin})).status,401);assert.equal((await post({origin,cookie:'commit_demo='+f.session.id})).status,403);assert.equal((await post({origin:'https://foreign.example',cookie:'commit_demo='+f.session.id,'x-csrf-token':f.session.csrf_token})).status,403);
 const before=snapshot(f.db),r=await post({origin,cookie:'commit_demo='+f.session.id,'x-csrf-token':f.session.csrf_token});assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('content-security-policy')!,/style-src 'self'/);assert.doesNotMatch(r.headers.get('content-security-policy')!,/unsafe-inline/);assert.deepEqual(snapshot(f.db),before);assert.equal((await r.json() as any).source.groupSize,4);
 }finally{await new Promise<void>(r=>server.close(()=>r()));f.db.close();}
});

test('view escapes sourced facts, shows provenance and hides stale-context answers',async()=>{
 const f=setup();try{const guide=f.service.priceGuide(f.session),answer=await f.service.research(f.session,'What is included?');answer.facts[0]!.text='<script>untrusted</script>';
 const view=(g:unknown)=>createAppViews({session:f.service.sessionView(f.session),researchState:{question:'<unsafe>',answer,open:true},path:'/constraints'}).constraintsPage(f.service.ownConstraint(f.session),g);
 const html=view(guide);assert.match(html,/&lt;script&gt;untrusted/);assert.match(html,/&lt;unsafe&gt;/);assert.match(html,/Sources & limits/);assert.match(html,/not a supplier check/);assert.match(html,/Transport, unlisted meals/);
 assert.doesNotMatch(view({...guide,contextFingerprint:'different'}),/id="catalog-answer"/);
 const source=readFileSync('product-public/app.js','utf8');assert.match(source,/generation!==researchGeneration/);assert.match(source,/researchState.answer=null/);assert.match(source,/No action was queued/);
 }finally{f.db.close();}
});
