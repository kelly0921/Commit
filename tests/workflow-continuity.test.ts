import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// @ts-expect-error Browser presentation module.
import {journeyHref,journeyBack,needsReturn,completedApprovalDestination,createAppViews} from '../product-public/app-views.js';
// @ts-expect-error Synthetic projections; no provider operations.
import {designFixtures} from '../scripts/design-fixtures.mjs';
const f=await designFixtures();
// The browser PWA module registers an event listener at import time. This test
// supplies only that environment boundary; no worker or provider is started.
const previousWindow=(globalThis as any).window;
(globalThis as any).window={addEventListener(){}};
// @ts-expect-error Browser presentation module.
const {activityTarget,activityActionLabel,focusedNotificationPath}=await import('../product-public/agent-ui.js');
if(previousWindow===undefined)delete (globalThis as any).window;else (globalThis as any).window=previousWindow;

test('Needs preserves its Group/You entry context through reload and save, with direct-entry Group fallback',()=>{
 for(const route of ['/group','/you']){
  const href=journeyHref('/constraints',route),q=new URL(href,'https://commit.invalid').search;
  assert.equal(journeyBack('/constraints',q),route);assert.equal(needsReturn(q),route);
 }
 assert.equal(needsReturn(''),'/group');
 for(const value of ['https://evil.example','//evil.example','/merchant','/api/commitments/authorize','/you?confirm=1','javascript:alert(1)'])assert.equal(needsReturn('?from='+encodeURIComponent(value)),'/group');
 assert.equal(journeyHref('https://evil.example','/group'),'/group');
});
test('Share/Fresh Consent/Checking back destinations never assume external history or undo provider approval',()=>{
 const href=journeyHref('/commit','/proposal?from=%2Fgroup');assert.equal(journeyBack('/commit',new URL(href,'https://commit.invalid').search,'NOT_STARTED'),'/proposal');
 for(const state of ['ORDER_CREATED','PAYER_APPROVED','NEEDS_VERIFICATION','AUTHORIZED','FAILED'])assert.equal(journeyBack('/commit','?from=%2Fproposal',state),'/group');
 for(const path of ['/commit/return','/commit/cancel','/commit/review','/proposal','/waiting'])assert.equal(journeyBack(path),'/group');
 assert.equal(journeyBack('/commit','?review=commitment','NOT_STARTED'),'/proposal');
 assert.equal(journeyBack('/commit','','NOT_STARTED',true),'/proposal');
 assert.equal(journeyHref('/commit?review=commitment','/commit?from=%2Fproposal'),'/commit?review=commitment&from=%2Fproposal');
});
function verified(){return {path:'/commit/return',persona:'kelly',group:{proposal:{id:'p',revision:2},members:[{id:'kelly',shareCents:39000,commitmentStatus:'AUTHORIZED'}]},ledger:{current:{id:'c',state:'AUTHORIZED',proposalId:'p',proposalVersion:2,amountCents:39000,authorizedAmountCents:39000,currency:'USD',authorizationId:'a',authorizationStatus:'CREATED',verifiedAt:new Date().toISOString(),orderId:'o'}}};}
test('verified return navigation needs current matching server projections, never a token or client success flag alone',()=>{
 assert.equal(completedApprovalDestination(verified()),'/group');
 const mutate=[(x:any)=>x.ledger.current.state='PAYER_APPROVED',(x:any)=>x.ledger.current.state='STALE',(x:any)=>x.group.members[0].commitmentStatus='NOT_STARTED',(x:any)=>x.ledger.current.proposalId='old',(x:any)=>x.ledger.current.proposalVersion=1,(x:any)=>x.ledger.current.amountCents=1,(x:any)=>x.ledger.current.authorizedAmountCents=1,(x:any)=>x.ledger.current.currency='EUR',(x:any)=>x.ledger.current.authorizationId=null,(x:any)=>x.ledger.current.verifiedAt=null,(x:any)=>x.ledger.current.authorizationStatus='VOIDED',(x:any)=>x.group.captureDetected=true,(x:any)=>x.group.saga={state:'CAPTURING'},(x:any)=>x.search='?proposal=old',(x:any)=>x.search='?token=another-order'];
 for(const change of mutate){const v:any=verified();change(v);assert.equal(completedApprovalDestination(v),null);}
});
test('automatic display handoff follows only an observed matching Checking task or a safe return entry',()=>{
 const v:any=verified();v.path='/commit';assert.equal(completedApprovalDestination(v),null,'Direct authorized receipt remains accessible with release/details controls');
 v.observed={id:'c',proposalId:'p'};assert.equal(completedApprovalDestination(v),'/group');
 v.observed={id:'other',proposalId:'p'};assert.equal(completedApprovalDestination(v),null);
 v.search='?step=checking';assert.equal(completedApprovalDestination(v),'/group');
 v.ledger.current.state='ORDER_CREATED';assert.equal(completedApprovalDestination(v),null,'A presentation query grants no financial success');
});
test('resolved approval Activity actions open current progress without reviving old terms; read state grants no resolution',()=>{
 for(const type of ['APPROVAL_REQUIRED','TERMS_CHANGED']){
  const event={type,deep_link:'/proposal?group=g&proposal=old',resolved_at:'2026-11-07'};
  assert.equal(activityTarget(event),'/group');assert.equal(activityActionLabel(event),'View group progress');
  const unread={...event,resolved_at:null,read_at:'2026-11-07'};assert.match(activityTarget(unread),/^\/commit\?/);assert.match(activityActionLabel(unread),/Review/);
 }
 const event={type:'TERMS_CHANGED',deep_link:'/proposal?group=g&proposal=old',resolved_at:'now'};
 assert.equal(focusedNotificationPath('/proposal','?group=g&proposal=old',[event]),'/group');
 assert.equal(focusedNotificationPath('/proposal','?group=g&proposal=other',[event]),'/proposal');
});
test('participant count and self-position use CSP-safe stylesheet variants while real adjacent states remain authoritative',()=>{
 for(const n of [1,2,3,4]){
  const group=structuredClone(f.approved);group.members=group.members.slice(0,n);
  const html=createAppViews({session:f.session,path:'/group'}).groupPage(group);
  assert.match(html,new RegExp('people-layout-'+n));assert.doesNotMatch(html,/style="--(?:people|self-position)/);
 }
 const view=createAppViews({session:f.session,path:'/waiting'}),html=view.waitingPage(f.completed);
 assert.match(html,/payment-people people-layout-4/);assert.doesNotMatch(html,/style="--people/);
 const server=readFileSync(new URL('../src/product/server.ts',import.meta.url),'utf8');
 assert.match(server,/style-src 'self'/);assert.doesNotMatch(server,/unsafe-inline|unsafe-hashes/);
});
test('clarifications keep exact hard amounts, private requirement controls and a blocked save with one clear edit action',()=>{
 const parsed={...f.draft.parsed,hardMax:450,preferredMax:400,requirements:[{key:'rentalsRequired',value:true,visibility:'PRIVATE'}],clarifications:['Can this purchase include the unsupported required bathroom?']};
 const html=createAppViews({session:f.session,draft:{draftId:'d',parsed},statementInput:'My hard maximum is $450. I need rentals and a private bathroom.'}).constraintsPage(f.own);
 assert.match(html,/One thing still needs your answer/);assert.match(html,/unsupported required bathroom/);assert.match(html,/Up to \$450/);assert.match(html,/Rentals · required/);
 assert.match(html,/type="submit" disabled>Looks right/);assert.equal((html.match(/>Edit my needs</g)??[]).length,1);
 assert.match(html,/name="public-requirements-0"\s*>/);assert.doesNotMatch(html,/data-action="commit-create"/);
});
