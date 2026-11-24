import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulateGroupOffer,merchantSimulationImpact} from '../src/merchant/demand.js';
// @ts-expect-error Isolated existing fixture.
import {designFixtures} from '../scripts/design-fixtures.mjs';
Object.defineProperty(globalThis,'window',{value:{addEventListener(){},matchMedia:()=>({matches:false}),isSecureContext:false},configurable:true});
// @ts-expect-error Actual browser presentation module.
const {youPage}=await import('../product-public/agent-ui.js');
const f=await designFixtures(),prefs={progress:true,recommendations:true,pushEnabled:false,pushConfigured:false};
const render=(mandate:any=null,confirmed=true)=>youPage({...f.own,confirmed},{mandate,organizer:true,autoFinalize:false,timeline:[]},prefs,f.session);
test('You separates boundaries, saved permission and human payment authority without changing form contracts',()=>{
 const html=render();assert.ok(html.indexOf('Your boundaries</h2>')<html.indexOf('What Commit may do</h2>'));
 assert.ok(html.indexOf('What Commit may do</h2>')<html.indexOf('id="payment-authority-heading"'));
 assert.match(html,/Up to \$450/);assert.match(html,/Around \$400/);assert.match(html,/Budget visible only to me/);
 const form=html.match(/<form id="mandate-form"[\s\S]*?<\/form>/)![0];
 for(const name of ['replan','offers','status','confirm'])assert.ok(form.includes('name="'+name+'"'));
 assert.match(form,/required name="confirm"/);assert.match(form,/Save my permission/);assert.match(form,/Changes take effect only after you review and save/);
 assert.doesNotMatch(form,/payment-authority/);assert.match(html,/Always requires me 🔒/);
 assert.match(html,/id="auto-finalize-form"/);assert.match(html,/id="preferences-form"/);assert.match(html,/Notifications &amp; install|Notifications & install/);
});
test('unsaved switch positions never substitute for authoritative saved permission status',()=>{
 for(const [mandate,label] of [[null,'Not enabled'],[{status:'PAUSED',boundariesCurrent:true,allowAutomaticReplan:true},'Coordination paused'],[{status:'ACTIVE',boundariesCurrent:false,allowAutomaticReplan:true},'Fresh permission needed'],[{status:'REVOKED',allowAutomaticReplan:true},'Permission revoked']])assert.ok(render(mandate).includes(label as string));
 const html=render({status:'ACTIVE',boundariesCurrent:true,allowAutomaticReplan:true,allowAutomaticBetterOffers:false,version:2});assert.match(html,/Your permission is active/);assert.match(html,/name="replan" checked/);assert.doesNotMatch(html,/name="offers" checked/);
});
test('unconfirmed boundaries expose no delegation form but retain the human payment gate',()=>{
 const html=render(null,false);assert.doesNotMatch(html,/id="mandate-form"/);assert.match(html,/Confirm your needs before choosing coordination permission/);assert.match(html,/Set my needs/);assert.match(html,/Always requires me 🔒/);
});
test('merchant impact remains returned deterministic scenario data and scoped TPV equals incremental GMV',()=>{
 for(const input of [{discountPercent:8,minimumGroupSize:4},{discountPercent:3,minimumGroupSize:4,cohortIds:['G-001','G-006','G-007']},{discountPercent:0,minimumGroupSize:4}]){
  const result=simulateGroupOffer(input),impact=merchantSimulationImpact(input);assert.equal(impact.modeledIncrementalPaypalTpvCents,impact.modeledIncrementalGmvCents);assert.equal(impact.newlyFeasibleGroups,result.newlyFeasibleGroups);assert.equal(impact.modeledIncrementalGmvCents,result.projectedIncrementalGmvCents);
 }
 const source=readFileSync('src/merchant-ui/studio.tsx','utf8');assert.match(source,/<h1 tabIndex=\{-1\}>Unlockable group demand<\/h1>/);assert.match(source,/createDataEngine\(studioData\(loaded.rows\)\)/);assert.match(source,/onClick=\{reset\}/);
 const impact=readFileSync('src/merchant-ui/impact.tsx','utf8');for(const field of ['newlyFeasibleGroups','beforeFeasibleGroups','afterFeasibleGroups','modeledIncrementalGmvCents','modeledIncrementalPaypalTpvCents','merchantDiscountCostCents'])assert.ok(impact.includes(field));
});
