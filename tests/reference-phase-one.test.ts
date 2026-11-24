import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// @ts-expect-error Browser presentation module.
import {createAppViews,interactionDelta} from '../product-public/app-views.js';
// @ts-expect-error Fictional in-memory projections; no gateway or credentials.
import {designFixtures} from '../scripts/design-fixtures.mjs';
const f=await designFixtures();
const views=(path='/group',persona='kelly')=>createAppViews({session:{...f.session,persona},path});

test('direct Waiting arrival by an unapproved participant uses friendly readiness without inventing an own hold',()=>{
 for(const state of ['NOT_STARTED','ORDER_CREATED','PAYER_APPROVED','NEEDS_VERIFICATION']){
  const group=structuredClone(f.approved);group.members.find((m:any)=>m.id==='alex').commitmentStatus=state;
  const html=views('/waiting','alex').waitingPage(group);
  assert.match(html,/class="collective-headline"[^>]*>3 of 4 in/);
  assert.match(html,/href="\/commit"[^>]*>Review my share/);
  assert.doesNotMatch(html,/Your[^<]*\$335[^<]*share is authorized|Your share · held, not charged|data-action="confirm-finalize"/);
  assert.match(html,/Captured/);assert.match(html,/not ready to finalize|No purchase is confirmed until all payments are verified/);
 }
});

test('Group leads with people and current collective state, while preserving exact shares and purchase details',()=>{
 const group=structuredClone(f.approved);
 group.members[3].privateReason='PRIVATE_REASON_SENTINEL';group.members[3].privateBudget=523;
 const html=views().groupPage(group);
 assert.ok(html.indexOf('Vermont Ski Weekend')<html.indexOf('contribution-people'));
 assert.ok(html.indexOf('contribution-people')<html.indexOf('3 of 4 in'));
 assert.ok(html.indexOf('3 of 4 in')<html.indexOf('room-own-state'));
 assert.ok(html.indexOf('room-own-state')<html.indexOf('Current plan'));
 assert.doesNotMatch(html,/<figure|PRIVATE_REASON_SENTINEL|\$523/);
 assert.match(html,/Your share · held, not charged/);assert.match(html,/\$390/);
 assert.match(html,/aria-label="3 of 4 committed">3 of 4 in/);
 assert.match(html,/class="room-own-state room-own-held"/);
 assert.doesNotMatch(html,/View group progress|class="btn full"/);
 assert.match(html,/href="\/proposal"/);assert.match(html,/Group &amp; payment details/);
 assert.doesNotMatch(html,/href="\/commit"|data-action="review-finalize"/);
});

test('the unapproved participant receives their actual own share and a review action, never another person’s approval',()=>{
 const html=views('/group','alex').groupPage(f.approved);
 const own=html.slice(html.indexOf('room-own-state'),html.indexOf('room-purchase-context'));
 assert.match(own,/\$335/);assert.doesNotMatch(own,/\$390|held, not charged/);
 assert.match(own,/href="\/commit" data-nav>Review my share/);
 assert.doesNotMatch(own,/room-own-held/);
 assert.doesNotMatch(html,/data-action="commit-create"|data-action="review-finalize"/);
});

test('a fresh itemized group points the organizer to proposing the first split',()=>{
 const group={...f.group,proposal:null};
 const workspace={eligible:true,active:{current:true},canConfigure:true,organizer:true,catalog:[],members:group.members};
 const organizer=createAppViews({session:f.session,path:'/group',itemWorkspace:workspace}).groupPage(group);
 assert.match(organizer,/data-sheet="itemized-quote-sheet" aria-haspopup="dialog">Propose items &amp; costs/);
 assert.doesNotMatch(organizer,/Review your proposed items/);
 const participant=createAppViews({session:{...f.session,persona:'alex'},path:'/group',itemWorkspace:{...workspace,canConfigure:false,organizer:false}}).groupPage(group);
 assert.doesNotMatch(participant,/>Propose items &amp; costs/);
});

