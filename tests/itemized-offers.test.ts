import test from 'node:test';
import assert from 'node:assert/strict';
import {ProductDatabase,type Session,type ProposalRow} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {AuthorityService} from '../src/product/authority.js';
import {OfflineDemoProvider} from '../src/product/ai.js';
import {CommitmentService} from '../src/product/commitments.js';
import {CaptureSagaService} from '../src/product/capture-saga.js';
import {assertItemPaymentCurrent} from '../src/product/itemized-binding.js';
import {STUDIO_STAY_ID,type QuoteConfiguration} from '../src/product/itemized-quote.js';
import {MerchantOfferService} from '../src/merchant/offers.js';
import {merchantDemand,merchantSimulationImpact} from '../src/merchant/demand.js';
import {OfferGateway} from './offer-gateway.js';

function setup(){
  const db=new ProductDatabase(':memory:'),gateway=new OfferGateway();
  const commitments=new CommitmentService(db,gateway,'http://127.0.0.1:3199','MERCHANT');
  const sagas=new CaptureSagaService(db,commitments,gateway);
  const service=new ProductService(db,new OfflineDemoProvider(),'offline-demo',commitments,sagas);
  const authority=new AuthorityService(db),quotes=service.itemizedQuotes,merchant=new MerchantOfferService(db);
  const group=async(label:string,{cap=600,bath=false,template=STUDIO_STAY_ID,split='EQUAL'}={})=>{
    const organizer=db.createSession();
    authority.createFresh(organizer,label,'Make an exact agreement for this fictional group purchase.',label+' Owner');
    const id=db.session(organizer.id)!.group_id!,token=new URL(authority.invite(organizer).invitePath,'http://localhost').searchParams.get('invite')!;
    const people=[organizer,...['Casey','Sam','Reese'].map(name=>{const session=db.createSession();authority.join(session,token,name);return session;})];
    quotes.select(organizer,{templateId:template,baseSourceId:null,confirmSource:true});
    for(const [i,session] of people.entries()){
      const needs=await service.interpret(session,`My hard maximum is $${i===0?cap:600}.${i===0&&bath?' I need a private bathroom.':' I am flexible.'}`);
      service.confirm(session,needs.draftId,needs.parsed);
    }
    const w=quotes.view(organizer),a=w.active!,configuration=a.configuration! as QuoteConfiguration;
    if(split==='EXACT')configuration.sharedSplit={kind:'EXACT',shares:w.members.map(m=>({participantId:m.id,amountCents:10000}))};
    if(split==='WEIGHTED')configuration.sharedSplit={kind:'WEIGHTED',unitsLabel:'Agreed share units',weights:w.members.map((m,i)=>({participantId:m.id,units:i+1}))};
    const input={sourceId:a.id,contextHash:a.contextHash,configuration},preview=quotes.preview(organizer,input);
    quotes.save(organizer,{...input,baseDraftId:preview.baseDraftId,fingerprint:preview.shared!.fingerprint,confirmSharedDraft:true});
    return {id,organizer,people};
  };
  const scenario={discountPercent:8,minimumGroupSize:4,packageIds:[STUDIO_STAY_ID]};
  const draftOffer=(maxRedemptions=20)=>{
    const simulation=merchant.simulate('merchant-local',scenario);
    const draft=merchant.draft('merchant-local',{sourceSimulationId:simulation.simulationId,maxRedemptions});
    return {simulation,draft};
  };
  const publish=(id:string)=>{
    const review=merchant.review('merchant-local',id);
    return merchant.publish('merchant-local',{offerId:id,confirmationToken:review.confirmationToken,confirmExactTerms:true});
  };
  const accept=(session:Session)=>{const d=quotes.view(session).draft!;return quotes.accept(session,{draftId:d.id,fingerprint:d.shared!.fingerprint,confirmAgreement:true});};
  const approve=async(session:Session,proposalId:string)=>{
    await commitments.create(session,proposalId);
    const c=commitments.rows(proposalId).find(c=>c.user_id===db.session(session.id)!.persona)!;
    gateway.orders.get(c.paypal_order_id!)!.status='APPROVED';
    await commitments.reconcileApproval(c.id);
    return commitments.rows(proposalId).find(row=>row.id===c.id)!;
  };
  const request=(session:Session,offerId:string)=>{const w=quotes.view(session);return {offerId,sourceId:w.active!.id,draftId:w.draft!.id,confirmRepricedDraft:true};};
  return {db,gateway,service,quotes,commitments,sagas,merchant,scenario,group,draftOffer,publish,accept,approve,request};
}

