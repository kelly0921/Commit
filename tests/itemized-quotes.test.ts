import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {AddressInfo} from 'node:net';
import {ProductDatabase} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {OfflineDemoProvider} from '../src/product/ai.js';
import {AuthorityService,mandatesPermit} from '../src/product/authority.js';
import {AgentCoordinator} from '../src/product/agents.js';
import {ItemizedQuoteService} from '../src/product/itemized-service.js';
import {quoteCatalog,compileItemizedQuote,defaultQuoteConfiguration,publicQuoteTemplate,validateQuoteTemplate,ownItemizedCheck,type QuoteConfiguration} from '../src/product/itemized-quote.js';
import {createProductServer} from '../src/product/server.js';
import {invitePreview} from '../src/product/invite-preview.js';
const ids=['a','b','c','d'],source={id:'source-1',version:1,expiresAt:'2026-11-08T20:00:00Z'};
const needs=(hardMax:number|null=600)=>({hardMax,preferredMax:null,requirements:[],preferences:[],confidence:1,clarifications:[]});
function compile(kind='STAY'){const q=quoteCatalog().find(q=>q.category===kind)!;return compileItemizedQuote(q,ids,defaultQuoteConfiguration(q,ids),source);}
function setup(path=':memory:',friends=3){
 const db=new ProductDatabase(path),product=new ProductService(db,new OfflineDemoProvider(),'offline-demo'),authority=new AuthorityService(db),sessions=[db.createSession()];authority.createFresh(sessions[0]!,'Fresh itemized group','Review one declared fictional purchase together.','Organizer');const invite=authority.invite(sessions[0]!),token=new URL(invite.invitePath,'http://localhost').searchParams.get('invite')!;
 for(const name of ['Friend one','Friend two','Friend three'].slice(0,friends)){const s=db.createSession();authority.join(s,token,name);sessions.push(s);}for(const s of sessions){const a=db.session(s.id)!;db.run('UPDATE constraints SET parsed_json=?,confirmed=1 WHERE group_id=? AND user_id=?',JSON.stringify(needs()),a.group_id!,a.persona);}return {db,product,authority,sessions,service:product.itemizedQuotes};
}
function select(f:ReturnType<typeof setup>,kind='STAY'){const w=f.service.view(f.sessions[0]!);return f.service.select(f.sessions[0]!,{templateId:w.catalog.find(q=>q.category===kind)!.id,baseSourceId:w.active?.id??null,confirmSource:true});}
function request(f:ReturnType<typeof setup>,configuration?:QuoteConfiguration){const w=f.service.view(f.sessions[0]!);return {sourceId:w.active!.id,contextHash:w.active!.contextHash,configuration:configuration??w.active!.configuration!};}
function save(f:ReturnType<typeof setup>,r=request(f)){const p=f.service.preview(f.sessions[0]!,r);return f.service.save(f.sessions[0]!,{...r,baseDraftId:p.baseDraftId,fingerprint:p.shared!.fingerprint,confirmSharedDraft:true});}
function review(f:ReturnType<typeof setup>,index=0){const d=f.service.view(f.sessions[index]!).draft!;return f.service.review(f.sessions[index]!,{draftId:d.id,fingerprint:d.shared!.fingerprint,confirmDraftReview:true});}
function legacy(db:ProductDatabase){return Object.fromEntries(db.all<{name:string}>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'item_quote_%' ORDER BY name").map(t=>[t.name,db.all(`SELECT * FROM ${t.name} ORDER BY rowid`)]));}

test('declared stay benefits, fees and tax produce itemized exact shares without room inference',()=>{
 const r=compile();assert.equal(r.quote.totalCents,140000);assert.deepEqual(r.allocation!.shares.map(s=>s.amountCents),[40500,40500,29500,29500]);assert.equal(r.quote.benefits.filter(b=>b.privateRoom).length,2);assert.equal(r.quote.benefits.some(b=>b.privateBathroom),false);assert.equal(r.quote.sourceKind,'FICTIONAL_MERCHANT_QUOTE');assert.equal(r.quote.lines.find(l=>l.kind==='TAX')!.amountCents,10000);
});
test('optional equipment is charged only to explicitly selected recipients with unchanged source prices',()=>{
 const q=quoteCatalog()[0]!,c=defaultQuoteConfiguration(q,ids);c.assignments.find(a=>a.benefitId==='equipment')!.participantIds=['c'];const r=compileItemizedQuote(q,ids,c,source);assert.equal(r.quote.totalCents,145500);assert.deepEqual(r.allocation!.shares.map(s=>s.amountCents),[40500,40500,35000,29500]);
});
test('shared gift uses item, delivery, tax and discount without accommodation or ski assumptions',()=>{
 const r=compile('SHARED_PURCHASE');assert.equal(r.quote.totalCents,26000);assert.deepEqual(r.allocation!.shares.map(s=>s.amountCents),[6500,6500,6500,6500]);assert.equal(r.quote.attributes.accommodationQuality,null);assert.match(r.quote.terms.fulfillment,/not one gift per contributor/);assert.doesNotMatch(JSON.stringify(r.quote.lines),/lift|bed|ski|lodg/i);
});
test('explicit gift contributions apply to item costs while fees/tax/discount remain explicit equal components',()=>{
 const q=quoteCatalog()[1]!,c=defaultQuoteConfiguration(q,ids);c.sharedSplit={kind:'EXACT',shares:ids.map((participantId,i)=>({participantId,amountCents:[4000,5000,7000,8000][i]!}))};const r=compileItemizedQuote(q,ids,c,source);assert.deepEqual(r.allocation!.shares.map(s=>s.amountCents),[4500,5500,7500,8500]);assert.equal(r.allocation!.shares.reduce((n,s)=>n+s.amountCents,0),26000);
});
test('unknown fees remain unknown and block sharing, never silently becoming zero',()=>{
 const q=quoteCatalog()[1]!;q.lines.find(l=>l.kind==='FEE')!.unitPriceCents=null;const r=compileItemizedQuote(q,ids,defaultQuoteConfiguration(q,ids),source);assert.equal(r.quote.totalCents,null);assert.equal(r.quote.complete,false);assert.equal(r.allocation,null);assert.match(r.blockers[0]!,/Unconfirmed cost/);
});
test('source inventory, a single sleeping unit per person and exact participant membership are enforced',()=>{
 const q=quoteCatalog()[0]!,c=defaultQuoteConfiguration(q,ids);c.assignments[1]!.participantIds=['a'];assert.throws(()=>compileItemizedQuote(q,ids,c,source),/ONE_SLEEPING_UNIT/);
 c.assignments[1]!.participantIds=['a','b'];assert.throws(()=>compileItemizedQuote(q,ids,c,source),/ASSIGNMENT_REQUIRED/);
 const d=defaultQuoteConfiguration(q,ids);q.benefits[0]!.inventory=0;assert.throws(()=>compileItemizedQuote(q,ids,d,source),/INVENTORY/);
 const e=defaultQuoteConfiguration(quoteCatalog()[0]!,ids);e.assignments[0]!.participantIds=['foreign'];assert.throws(()=>compileItemizedQuote(quoteCatalog()[0]!,ids,e,source),/INVALID_BENEFIT/);
});
test('quality and merchant floors beat cheap quotes and cannot be overridden in configuration',()=>{
 for(const field of ['quality','price','discount']){const q=quoteCatalog()[1]!;if(field==='quality')q.attributes.rating=3.9;if(field==='price')q.merchantBoundaries.minimumTotalCents=100000;if(field==='discount')q.merchantBoundaries.maximumDiscountCents=0;const r=compileItemizedQuote(q,ids,defaultQuoteConfiguration(q,ids),source);assert.equal(r.allocation,null);assert.ok(r.blockers.length);}
 assert.throws(()=>compileItemizedQuote(quoteCatalog()[0]!,ids,{...defaultQuoteConfiguration(quoteCatalog()[0]!,ids),ignoreBoundaries:true},source),/INVALID_ITEM_QUOTE_FIELDS/);
});
test('public source and compiled output contain no merchant costs or margin settings',()=>{
 for(const q of quoteCatalog()){assert.doesNotMatch(JSON.stringify(publicQuoteTemplate(q)),/unitCost|merchantBoundaries|minimumMargin/);assert.doesNotMatch(JSON.stringify(compileItemizedQuote(q,ids,defaultQuoteConfiguration(q,ids),source)),/unitCost|merchantBoundaries|minimumMargin/);}
});
test('owner checks honor supported hard requirements, missing budgets and unsupported category conditions',()=>{
 const stay=compile(),p=needs(200);assert.equal(ownItemizedCheck(stay,{persona:'a',parsed:p,confirmed:true})!.canReview,false);assert.equal(ownItemizedCheck(stay,{persona:'a',parsed:needs(null),confirmed:true})!.canReview,false);
 const rentals={...needs(),requirements:[{key:'rentalsRequired',value:true,visibility:'PRIVATE' as const}]};assert.equal(ownItemizedCheck(stay,{persona:'a',parsed:rentals,confirmed:true})!.requirements[0]!.passed,false);
 const gift=compile('SHARED_PURCHASE');const room={...needs(),requirements:[{key:'ownBed',value:true,visibility:'PRIVATE' as const}]};const check=ownItemizedCheck(gift,{persona:'a',parsed:room,confirmed:true})!;assert.equal(check.canReview,false);assert.equal(check.requirements[0]!.unsupported,true);
});
test('different supported prices/IDs use the same calculation and deterministic cent conservation',()=>{
 for(let i=0;i<60;i++){const q=quoteCatalog()[1]!;q.id='varied-'+i;q.lines[0]!.id='item-'+i;q.lines[0]!.unitPriceCents=24000+i;q.merchantBoundaries.minimumTotalCents=1;const r=compileItemizedQuote(validateQuoteTemplate(q),ids,defaultQuoteConfiguration(q,ids),source);assert.equal(r.allocation!.shares.reduce((n,s)=>n+s.amountCents,0),r.quote.totalCents);}
});
test('fresh normal groups can select a source, preview/share/review without touching legacy financial/authority tables',()=>{
 const f=setup();try{const before=legacy(f.db);select(f);const w=save(f);assert.ok(w.draft);for(let i=0;i<4;i++)review(f,i);const result=f.service.view(f.sessions[0]!);assert.equal(result.draft!.reviewedCount,4);assert.equal(result.paymentEligible,false);assert.equal(f.product.group(f.sessions[0]!).committedCount,0);assert.deepEqual(legacy(f.db),before);assert.equal(f.db.all('SELECT * FROM proposals').length,0);
 }finally{f.db.close();}
});
test('ordinary invite identities see only their own budget and hard checks, never another actor reason',()=>{
 const f=setup();try{select(f);save(f);const s=f.db.session(f.sessions[1]!.id)!;f.db.run('UPDATE constraints SET parsed_json=? WHERE group_id=? AND user_id=?',JSON.stringify(needs(217)),s.group_id!,s.persona);const w=f.service.view(f.sessions[1]!);assert.equal(w.draft!.own!.spendBoundary.hardMaxCents,21700);assert.equal(w.draft!.canReview,false);const other=f.service.view(f.sessions[0]!);assert.doesNotMatch(JSON.stringify(other),/21700|\$217/);assert.throws(()=>review(f,1),/OWN_BOUNDARIES/);
 }finally{f.db.close();}
});
test('material benefits/extra/rule changes create a new draft with no reused reviews, even at the same total',()=>{
 const f=setup();try{select(f);const a=save(f);review(f);const c=structuredClone(f.service.view(f.sessions[0]!).active!.configuration!);[c.assignments[0]!.participantIds,c.assignments[1]!.participantIds]=[c.assignments[1]!.participantIds,c.assignments[0]!.participantIds];const b=save(f,request(f,c));assert.equal(b.draft!.version,2);assert.notEqual(a.draft!.shared!.fingerprint,b.draft!.shared!.fingerprint);assert.equal(b.draft!.reviewedCount,0);assert.throws(()=>f.service.review(f.sessions[0]!,{draftId:a.draft!.id,fingerprint:a.draft!.shared!.fingerprint,confirmDraftReview:true}),/DRAFT_CHANGED/);
 }finally{f.db.close();}
});
test('duplicate saves/reviews are idempotent and stale concurrent previews cannot overwrite current drafts',()=>{
 const f=setup();try{select(f);const r=request(f),p=f.service.preview(f.sessions[0]!,r),body={...r,baseDraftId:p.baseDraftId,fingerprint:p.shared!.fingerprint,confirmSharedDraft:true};const a=f.service.save(f.sessions[0]!,body);assert.equal(f.service.save(f.sessions[0]!,body).draft!.id,a.draft!.id);review(f);review(f);assert.equal(f.db.all('SELECT * FROM item_quote_reviews').length,1);
 const c=structuredClone(r.configuration!);c.assignments.find(a=>a.benefitId==='equipment')!.participantIds=[f.db.session(f.sessions[0]!.id)!.persona];const p2=f.service.preview(f.sessions[0]!,request(f,c));save(f,request(f,{...c,sharedSplit:{kind:'WEIGHTED',unitsLabel:'Agreed share units',weights:f.service.view(f.sessions[0]!).members.map(m=>({participantId:m.id,units:1}))}}));assert.throws(()=>f.service.save(f.sessions[0]!,{...request(f,c),baseDraftId:p2.baseDraftId,fingerprint:p2.shared!.fingerprint,confirmSharedDraft:true}),/DRAFT_CHANGED/);
 }finally{f.db.close();}
});
test('source expiry/catalog change and goal revision invalidate previews/reviews rather than silently extending terms',()=>{
 const f=setup();try{let time=Date.now();const catalog=quoteCatalog(),service=new ItemizedQuoteService(f.db,()=>catalog,()=>time);f.service=service;select(f);save(f);review(f);time+=1900000;assert.equal(f.service.view(f.sessions[0]!).draft!.canReview,false);assert.throws(()=>f.service.preview(f.sessions[0]!,request(f)),/EXPIRED_OR_CHANGED/);select(f);assert.equal(f.service.view(f.sessions[0]!).previousDraftOutdated,true);save(f);const group=f.db.session(f.sessions[0]!.id)!.group_id!;f.db.run('UPDATE purchase_goals SET revision=revision+1 WHERE group_id=?',group);assert.equal(f.service.view(f.sessions[0]!).draft!.current,false);assert.throws(()=>review(f),/SOURCE_CHANGED/);
 }finally{f.db.close();}
});
test('untrusted source prices, actor selectors, invented benefits and missing explicit confirmations are rejected',()=>{
 const f=setup();try{const w=f.service.view(f.sessions[0]!);assert.throws(()=>f.service.select(f.sessions[0]!,{templateId:w.catalog[0]!.id,baseSourceId:null,confirmSource:false}),/EXPLICIT_SOURCE/);select(f);const r=request(f);for(const extra of [{price:1},{groupId:'foreign'},{userId:f.db.session(f.sessions[1]!.id)!.persona},{supplierVerified:true}])assert.throws(()=>f.service.preview(f.sessions[0]!,{...r,...extra}),/INVALID_ITEM_QUOTE_FIELDS/);assert.throws(()=>f.service.select(f.sessions[1]!,{templateId:w.catalog[1]!.id,baseSourceId:f.service.view(f.sessions[0]!).active!.id,confirmSource:true}),/ORGANIZER_ONLY/);
 }finally{f.db.close();}
});
test('gift groups never enter the old stay solver, coordination mandates or merchant demand model',async()=>{
 const f=setup();try{select(f,'SHARED_PURCHASE');const group=f.db.session(f.sessions[0]!.id)!.group_id!;await assert.rejects(()=>f.product.solve(f.sessions[0]!),/ITEMIZED_QUOTE_REVIEW_ONLY/);assert.equal(mandatesPermit(f.db,group,'replan'),false);assert.throws(()=>f.authority.mandate(f.sessions[0]!,{status:'ACTIVE',allowAutomaticReplan:true,allowAutomaticBetterOffers:true,confirmDelegation:true}),/ITEMIZED_QUOTE_REVIEW_ONLY/);const coordinator=new AgentCoordinator(f.db,f.product);await coordinator.drain(200);assert.equal(f.db.all('SELECT * FROM proposals').length,0);assert.equal(f.db.all('SELECT * FROM merchant_demand_projection').length,0);assert.equal(f.db.all('SELECT * FROM commitments').length,0);assert.equal(f.db.all('SELECT * FROM policy_publications').length,0);
 }finally{f.db.close();}
});
test('legacy seeded/payment groups keep the original flow and cannot be replaced by an item quote',async()=>{
 const f=setup();try{const s=f.db.createSession();f.product.create(s,'Original group','Keep original legacy package behavior intact.',true);const group=await f.product.solve(s);assert.ok(group.proposal?.feasible);assert.equal(f.service.view(s).eligible,false);assert.throws(()=>f.service.select(s,{templateId:quoteCatalog()[0]!.id,baseSourceId:null,confirmSource:true}),/FRESH_GROUP_REQUIRED/);
 }finally{f.db.close();}
});
test('itemized drafts and reviews survive a real process/database reopen',()=>{
 const dir=mkdtempSync(join(tmpdir(),'commit-item-')),path=join(dir,'item.sqlite');let f:ReturnType<typeof setup>|undefined;try{f=setup(path);select(f,'SHARED_PURCHASE');const d=save(f).draft!,id=f.sessions[0]!.id;review(f);f.db.close();f=undefined;const db=new ProductDatabase(path);try{const service=new ItemizedQuoteService(db),w=service.view(db.session(id)!);assert.equal(w.draft!.id,d.id);assert.equal(w.draft!.ownReviewed,true);assert.equal(db.all('SELECT * FROM item_quote_drafts').length,1);}finally{db.close();}}finally{f?.db.close();rmSync(dir,{recursive:true,force:true});}
});
test('HTTP itemized API retains cookie/Origin/CSRF and private no-store responses',async()=>{
 const f=setup(),server=createProductServer(f.product);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+(server.address() as AddressInfo).port;
 try{const body={templateId:quoteCatalog()[0]!.id,baseSourceId:null,confirmSource:true},s=f.sessions[0]!,post=(headers:Record<string,string>)=>fetch(origin+'/api/itemized-quote/select',{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)});assert.equal((await post({origin})).status,401);assert.equal((await post({origin,cookie:'commit_demo='+s.id})).status,403);assert.equal((await post({origin:'https://foreign.example',cookie:'commit_demo='+s.id,'x-csrf-token':s.csrf_token})).status,403);const r=await post({origin,cookie:'commit_demo='+s.id,'x-csrf-token':s.csrf_token});assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.doesNotMatch(JSON.stringify(await r.json()),/unitCostCents|minimumMarginBps/);
 }finally{await new Promise<void>(r=>server.close(()=>r()));f.db.close();}
});

test('quote selection works before invite completion; configuration waits for four current members',()=>{
 const f=setup(':memory:',2);try{const w=select(f);assert.ok(w.active);assert.equal(w.canConfigure,false);assert.equal(w.suggested,null);assert.throws(()=>f.service.preview(f.sessions[0]!,{sourceId:w.active!.id,contextHash:w.active!.contextHash,configuration:{}}),/FOUR_MEMBERS/);}finally{f.db.close();}
});

test('source snapshots/drafts/reviews are immutable, authenticated and group-isolated',()=>{
 const f=setup();try{select(f);save(f);review(f);for(const table of ['item_quote_sources','item_quote_drafts','item_quote_reviews']){assert.throws(()=>f.db.run(`DELETE FROM ${table}`),/IMMUTABLE/);const column=table==='item_quote_sources'?'template_id':table==='item_quote_drafts'?'fingerprint':'fingerprint';assert.throws(()=>f.db.run(`UPDATE ${table} SET ${column}=?`,'changed'),/IMMUTABLE/);}const stranger=f.db.createSession();assert.throws(()=>f.service.view(stranger),/PARTICIPANT_ONLY/);f.authority.createFresh(stranger,'Another fresh group','No access to another group quote or its review.','Other');assert.equal(f.service.view(stranger).draft,null);assert.equal(f.service.view(stranger).active,null);}finally{f.db.close();}
});

test('unknown source cost stays visible and unshareable through workspace/preview; source change invalidates',()=>{
 const f=setup();try{const catalog=quoteCatalog();catalog[1]!.lines[1]!.unitPriceCents=null;f.service=new ItemizedQuoteService(f.db,()=>catalog);select(f,'SHARED_PURCHASE');const w=f.service.view(f.sessions[0]!);assert.equal(w.suggested!.quote.totalCents,null);assert.equal(w.suggested!.shared,null);const r=request(f),p=f.service.preview(f.sessions[0]!,r);assert.equal(p.shared,null);assert.throws(()=>f.service.save(f.sessions[0]!,{...r,baseDraftId:null,fingerprint:'x',confirmSharedDraft:true}),/QUOTE_BLOCKED/);catalog[1]!.version='changed-source';assert.equal(f.service.view(f.sessions[0]!).active!.current,false);assert.throws(()=>f.service.preview(f.sessions[0]!,r),/EXPIRED_OR_CHANGED/);}finally{f.db.close();}
});

test('a public invite uses selected quote dates instead of the unrelated legacy stay catalog',()=>{
 const f=setup(':memory:',1);try{select(f,'SHARED_PURCHASE');const invite=f.authority.invite(f.sessions[0]!),token=new URL(invite.invitePath,'http://localhost').searchParams.get('invite')!,preview=invitePreview(f.db,token);assert.deepEqual(preview.dates,[{start:'2027-02-10',end:'2027-02-10'}]);assert.doesNotMatch(JSON.stringify(preview),/unitCost|merchantBoundaries|hardMax|\b600\b/);}finally{f.db.close();}
});

