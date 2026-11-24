import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error Browser presentation module.
import {createAppViews,paypalApprovalHref} from '../product-public/app-views.js';
// @ts-expect-error In-memory fictional projections, no provider.
import {designFixtures} from '../scripts/design-fixtures.mjs';
const f=await designFixtures();
const view=(extra={})=>createAppViews({session:f.session,path:'/commit',...extra});

test('Needs leads with expression, preserves optional budget entry and separates hard and preferred review amounts',()=>{
 const html=view().constraintsPage({...f.own,statement:''});
 assert.match(html,/What works for you\?/);assert.match(html,/id="interpret-form"/);
 assert.doesNotMatch(html,/name="hardMax"|data-action="commit-create"/);
 const draft={...f.draft,draftId:'synthetic'};
 const review=view({draft}).constraintsPage(f.own);
 assert.match(review,/Draft · review before saving/);
 assert.match(review,/Hard maximum<\/span><strong>Up to \$400/);
 assert.match(review,/Preferred amount<\/span><strong>Around \$350/);
 assert.match(review,/does not approve a payment/);
 const unresolved=view({draft:{...draft,parsed:{...draft.parsed,clarifications:['Clarify your limit.']}}}).constraintsPage(f.own);
 assert.match(unresolved,/type="submit" disabled>Looks right/);
 assert.match(unresolved,/One thing still needs your answer/);assert.match(unresolved,/Edit my needs/);
});

