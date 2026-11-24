import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {previewAllocationAgreement,checkPrivateSpendBoundaries,groupAllocationProjection,participantAllocationProjection,type AllocationAgreementInput,type AllocationSplit} from '../src/product/allocation-agreement.js';

const ids=['a','b','c','d'];
const equal=(participantIds=ids):AllocationSplit=>({kind:'EQUAL',participantIds:[...participantIds]});
const weighted=(weights=[2,2,1,1],participantIds=ids):AllocationSplit=>({kind:'WEIGHTED',unitsLabel:'Proposed private/shared room points',weights:participantIds.map((participantId,i)=>({participantId,units:weights[i]!}))});
function input(total=120000,split=weighted(),participantIds=ids):AllocationAgreementInput{
  return {currency:'USD',quote:{merchantId:'fictional-merchant',quoteId:'synthetic-quote',version:'1',termsHash:'a'.repeat(64)},quotedTotalCents:total,participantIds:[...participantIds],items:[{id:'base',description:'Fictional shared purchase',kind:'ITEM',amountCents:total,split}]};
}
const shares=(p:ReturnType<typeof previewAllocationAgreement>)=>p.shares.map(r=>r.amountCents);
const boundaries=(values=[45000,45000,25000,25000])=>ids.map((participantId,i)=>({participantId,hardMaxCents:values[i]!,confirmed:true}));

test('private versus shared room weights propose 400/400/200/200 without budgets or payment authority',()=>{
  const p=previewAllocationAgreement(input());assert.deepEqual(shares(p),[40000,40000,20000,20000]);
  assert.equal(p.state,'DRAFT_PREVIEW');assert.equal(p.quotedTotalCents,120000);
  assert.equal(p.policyVersion,'allocation-preview-v1');assert.match(p.fingerprint,/^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(p),/authorization|approved|CAPTURED|hardMax|rawNeeds/);
});

test('different usage is represented explicitly rather than assumed to be equal or private rooms',()=>{
  const p=previewAllocationAgreement(input(60000,{kind:'WEIGHTED',unitsLabel:'Agreed person-nights',weights:[{participantId:'a',units:3},{participantId:'b',units:2},{participantId:'c',units:1}]},['a','b','c']));
  assert.deepEqual(shares(p),[30000,20000,10000]);
  assert.equal((p.items[0]!.split as any).unitsLabel,'Agreed person-nights');
});

test('itemized extras, merchant-provided tax, fees and discounts retain their own allocation rules',()=>{
  const request=input();
  request.items.push(
    {id:'cleaning',description:'Shared cleaning fee',kind:'FEE',amountCents:12000,split:equal()},
    {id:'tax',description:'Merchant quoted tax',kind:'TAX',amountCents:6600,split:weighted()},
    {id:'discount',description:'Quoted eligible discount',kind:'DISCOUNT',amountCents:12000,split:weighted()},
    {id:'extra',description:'C only: optional equipment',kind:'ITEM',amountCents:5000,split:equal(['c'])});
  request.quotedTotalCents=131600;
  const p=previewAllocationAgreement(request);assert.deepEqual(shares(p),[41200,41200,27100,22100]);
  assert.equal(p.items.find(i=>i.id==='discount')!.allocations[0]!.amountCents,-4000);
  assert.equal(p.shares[2]!.items.find(i=>i.itemId==='extra')!.amountCents,5000);
});

test('one participant may propose paying an upgrade without silently redistributing the base cost',()=>{
  const request=input(100000,equal());request.quotedTotalCents=110000;
  request.items.push({id:'upgrade',description:'A proposes covering the optional upgrade',kind:'ITEM',amountCents:10000,split:{kind:'EXACT',shares:[{participantId:'a',amountCents:10000}]}});
  const p=previewAllocationAgreement(request);assert.deepEqual(shares(p),[35000,25000,25000,25000]);
  assert.equal(checkPrivateSpendBoundaries(p,boundaries([30000,90000,90000,90000])).withinAllSpendLimits,false);
  assert.deepEqual(shares(p),[35000,25000,25000,25000]);
});

test('custom contribution drafts support non-travel purchases and zero contributors',()=>{
  const people=['a','b','c','d','e'],values=[2000,3000,1000,4000,0];
  const p=previewAllocationAgreement(input(10000,{kind:'EXACT',shares:people.map((participantId,i)=>({participantId,amountCents:values[i]!}))},people));
  assert.deepEqual(shares(p),values);assert.equal(p.participantIds.length,5);
});

