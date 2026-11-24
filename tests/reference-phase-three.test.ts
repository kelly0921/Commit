import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error Browser presentation module.
import {createAppViews} from '../product-public/app-views.js';
// @ts-expect-error Memory-only fixture, no gateway or credentials.
import {designFixtures} from '../scripts/design-fixtures.mjs';
Object.defineProperty(globalThis,'window',{value:{addEventListener(){},matchMedia:()=>({matches:false}),isSecureContext:false},configurable:true});
// @ts-expect-error Browser presentation module.
const {activityPage,activityTarget,matchesActivityFilter}=await import('../product-public/agent-ui.js');
const f=await designFixtures(),view=()=>createAppViews({session:f.session,path:'/waiting'});
test('final review retains the exact proposal, four shares and consequential action, separate from review opening',()=>{
 const html=view().finalizeReview(f.ready);
 assert.match(html,/Review final purchase/);assert.match(html,/Group total · USD/);
 assert.match(html,new RegExp('data-action="confirm-finalize" data-proposal-id="'+f.ready.proposal.id+'"'));
 assert.match(html,/>Finalize \$1,515 group payment<\/button>/);assert.match(html,/data-action="cancel-finalize"/);
 for(const x of ['$390','$395','$335','PayPal','Each share is charged separately.','refunds completed charges','releases remaining authorizations','Refunds can take time','No accommodation reservation','Proposal version 1'])assert.ok(html.includes(x),x);
 assert.doesNotMatch(html,/data-action="commit-create"|data-action="commit-authorize"|id="negative-saga"/);
 assert.ok(html.includes(f.ready.proposal.package.terms.startDate));assert.ok(html.includes(f.ready.proposal.package.terms.endDate));
 assert.match(view().finalizeReview({...f.ready,negativeTestAvailable:true}),/id="negative-saga" type="checkbox"/);
});
test('finalizing displays independent existing outcomes and amounts, with no collective confirmation',()=>{
 const html=view().sagaProgress(f.progressing);
 assert.equal((html.match(/class="outcome success">Payment verified/g)??[]).length,2);
 assert.match(html,/data-outcome="Processing…" data-person="sarah"/);assert.match(html,/data-outcome="Waiting" data-person="alex"/);
 assert.match(html,/Each approved share is processed separately/);assert.match(html,/only after all payments are verified/);
 assert.doesNotMatch(html,/Group payment confirmed|completed-payment-path|data-action="confirm-finalize"|data-action="review-finalize"/);
 for(const amount of ['$390','$395','$335'])assert.ok(html.includes(amount));
});
test('unknown and provider-pending capture outcomes never receive a payment verified seal',()=>{
 for(const providerStatus of [null,'PENDING']){
  const group=structuredClone(f.progressing);group.saga.participants[2].steps[0].state='UNKNOWN';group.saga.participants[2].steps[0].providerStatus=providerStatus;
  const html=view().sagaProgress(group),row=html.slice(html.indexOf('data-person="sarah"'),html.indexOf('data-person="alex"'));
  assert.match(row,providerStatus?/Payment pending/:/Checking payment outcome/);
  assert.doesNotMatch(row,/settlement-seal|>Payment verified</);
 }
});
test('Confirmed uses the saga captured amount and capture outcomes rather than readiness flags or quoted total',()=>{
 const group=structuredClone(f.completed);group.saga.capturedCents=150000;group.members.forEach((m:any)=>m.commitmentStatus='NOT_STARTED');
 const html=view().sagaProgress(group);
 assert.match(html,/Captured total · USD<\/span><strong>\$1,500/);
 assert.equal((html.match(/class="payment-seal"/g)??[]).length,4);
 assert.equal((html.match(/class="is-verified" data-payment-from/g)??[]).length,3);
 assert.match(html,/Quoted group total \$1,515. Captured total \$1,500/);
 assert.match(html,/Sandbox payments verified. No accommodation reservation/);
 assert.doesNotMatch(html,/<figure|package-art|trip booked|You’re going|reservation complete/);
 assert.match(html,/href="\/group" data-nav>View Group/);
});
test('a contradictory ready membership cannot supply a missing capture seal or adjacent completed span',()=>{
 const group=structuredClone(f.completed);group.saga.participants[3].steps[0].state='UNKNOWN';
 const html=view().sagaProgress(group);
 assert.equal((html.match(/class="payment-seal"/g)??[]).length,3);
 assert.match(html,/class="is-open" data-payment-from="sarah" data-payment-to="alex"/);
 assert.match(html,/data-payment-outcome="Checking payment outcome"/);
});
test('recovery presentation preserves pending refund, gross accounting and exact resume action',()=>{
 const html=view().sagaProgress(f.recovering);
 assert.match(html,/Refund pending/);assert.match(html,/Captured · gross/);
 assert.match(html,/data-action="resume-saga" data-saga-id="design-only"/);
 assert.doesNotMatch(html,/phase-three-confirmed|Group payment confirmed|phase-three-finalizing/);
});
test('Activity retains scoped routes and unresolved work after read, and never turns event history into current payment state',()=>{
 const item={id:'request',type:'APPROVAL_REQUIRED',title:'Your approval is needed',body:'Review your exact current share.',deep_link:'/commit?group=scope&proposal=exact',actionable:1,read_at:'2026-11-07T15:00:00Z',resolved_at:null,created_at:'2026-11-07T14:55:00Z'};
 const event={...item,id:'human',type:'GROUP_PROGRESS',title:'Sarah is in',body:'Another person approved their share.',actionable:0,deep_link:'/group'};
 const html=activityPage({items:[item,event]},f.session);
 assert.match(html,/Needs you · Read/);assert.match(html,/href="\/commit\?group=scope&amp;proposal=exact"/);
 assert.match(html,/data-event-action="true"/);assert.match(html,/event-person-initial">S/);
 assert.equal(matchesActivityFilter(item,'needs-you'),true);assert.equal(matchesActivityFilter({...item,resolved_at:'2026-11-07'},'needs-you'),false);
 assert.equal(activityTarget({...item,deep_link:'https://example.com/pay'}),'/activity');
 assert.doesNotMatch(html,/data-action="commit-|data-action="confirm-finalize"|data-commitment="AUTHORIZED"/);
});
test('Share copy describes a future verified hold before approval and preserves present verified wording afterward',()=>{
 const pending=view().commitPage(f.group,f.ledger);assert.match(pending,/Once verified, the authorization holds your share — it isn’t a charge/);
 const ledger=structuredClone(f.ledger);ledger.current.state='AUTHORIZED';const approved=view().commitPage(f.approved,ledger);
 assert.match(approved,/Authorization holds your share; it isn’t a charge/);assert.doesNotMatch(approved,/Once verified/);
});