test('Proposal conserves public current allocations and never invents other participants’ alternative shares',()=>{
 const group=structuredClone(f.group),p=group.proposal;
 const other=structuredClone(p.evaluations.find((x:any)=>x.package.id===p.package.id));
 other.package={...other.package,id:'comparison-only',name:'Comparison package'};
 other.totalCents=170000;other.comparisonLabels=['Best Experience'];other.ownAllocation.shareCents=45500;
 for(const x of p.evaluations)x.comparisonLabels=x.comparisonLabels.filter((s:string)=>s!=='Best Experience');
 p.evaluations.push(other);
 const current=view({path:'/proposal'}).proposalPage(group);
 assert.match(current,/Current plan public allocations/);
 for(const amount of ['$390','$395','$335','$1,515'])assert.ok(current.includes(amount));
 assert.ok(current.indexOf('Works for everyone')<current.indexOf('plan-package-context'));
 const alternative=view({path:'/proposal',planSegment:'experience'}).proposalPage(group);
 assert.match(alternative,/Your comparison share/);assert.match(alternative,/\$455/);
 assert.doesNotMatch(alternative,/Current plan public allocations|data-action="choose|data-action="commit-create"/);
 assert.match(alternative,/Each person’s approval stays bound to the current plan/);
 assert.match(alternative,/Unavailable for this group/);
});

test('Share and pending provider presentation retain exact binding and never turn pending into held funds',()=>{
 const share=view().commitPage(f.group,f.ledger);
 assert.match(share,/Only your \$390 share is being approved/);
 assert.match(share,new RegExp('data-proposal-id="'+f.group.proposal.id+'"'));
 assert.ok(share.indexOf('Continue to PayPal')<share.indexOf('Each participant’s package share'));
 const ledger=structuredClone(f.ledger);
 const approvalUrl='https://www.sandbox.paypal.com/checkoutnow?token=EXACT_ORDER';
 Object.assign(ledger.current,{state:'ORDER_CREATED',reconciliation:'CHECKING',orderId:'EXACT_ORDER',approvalUrl});
 for(const context of [{},{path:'/commit/cancel',search:'?token=EXACT_ORDER'},{path:'/commit/return',search:'?token=ANOTHER_ORDER'}]){
  const handoff=view(context).commitPage(f.group,ledger);
  assert.match(handoff,/PayPal approval needed/);
  assert.match(handoff,/<a class="btn full"[^>]+>Continue to PayPal/);
  assert.doesNotMatch(handoff,/Checking your approval|Buyer approved|Held, not charged|data-action="commit-create"/);
 }
 const returned=view({path:'/commit/return',search:'?token=EXACT_ORDER'});
 const neutral=returned.commitPage(f.group,ledger);
 assert.match(neutral,/Checking your approval…/);
 assert.match(neutral,/Return to PayPal/);
 assert.doesNotMatch(neutral,/Buyer approved|Approval received/);
 for(const state of ['PAYER_APPROVED','FAILED']){
  ledger.current.state=state;
  const html=returned.commitPage(f.group,ledger);
  assert.match(html,/Checking your approval…/);assert.match(html,/Not verified/);
  assert.match(html,state==='PAYER_APPROVED'?/Buyer approved/:/Approval not yet confirmed/);
  assert.doesNotMatch(html,/Return to PayPal|Continue to PayPal/);
  assert.doesNotMatch(html,/Held, not charged|data-action="commit-authorize"|>Check PayPal status</);
  assert.match(html,/Approval not confirmed/);
  const unsafe=view().commitPage({...f.group,captureDetected:true},ledger);
  assert.match(unsafe,/An unexpected charge needs review/);
 }
});

test('automatic PayPal navigation only accepts a sandbox approval URL from an awaiting order',()=>{
 const valid='https://www.sandbox.paypal.com/checkoutnow?token=EXACT_ORDER';
 const order={state:'ORDER_CREATED',reconciliation:'CHECKING',approvalUrl:valid};
 assert.equal(paypalApprovalHref(order),valid);
 for(const approvalUrl of ['javascript:alert(1)','http://www.sandbox.paypal.com/','https://www.paypal.com/','https://www.sandbox.paypal.com.example/','https://user@www.sandbox.paypal.com/','https://www.sandbox.paypal.com:444/',''])assert.equal(paypalApprovalHref({...order,approvalUrl}),null);
 assert.equal(paypalApprovalHref({...order,reconciliation:'ATTENTION'}),null);
 assert.equal(paypalApprovalHref({...order,state:'PAYER_APPROVED'}),null);
});

test('Fresh Consent reports material term changes as well as price while leaving actual approval to PayPal',()=>{
 for(const [amount,changeTerms,title] of [[41500,false,'Price changed'],[41500,true,'Price + terms changed'],[39000,true,'Terms changed']] as const){
  const ledger=structuredClone(f.changed),old=ledger.history[0];old.authorizedAmountCents=amount;
  if(!changeTerms)old.envelope.packageTerms=structuredClone(ledger.current.envelope.packageTerms);
  const html=view().commitPage(f.group,ledger);
  assert.ok(html.includes('>'+title+'</h1>'));
  assert.match(html,/>Review \$390<\/a>/);
  assert.doesNotMatch(html,/>Approve|data-action="commit-create"|data-action="commit-authorize"/);
  if(changeTerms)assert.match(html,/Refund deadline/);
 }
});

test('fresh consent yields to the current checkout once the new PayPal order exists',()=>{
 const ledger=structuredClone(f.changed);
 ledger.history[0].state='VOIDED';
 assert.match(view().commitPage(f.group,ledger),/data-phase-two-screen="fresh-consent"/);

 ledger.current.approvalUrl='https://www.sandbox.paypal.com/checkoutnow?token=FRESH_TEST_ORDER';
 for(const state of ['ORDER_CREATED','PAYER_APPROVED']){
  ledger.current.state=state;
  ledger.current.reconciliation='CHECKING';
  const html=view().commitPage(f.group,ledger);
  if(state==='ORDER_CREATED'){
   assert.match(html,/Continue to PayPal/);
   assert.match(html,/href="https:\/\/www\.sandbox\.paypal\.com\/checkoutnow\?token=FRESH_TEST_ORDER"/);
  }else assert.match(html,/Checking your approval/);
  assert.doesNotMatch(html,/data-phase-two-screen="fresh-consent"|Held, not charged|data-action="commit-create"/);
 }
 ledger.current.state='FAILED';
 ledger.current.reconciliation='ATTENTION';
 const failed=view().commitPage(f.group,ledger);
 assert.match(failed,/We need your attention/);
 assert.doesNotMatch(failed,/data-phase-two-screen="fresh-consent"|data-action="commit-create"/);
});