test('only the price-blocked cohort becomes newly feasible and the exact repriced terms pay through the fake saga',async()=>{
  const f=setup();
  try{
    const price=await f.group('Price case',{cap:400}),fit=await f.group('Already feasible'),bath=await f.group('Bathroom case',{bath:true});
    const impact=merchantSimulationImpact(f.scenario,f.db),rows=merchantDemand(f.db).filter(r=>r.currentPackageId===STUDIO_STAY_ID);
    assert.deepEqual(rows.map(r=>r.blocker).sort(),['CONFIGURATION','PARTICIPATION','PRICE']);
    for(const g of [price,fit,bath]){
      assert.ok(!JSON.stringify(rows).includes(g.id));
      assert.ok(!JSON.stringify(rows).includes(f.db.session(g.organizer.id)!.persona));
    }
    assert.doesNotMatch(JSON.stringify(rows),/Owner|Casey|privateBathroom|hardMax|unitCost/);
    assert.deepEqual([impact.beforeFeasibleGroups,impact.afterFeasibleGroups,impact.newlyFeasibleGroups],[1,2,1]);
    assert.deepEqual([impact.newlyFeasiblePriceBlockedGroups,impact.stillBlockedByNonPriceGroups],[1,1]);
    assert.deepEqual([impact.modeledIncrementalGmvCents,impact.modeledIncrementalPaypalTpvCents,impact.merchantDiscountCostCents],[136800,136800,3200]);
    assert.equal(f.quotes.view(price.organizer).draft!.own!.spendBoundary.status,'OVER_LIMIT');
    assert.throws(()=>f.accept(price.organizer),/ITEM_OWN_BOUNDARIES_BLOCKED/);
    const {draft,simulation}=f.draftOffer();
    assert.equal(simulation.eligibleGroups,3);
    assert.equal(f.quotes.view(price.organizer).offerOptions.length,0);
    assert.throws(()=>f.merchant.publish('merchant-local',{offerId:draft.id,confirmExactTerms:true}),/EXPLICIT_MERCHANT_CONFIRMATION_REQUIRED/);
    const offer=f.publish(draft.id);
    assert.equal(offer.sourceSimulationId,simulation.simulationId);
    const option=f.quotes.view(price.organizer).offerOptions[0]!;
    assert.deepEqual(option.shares.map(s=>s.afterCents),[39700,39700,28700,28700]);
    assert.deepEqual([option.beforeTotalCents,option.afterTotalCents,option.savingsCents],[140000,136800,3200]);
    const input=f.request(price.organizer,offer.id);
    assert.throws(()=>f.quotes.applyOffer(price.people[1]!,input),/ORGANIZER_ONLY/);
    assert.throws(()=>f.quotes.applyOffer(price.organizer,{...input,confirmRepricedDraft:false}),/ITEM_EXPLICIT_OFFER_REQUIRED/);
    const updated=f.quotes.applyOffer(price.organizer,input),replayed=f.quotes.applyOffer(price.organizer,input);
    assert.equal(updated.draft!.id,replayed.draft!.id);
    assert.equal(f.db.all('SELECT * FROM item_offer_applications').length,1);
    assert.equal(updated.agreement.acceptedCount,0);
    assert.equal(updated.agreement.proposalId,null);
    assert.equal(f.gateway.calls.length,0);
    assert.equal(updated.draft!.own!.spendBoundary.hardMaxCents,40000);
    assert.equal(updated.draft!.own!.spendBoundary.status,'WITHIN_LIMIT');
    assert.equal(f.merchant.view(f.merchant.get(offer.id)).redemptions,1);
    for(const session of price.people.slice(0,3))f.accept(session);
    assert.equal(f.quotes.view(price.organizer).agreement.proposalId,null);
    const proposalId=f.accept(price.people[3]!).agreement.proposalId!;
    const proposal=f.db.get<ProposalRow>('SELECT * FROM proposals WHERE id=?',proposalId)!;
    const verified=assertItemPaymentCurrent(f.db,proposal);
    assert.equal(verified.result.offer!.terms.id,offer.id);
    assert.equal(verified.result.offer!.previousDraftId,input.draftId);
    assert.equal(f.gateway.calls.length,0);
    for(const session of price.people)await f.approve(session,proposalId);
    assert.equal(f.service.group(price.organizer).ready,true);
    assert.ok(!f.gateway.calls.some(c=>c.op==='capture'));
    const saga=await f.sagas.finalize(price.organizer,proposalId);
    assert.equal(saga!.state,'CONFIRMED');
    assert.equal(saga!.capturedCents,136800);
    assert.deepEqual(f.gateway.calls.filter(c=>c.op==='capture').map(c=>c.amount).sort(),['287.00','287.00','397.00','397.00']);
    assert.equal(f.merchant.view(f.merchant.get(offer.id)).redemptions,1);
  }finally{f.db.close();}
});