test('equal cent remainders use stable participant-ID ties and never lose cents',()=>{
  const p=previewAllocationAgreement(input(10,equal(['c','a','b']),['c','b','a']));
  assert.deepEqual(p.participantIds,['a','b','c']);assert.deepEqual(shares(p),[4,3,3]);
});

test('weighted rounding uses fractional remainders before participant-ID ties',()=>{
  const p=previewAllocationAgreement(input(7,weighted([2,1,1],['a','b','c']),['a','b','c']));
  assert.deepEqual(shares(p),[3,2,2]);
});

test('zero totals remain zero and imply neither an approval nor a supported zero-dollar checkout',()=>{
  const p=previewAllocationAgreement(input(0,equal()));assert.deepEqual(shares(p),[0,0,0,0]);
  assert.equal(checkPrivateSpendBoundaries(p,boundaries([0,0,0,0])).withinAllSpendLimits,true);
  assert.equal(p.state,'DRAFT_PREVIEW');
});

test('large integer-cent multiplication remains exact without floating-point ratio errors',()=>{
  const total=Number.MAX_SAFE_INTEGER,p=previewAllocationAgreement(input(total,weighted([999999,1000000],['a','b']),['a','b']));
  assert.equal(p.shares.reduce((sum,row)=>sum+BigInt(row.amountCents),0n),BigInt(total));
  assert.ok(p.shares.every(r=>Number.isSafeInteger(r.amountCents)));
});

test('quoted total, exact contribution sums, negative net totals and overflow cannot be hand-waved away',()=>{
  const mismatch=input();mismatch.quotedTotalCents++;assert.throws(()=>previewAllocationAgreement(mismatch),/QUOTED_ALLOCATION_TOTAL_MISMATCH/);
  const exact=input(100,{kind:'EXACT',shares:[{participantId:'a',amountCents:99}]});assert.throws(()=>previewAllocationAgreement(exact),/EXACT_ALLOCATION_TOTAL_MISMATCH/);
  const over=input(10,equal());over.items.push({id:'credit',description:'Too much discount',kind:'DISCOUNT',amountCents:11,split:equal()});assert.throws(()=>previewAllocationAgreement(over),/ALLOCATION_TOTAL_OUT_OF_RANGE/);
  const overflow=input(Number.MAX_SAFE_INTEGER,equal());overflow.items.push({id:'fee',description:'Fee',kind:'FEE',amountCents:1,split:equal()});assert.throws(()=>previewAllocationAgreement(overflow),/ALLOCATION_TOTAL_OUT_OF_RANGE/);
});

test('a discount cannot silently produce a negative participant obligation',()=>{
  const request=input(100,equal(['a']),['a','b']);request.quotedTotalCents=50;
  request.items.push({id:'discount',description:'Misallocated credit',kind:'DISCOUNT',amountCents:50,split:equal(['b'])});
  assert.throws(()=>previewAllocationAgreement(request),/NEGATIVE_PARTICIPANT_ALLOCATION/);
});

test('malformed money, currency, identity, unknown rules and private/authority fields are rejected at runtime',()=>{
  const bad:Array<(r:any)=>void>=[r=>r.currency='EUR',r=>r.quotedTotalCents=1.1,r=>r.items[0].amountCents=-1,r=>r.items[0].amountCents=NaN,r=>r.items[0].amountCents=Infinity,r=>r.items[0].amountCents=Number.MAX_SAFE_INTEGER+1,r=>r.quote.termsHash='not-a-binding',r=>r.quote.version='',r=>r.items[0].kind='CASHBACK',r=>r.items[0].split={kind:'AI_FAIRNESS'},r=>r.hardMaxCents=45000,r=>r.rawNeeds='Private reason',r=>r.approved=true,r=>r.items[0].split.score=100,r=>r.items[0].split.weights[0].budget=45000];
  for(const mutate of bad){const request:any=structuredClone(input());mutate(request);assert.throws(()=>previewAllocationAgreement(request));}
});

test('duplicates, missing split rules, unrecognized participants and unreasonable list sizes are blocked',()=>{
  const mutations:Array<(r:any)=>void>=[r=>r.participantIds.push('a'),r=>r.items.push(structuredClone(r.items[0])),r=>r.items[0].split.weights.push({participantId:'a',units:1}),r=>r.items[0].split.weights[0].participantId='outsider',r=>r.items[0].split.weights[0].units=0,r=>r.items[0].split.weights[0].units=0.5,r=>r.items[0].split.weights[0].units=1000001,r=>delete r.items[0].split,r=>r.items[0].split.weights=[],r=>r.participantIds=Array.from({length:51},(_,i)=>'person-'+i),r=>r.items=Array.from({length:101},(_,i)=>({...r.items[0],id:'item-'+i}))];
  for(const mutate of mutations){const request:any=structuredClone(input());mutate(request);assert.throws(()=>previewAllocationAgreement(request));}
});