test('ready progression reveals only the valid organizer action; ambiguous or stale progress never enables it',()=>{
 assert.match(views().groupPage(f.ready),/Everyone’s in/);
 assert.match(views().groupPage(f.ready),/data-action="review-finalize"/);
 assert.match(views().groupPage(f.ready),/data-action="review-finalize">Review final purchase/);
 assert.doesNotMatch(views().groupPage(f.ready),/data-action="confirm-finalize"|>Finalize group purchase</);
 for(const state of ['STALE','PAYER_APPROVED','NEEDS_VERIFICATION','ORDER_CREATED']){
  const g=structuredClone(f.approved);g.members[3].commitmentStatus=state;
  for(const html of [views().groupPage(g),views('/waiting').waitingPage(g)]){
   assert.doesNotMatch(html,/Everyone’s in|data-action="review-finalize"/);
   const alex=html.slice(html.indexOf('data-person="alex"'),html.indexOf('</svg>',html.indexOf('data-person="alex"')));
   assert.doesNotMatch(alex,/avatar-check/);
  }
 }
 for(const page of ['groupPage','waitingPage']){
  assert.doesNotMatch(views('/waiting','sarah')[page](f.ready),/data-action="review-finalize"/);
  assert.doesNotMatch(views('/waiting')[page]({...f.ready,autoFinalize:true}),/data-action="review-finalize"/);
 }
});