test('previous acceptances and verified holds stay bound to the old draft and fresh checkout waits for explicit verified cleanup',async()=>{
  const f=setup();
  try{
    const g=await f.group('Accepted case');
    for(const s of g.people)f.accept(s);
    const oldId=f.quotes.view(g.organizer).agreement.proposalId!;
    const authorized=await f.approve(g.organizer,oldId);
    const old=f.quotes.view(g.organizer).draft!;
    const snapshots=f.db.all('SELECT * FROM item_agreement_acceptances WHERE draft_id=? ORDER BY user_id',old.id);
    const {draft}=f.draftOffer(),offer=f.publish(draft.id);
    const beforeCalls=f.gateway.calls.length;
    const changed=f.quotes.applyOffer(g.organizer,f.request(g.organizer,offer.id));
    assert.equal(f.gateway.calls.length,beforeCalls);
    assert.equal(changed.draft!.version,2);
    assert.equal(changed.agreement.acceptedCount,0);
    assert.equal(changed.agreement.cleanupRequired,true);
    assert.equal(f.service.group(g.organizer).proposal,null);
    assert.equal(f.commitments.rows(oldId).find(c=>c.id===authorized.id)!.state,'STALE');
    assert.deepEqual(f.db.all('SELECT * FROM item_agreement_acceptances WHERE draft_id=? ORDER BY user_id',old.id),snapshots);
    assert.throws(()=>f.quotes.accept(g.organizer,{draftId:old.id,fingerprint:old.shared!.fingerprint,confirmAgreement:true}),/ITEM_SOURCE_CHANGED/);
    for(const s of g.people)f.accept(s);
    const next=f.quotes.view(g.organizer).agreement.proposalId!;
    assert.notEqual(next,oldId);
    assert.ok(f.commitments.rows(next).every(c=>c.state==='NOT_STARTED'&&!c.paypal_order_id));
    await assert.rejects(()=>f.commitments.create(g.organizer,next),/STALE_AUTHORIZATION_CLEANUP_REQUIRED/);
    await f.quotes.cleanup(g.organizer,{confirmCleanup:true});
    assert.equal(f.gateway.auths.get(authorized.paypal_authorization_id!)!.status,'VOIDED');
    const oldVerified=f.commitments.rows(oldId).find(c=>c.id===authorized.id)!;
    assert.equal(oldVerified.approved_envelope_json,authorized.approved_envelope_json);
    const fresh=await f.approve(g.organizer,next);
    assert.equal(fresh.authorized_amount_cents,39700);
    assert.notEqual(fresh.paypal_authorization_id,authorized.paypal_authorization_id);
  }finally{f.db.close();}
});