test('private limits only validate a computed split and never change prices or the fingerprint',()=>{
  const p=previewAllocationAgreement(input()),before=JSON.stringify(p),publicBefore=groupAllocationProjection(p);
  const first=checkPrivateSpendBoundaries(p,boundaries()),second=checkPrivateSpendBoundaries(p,boundaries([1,99999,99999,99999]));
  assert.equal(first.withinAllSpendLimits,true);assert.equal(second.withinAllSpendLimits,false);assert.equal(second.checks[0]!.status,'OVER_LIMIT');
  assert.equal(JSON.stringify(p),before);assert.deepEqual(groupAllocationProjection(p),publicBefore);
});

test('missing or unconfirmed private limits block compatibility even when the draft looks affordable',()=>{
  const p=previewAllocationAgreement(input()),all=boundaries();
  assert.equal(checkPrivateSpendBoundaries(p,all.slice(1)).checks[0]!.status,'MISSING_LIMIT');
  const missing:any=structuredClone(all);missing[0].hardMaxCents=null;assert.equal(checkPrivateSpendBoundaries(p,missing).withinAllSpendLimits,false);
  all[0]!.confirmed=false;assert.equal(checkPrivateSpendBoundaries(p,all).checks[0]!.status,'UNCONFIRMED_LIMIT');
});

test('duplicate/foreign boundaries and additional private fields cannot be passed through as shared policy',()=>{
  const p=previewAllocationAgreement(input());
  assert.throws(()=>checkPrivateSpendBoundaries(p,[...boundaries(),boundaries()[0]]),/DUPLICATE_SPEND_BOUNDARY/);
  assert.throws(()=>checkPrivateSpendBoundaries(p,[{participantId:'outsider',hardMaxCents:500,confirmed:true}]),/UNKNOWN_ALLOCATION_PARTICIPANT/);
  assert.throws(()=>checkPrivateSpendBoundaries(p,[{...boundaries()[0],rawNeeds:'Private'}]),/INVALID_ALLOCATION_FIELDS/);
  assert.throws(()=>checkPrivateSpendBoundaries(p,[{...boundaries()[0],confirmed:'yes'}]),/INVALID_SPEND_BOUNDARY/);
});

test('shared projection contains allocation reasons but no private limits, compatibility flags or private checks',()=>{
  const p=previewAllocationAgreement(input()),privateLimits=[50123,61234,72345,83456];
  const checks=checkPrivateSpendBoundaries(p,boundaries(privateLimits)),group=groupAllocationProjection(p),json=JSON.stringify(group);
  for(const n of privateLimits)assert.ok(!json.includes(String(n)));
  assert.doesNotMatch(json,/hardMax|withinAllSpendLimits|confirmed|OVER_LIMIT|MISSING_LIMIT/);
  assert.deepEqual(group.items[0]!.split,weighted());assert.deepEqual(group.shares.map(r=>r.amountCents),[40000,40000,20000,20000]);
  const own=participantAllocationProjection(p,checks,'a');assert.equal(own.spendBoundary.hardMaxCents,50123);assert.equal(own.share.participantId,'a');
  for(const n of privateLimits.slice(1))assert.ok(!JSON.stringify(own).includes(String(n)));
  assert.throws(()=>participantAllocationProjection(p,checks,'outsider'),/ALLOCATION_PARTICIPANT_REQUIRED/);
});

test('public projection allowlists fields rather than serializing injected private result properties',()=>{
  const original=previewAllocationAgreement(input()),p:any=structuredClone(original);p.rawNeeds='secret';p.checks=boundaries();p.items[0].privateReason='secret';p.items[0].split.rawNeeds='secret';p.items[0].allocations[0].hardMaxCents=12345;
  assert.doesNotMatch(JSON.stringify(groupAllocationProjection(p)),/secret|rawNeeds|privateReason|hardMaxCents/);
});

test('private checks cannot be accidentally reused against a different commercial allocation',()=>{
  const first=previewAllocationAgreement(input()),other=previewAllocationAgreement(input(121000)),checks=checkPrivateSpendBoundaries(first,boundaries());
  assert.throws(()=>participantAllocationProjection(other,checks,'a'),/ALLOCATION_CHECK_BINDING_MISMATCH/);
});