test('individual review binds its dominant amount and PayPal action to the current commitment, preserving material disclosures',()=>{
 const html=views('/commit').commitPage(f.group,f.ledger);
 assert.match(html,/<h1[^>]*>Your share<\/h1>/);
 assert.ok(html.indexOf('class="commit-amount">$390')<html.indexOf('Group total $1,515'));
 assert.match(html,/Only your \$390 share is being approved/);
 assert.match(html,/data-action="commit-create" data-proposal-id="/);
 assert.match(html,/Continue to PayPal/);
 for(const text of ['No payment approved yet','100% refund by Dec 4','Maximum commitment $390','exact approved ceiling','Each participant’s payment is processed separately.','test money only'])assert.ok(html.includes(text),text);
 assert.doesNotMatch(html,/data-action="confirm-finalize"|data-action="commit-authorize"|<strong>Held, not charged/);
});

test('fresh consent is review-only for decreases, increases and equal-price material changes',()=>{
 for(const previous of [41500,36500,39000]){
  const ledger=structuredClone(f.changed);ledger.history[0].authorizedAmountCents=previous;
  const html=views('/commit').commitPage(f.group,ledger);
  assert.match(html,previous===39000?/Terms changed/:/Price \+ terms changed/);
  assert.match(html,/href="\/commit\?review=commitment" data-nav>Review \$390<\/a>/);
  assert.match(html,/even at a lower price/);assert.match(html,/A previous hold may still exist/);
  assert.match(html,/Dec 1/);assert.match(html,/Dec 4/);
  assert.doesNotMatch(html,/data-action="commit|>Approve|better terms|You’re going|trip booked/);
  if(previous>39000)assert.match(html,/You save \$25/);else assert.doesNotMatch(html,/You save/);
 }
});

test('milestone motion is triggered by the same proposal’s authoritative change, not initial arrival or a new envelope',()=>{
 const before={scope:'group/kelly',path:'/group',proposal:'exact-proposal',people:[{id:'alex',state:'NOT_STARTED'}],links:[],events:[],outcomes:[],prices:[],ready:false};
 const after={...before,people:[{id:'alex',state:'AUTHORIZED'}],ready:true};
 assert.equal(interactionDelta(before,after).ready,true);assert.deepEqual(interactionDelta(before,after).people,['alex']);
 assert.equal(interactionDelta(null,after).ready,false);assert.equal(interactionDelta(after,after).ready,false);
 for(const changed of [{proposal:'new-envelope'},{scope:'other-group/kelly'}])assert.equal(interactionDelta(before,{...after,...changed}).ready,false);
 assert.equal(interactionDelta(before,{...after,path:'/waiting'}).ready,false,'Opening another route must not replay the in-place milestone');
 const source=readFileSync('product-public/app-views.js','utf8');
 assert.match(source,/query\('\.phase-one-room'\)/);assert.match(source,/aria-live="polite" aria-atomic="true"/);
});

test('people connections never mark an ambiguous or stale neighbor complete, and individual status stays available to assistive technology',()=>{
 for(const state of ['NOT_STARTED','PAYER_APPROVED','NEEDS_VERIFICATION','STALE']){
  const group=structuredClone(f.approved);group.members[3].commitmentStatus=state;
  const html=views().groupPage(group);
  assert.match(html,/data-link-from="sarah" data-link-to="alex" class="is-open"/);
  assert.match(html,/data-link-from="kelly" data-link-to="lawrence" class="is-contributed"/);
  assert.match(html,/aria-describedby="contribution-status-kelly"/);
  assert.match(html,/id="contribution-status-kelly" class="person-status is-ready sr-only">✓ Committed/);
  assert.doesNotMatch(html,/class="contribution-merge" viewBox="0 0 400 4"/);
 }
 const ready=views().groupPage(f.ready);
 assert.match(ready,/data-link-from="sarah" data-link-to="alex" class="is-contributed"/);
 assert.match(ready,/data-action="review-finalize"/);
});

test('three-tab navigation keeps Plan reachable inside the group and all exact deep-link routes',()=>{
 const v=views(),html=v.shell(v.groupPage(f.approved)),nav=html.slice(html.indexOf('<nav'),html.indexOf('</nav>'));
 assert.equal((nav.match(/<a /g)??[]).length,3);
 assert.ok(nav.indexOf('>Group</span>')<nav.indexOf('>Activity</span>'));
 assert.ok(nav.indexOf('>Activity</span>')<nav.indexOf('>You</span>'));
 assert.doesNotMatch(nav,/\/proposal|\/groups|\/home/);assert.match(html,/href="\/proposal"/);
 assert.match(views('/proposal').shell('Plan'),/href="\/group" data-nav aria-current="page"/);
});

test('Waiting shares the collective presentation while retaining noninteractive people and its own exact payment sheet',()=>{
 const partial=views('/waiting').waitingPage(f.approved),ready=views('/waiting').waitingPage(f.ready);
 assert.match(partial,/commit-social-room/);assert.match(partial,/aria-label="3 of 4 committed">3 of 4 in/);
 assert.match(partial,/Your share · held, not charged/);assert.match(partial,/Your \$390 share is authorized/);
 assert.match(partial,/data-sheet="detail-payment-details"/);assert.match(partial,/Captured · \$0/);
 assert.doesNotMatch(partial,/data-sheet="person-|data-action="review-finalize"|data-action="confirm-finalize"/);
 assert.match(ready,/data-action="review-finalize">Review final purchase/);
 assert.match(ready,/\$1,515/);assert.doesNotMatch(ready,/>Finalize group purchase<|data-action="confirm-finalize"/);
 for(const html of [partial,ready]){
  assert.match(html,/class="social-field"[^>]*aria-hidden="true" focusable="false"/);
  assert.match(html,/data-link-from="sarah" data-link-to="alex"/);
  assert.match(html,/href="\/proposal" data-nav/);
  assert.match(html,/No purchase is confirmed until all payments are verified/);
 }
});

test('the social presentation preserves unsupported/attention/offer and settlement branches instead of restyling their authority',()=>{
 for(const state of ['PAYER_APPROVED','NEEDS_VERIFICATION','STALE']){
  const g=structuredClone(f.approved);g.members[0].commitmentStatus=state;
  assert.doesNotMatch(views().groupPage(g),/commit-social-room/);
  assert.doesNotMatch(views('/waiting').waitingPage(g),/commit-social-room/);
 }
 assert.doesNotMatch(views().groupPage({...f.approved,captureDetected:true}),/commit-social-room/);
 for(const g of [f.progressing,f.completed,f.recovering])for(const method of ['groupPage','waitingPage'])assert.doesNotMatch(views('/waiting')[method](g),/commit-social-room/);
 for(const g of [f.progressing,f.recovering])assert.doesNotMatch(views('/waiting').waitingPage(g),/social-field/);
 assert.doesNotMatch(views('/waiting').waitingPage(f.approved,'Existing offer review'),/commit-social-room/);
});

test('new participant material carries no consent and never completes an unresolved adjacent edge',()=>{
 const g=structuredClone(f.approved);g.members[2].commitmentStatus='NEEDS_VERIFICATION';
 const html=views('/group','alex').groupPage(g);
 assert.match(html,/data-link-from="lawrence" data-link-to="sarah" class="is-open"/);
 assert.match(html,/data-link-from="sarah" data-link-to="alex" class="is-open"/);
 assert.match(html,/data-person="alex" data-commitment="NOT_STARTED"/);
 assert.match(html,/data-sheet="person-alex"/);assert.match(html,/href="\/commit" data-nav>Review my share/);
 assert.doesNotMatch(html,/Everyone’s in|data-action="review-finalize"|data-action="commit-create"/);
});