test('the bathroom case cannot apply an 8% offer even when a forged request uses the correct draft and quote IDs',async()=>{
  const f=setup();
  try{
    const g=await f.group('Private bathroom case',{cap:500,bath:true}),{draft,simulation}=f.draftOffer(),offer=f.publish(draft.id);
    assert.equal(simulation.newlyFeasibleGroups,0);
    const w=f.quotes.view(g.organizer);
    assert.equal(w.draft!.own!.spendBoundary.status,'WITHIN_LIMIT');
    assert.equal(w.draft!.own!.requirements.find(r=>r.key==='privateBathroom')?.passed,false);
    assert.equal(w.agreement.canAccept,false);
    assert.deepEqual(w.offerOptions,[]);
    assert.throws(()=>f.quotes.applyOffer(g.organizer,f.request(g.organizer,offer.id)),/ITEM_OFFER_UNAVAILABLE/);
    assert.equal(f.db.all('SELECT * FROM item_offer_applications').length,0);
    assert.equal(f.db.all('SELECT * FROM proposals').length,0);
    assert.equal(f.gateway.calls.length,0);
  }finally{f.db.close();}
});

test('the redemption cap is reserved at organizer application and abandoned drafts release it without a payment call',async()=>{
  const f=setup();
  try{
    const a=await f.group('First reservation'),b=await f.group('Second reservation');
    const {draft}=f.draftOffer(1),offer=f.publish(draft.id),requestB=f.request(b.organizer,offer.id);
    const w=f.quotes.applyOffer(a.organizer,f.request(a.organizer,offer.id));
    assert.equal(f.merchant.view(f.merchant.get(offer.id)).redemptions,1);
    assert.throws(()=>f.quotes.applyOffer(b.organizer,requestB),/ITEM_OFFER_UNAVAILABLE/);
    f.quotes.select(a.organizer,{templateId:STUDIO_STAY_ID,baseSourceId:w.active!.id,confirmSource:true});
    assert.equal(f.merchant.view(f.merchant.get(offer.id)).redemptions,0);
    f.quotes.applyOffer(b.organizer,requestB);
    assert.equal(f.merchant.view(f.merchant.get(offer.id)).redemptions,1);
    assert.equal(f.gateway.calls.length,0);
  }finally{f.db.close();}
});

test('offers do not cross merchant identities or turn exact-dollar splits into weights',async()=>{
  const f=setup();
  try{
    const supported=await f.group('Weighted stay',{split:'WEIGHTED'}),sample=await f.group('Other merchant',{template:'shared-stay'}),
      exact=await f.group('Exact split',{split:'EXACT'}),gift=await f.group('Gift',{template:'shared-gift'});
    const {draft,simulation}=f.draftOffer(),offer=f.publish(draft.id);
    assert.equal(simulation.eligibleGroups,1);
    for(const g of [sample,exact,gift]){
      assert.deepEqual(f.quotes.view(g.organizer).offerOptions,[]);
      assert.throws(()=>f.quotes.applyOffer(g.organizer,f.request(g.organizer,offer.id)),/ITEM_OFFER_UNAVAILABLE/);
    }
    const before=f.quotes.view(supported.organizer).draft!;
    const next=f.quotes.applyOffer(supported.organizer,f.request(supported.organizer,offer.id)).draft!;
    assert.deepEqual(next.configuration,before.configuration);
    assert.equal(next.shared!.quotedTotalCents,136800);
    assert.equal(next.quote.lines.filter(l=>l.id!=='common').map(l=>l.amountCents).join(),before.quote.lines.filter(l=>l.id!=='common').map(l=>l.amountCents).join());
    assert.equal(f.gateway.calls.length,0);
  }finally{f.db.close();}
});

test('a revoked offer blocks new repricing while a previously applied immutable offer remains reviewable',async()=>{
  const f=setup();
  try{
    const a=await f.group('Applied before revoke'),b=await f.group('Revoked before apply');
    const {draft}=f.draftOffer(),offer=f.publish(draft.id),input=f.request(b.organizer,offer.id);
    f.quotes.applyOffer(a.organizer,f.request(a.organizer,offer.id));
    f.merchant.revoke('merchant-local',offer.id,true);
    assert.throws(()=>f.quotes.applyOffer(b.organizer,input),/ITEM_OFFER_UNAVAILABLE/);
    for(const s of a.people)f.accept(s);
    const id=f.quotes.view(a.organizer).agreement.proposalId!;
    assert.equal(assertItemPaymentCurrent(f.db,f.db.get<ProposalRow>('SELECT * FROM proposals WHERE id=?',id)!).result.offer!.terms.id,offer.id);
    assert.equal(f.gateway.calls.length,0);
  }finally{f.db.close();}
});