test('equivalent input ordering is canonical, but material agreement changes alter the fingerprint',()=>{
  const first=previewAllocationAgreement(input()),reordered=input();reordered.participantIds.reverse();(reordered.items[0]!.split as any).weights.reverse();
  assert.equal(previewAllocationAgreement(reordered).fingerprint,first.fingerprint);
  const mutations:Array<(r:any)=>void>=[r=>r.quote.version='2',r=>r.quote.merchantId='different',r=>r.quote.quoteId='different',r=>r.quote.termsHash='b'.repeat(64),r=>r.items[0].description='Different benefit',r=>r.items[0].split.unitsLabel='Different agreed units',r=>r.items[0].split.weights[0].units=3,r=>{r.items[0].amountCents++;r.quotedTotalCents++;},r=>{r.participantIds.push('e');}];
  for(const mutate of mutations){const request:any=input();mutate(request);assert.notEqual(previewAllocationAgreement(request).fingerprint,first.fingerprint);}
});

test('previews and projections freeze their nested data while leaving caller inputs unchanged',()=>{
  const request=input(),before=structuredClone(request),p=previewAllocationAgreement(request),group=groupAllocationProjection(p);
  assert.deepEqual(request,before);assert.throws(()=>p.shares[0]!.amountCents=1);assert.throws(()=>p.items[0]!.allocations.push({participantId:'a',amountCents:1}));
  assert.throws(()=>group.quote.version='changed');assert.throws(()=>group.shares[0]!.items[0]!.amountCents=1);
});

test('250 varied group/weight/fee cases conserve every cent and are invariant to private budgets',()=>{
  let seed=81729;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
  for(let i=0;i<250;i++){
    const people=Array.from({length:2+rand()%11},(_,j)=>'p-'+j),weights=people.map(()=>1+rand()%1000),base=1+rand()%10000000,fee=rand()%10000;
    const request=input(base,weighted(weights,people),people);request.items.push({id:'fee',description:'Quoted shared fee',kind:'FEE',amountCents:fee,split:equal(people)});request.quotedTotalCents+=fee;
    const p=previewAllocationAgreement(request),before=JSON.stringify(p);
    assert.equal(p.shares.reduce((sum,r)=>sum+r.amountCents,0),base+fee);
    for(const item of p.items)assert.equal(item.allocations.reduce((sum,r)=>sum+r.amountCents,0),item.amountCents);
    checkPrivateSpendBoundaries(p,people.map(participantId=>({participantId,hardMaxCents:rand()%1000,confirmed:true})));
    assert.equal(JSON.stringify(p),before);assert.ok(p.shares.every(r=>Number.isSafeInteger(r.amountCents)&&r.amountCents>=0));
  }
});

test('allocation CLI calculates local JSON only and labels output as an unapproved preview',()=>{
  const stdout=execFileSync(process.execPath,['--import','tsx','scripts/preview-allocation.mjs','examples/allocation/private-shared-rooms.json'],{encoding:'utf8'});
  const result=JSON.parse(stdout);assert.equal(result.state,'DRAFT_PREVIEW');assert.equal(result.quotedTotalCents,120000);
  assert.deepEqual(result.shares.map((r:any)=>r.amountCents),[40000,40000,20000,20000]);assert.match(result.notice,/not an approval/i);
  const gift=JSON.parse(execFileSync(process.execPath,['--import','tsx','scripts/preview-allocation.mjs','examples/allocation/shared-gift.json'],{encoding:'utf8'}));
  assert.deepEqual(gift.shares.map((r:any)=>r.amountCents),[2000,3000,1000,4000,0]);assert.equal(gift.state,'DRAFT_PREVIEW');
});

test('allocation CLI rejects private input without echoing values or raw JSON errors',()=>{
  const dir=mkdtempSync(join(tmpdir(),'commit-allocation-'));
  try{
    const path=join(dir,'invalid.json');writeFileSync(path,JSON.stringify({...input(),rawNeeds:'do-not-echo-this-private-value'}));
    const result=spawnSync(process.execPath,['--import','tsx','scripts/preview-allocation.mjs',path],{encoding:'utf8'});
    assert.equal(result.status,1);assert.equal(result.stdout,'');assert.match(result.stderr,/INVALID_ALLOCATION_FIELDS/);assert.doesNotMatch(result.stderr,/do-not-echo-this-private-value/);
    writeFileSync(path,'{"private":"do-not-echo-this-private-value"');
    const malformed=spawnSync(process.execPath,['--import','tsx','scripts/preview-allocation.mjs',path],{encoding:'utf8'});
    assert.equal(malformed.status,1);assert.match(malformed.stderr,/INVALID_ALLOCATION_JSON/);assert.doesNotMatch(malformed.stderr,/do-not-echo-this-private-value/);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
