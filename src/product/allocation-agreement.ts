import {createHash} from 'node:crypto';
import {invariant} from './domain.js';

// Nonfinancial draft calculations only. Nothing here creates consent, a proposal or a payment.
export const ALLOCATION_POLICY_VERSION='allocation-preview-v1';
export type QuoteReference={merchantId:string;quoteId:string;version:string;termsHash:string};
export type AllocationSplit=
  | {kind:'EQUAL';participantIds:string[]}
  | {kind:'WEIGHTED';unitsLabel:string;weights:{participantId:string;units:number}[]}
  | {kind:'EXACT';shares:{participantId:string;amountCents:number}[]};
export type AllocationItem={id:string;description:string;kind:'ITEM'|'FEE'|'TAX'|'DISCOUNT';amountCents:number;split:AllocationSplit};
export type AllocationAgreementInput={currency:'USD';quote:QuoteReference;quotedTotalCents:number;participantIds:string[];items:AllocationItem[]};
export type ItemShare={participantId:string;amountCents:number};
export type CalculatedItem=AllocationItem&{allocations:ItemShare[]};
export type ParticipantShare={participantId:string;amountCents:number;items:{itemId:string;amountCents:number}[]};
export type AllocationPreview={state:'DRAFT_PREVIEW';policyVersion:typeof ALLOCATION_POLICY_VERSION;currency:'USD';quote:QuoteReference;quotedTotalCents:number;participantIds:string[];items:CalculatedItem[];shares:ParticipantShare[];fingerprint:string};
export type PrivateSpendBoundary={participantId:string;hardMaxCents:number|null;confirmed:boolean};
export type SpendCheck={participantId:string;amountCents:number;hardMaxCents:number|null;confirmed:boolean;status:'WITHIN_LIMIT'|'OVER_LIMIT'|'MISSING_LIMIT'|'UNCONFIRMED_LIMIT'};
export type PrivateSpendResult={allocationFingerprint:string;withinAllSpendLimits:boolean;checks:SpendCheck[]};

const compare=(a:string,b:string)=>a<b?-1:a>b?1:0;
function record(value:unknown,keys:string[]):Record<string,unknown>{
  invariant(value!==null&&typeof value==='object'&&!Array.isArray(value),'INVALID_ALLOCATION_INPUT');
  const data=value as Record<string,unknown>;
  invariant(keys.every(k=>Object.hasOwn(data,k))&&Object.keys(data).every(k=>keys.includes(k)),'INVALID_ALLOCATION_FIELDS');
  return data;
}
function id(value:unknown):string{
  invariant(typeof value==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/.test(value),'INVALID_ALLOCATION_ID');return value;
}
function label(value:unknown):string{
  invariant(typeof value==='string'&&value.trim().length>0&&value.length<=180,'INVALID_ALLOCATION_LABEL');return value.trim();
}
function amount(value:unknown):number{
  invariant(typeof value==='number'&&Number.isSafeInteger(value)&&value>=0,'INVALID_ALLOCATION_CENTS');return value===0?0:value;
}
function safeCents(value:bigint):number{
  invariant(value>=0n&&value<=BigInt(Number.MAX_SAFE_INTEGER),'ALLOCATION_TOTAL_OUT_OF_RANGE');return Number(value);
}
function list(value:unknown,maximum:number):unknown[]{
  invariant(Array.isArray(value)&&value.length>0&&value.length<=maximum,'INVALID_ALLOCATION_LIST');return value;
}
function uniqueIds(value:unknown):string[]{
  const ids=list(value,50).map(id);invariant(new Set(ids).size===ids.length,'DUPLICATE_ALLOCATION_PARTICIPANT');return ids.sort(compare);
}
function knownParticipant(value:unknown,participants:Set<string>):string{
  const participant=id(value);invariant(participants.has(participant),'UNKNOWN_ALLOCATION_PARTICIPANT');return participant;
}
function splitRule(value:unknown,participants:Set<string>):AllocationSplit{
  invariant(value!==null&&typeof value==='object'&&!Array.isArray(value),'INVALID_ALLOCATION_SPLIT');
  const kind=(value as {kind?:unknown}).kind;
  if(kind==='EQUAL'){
    const data=record(value,['kind','participantIds']),ids=uniqueIds(data.participantIds);
    ids.forEach(p=>knownParticipant(p,participants));return {kind,participantIds:ids};
  }
  if(kind==='WEIGHTED'){
    const data=record(value,['kind','unitsLabel','weights']);
    const weights=list(data.weights,50).map(value=>{
      const row=record(value,['participantId','units']),participantId=knownParticipant(row.participantId,participants);
      invariant(typeof row.units==='number'&&Number.isSafeInteger(row.units)&&row.units>0&&row.units<=1000000,'INVALID_ALLOCATION_WEIGHT');
      return {participantId,units:row.units};
    }).sort((a,b)=>compare(a.participantId,b.participantId));
    invariant(new Set(weights.map(r=>r.participantId)).size===weights.length,'DUPLICATE_ALLOCATION_PARTICIPANT');
    return {kind,unitsLabel:label(data.unitsLabel),weights};
  }
  invariant(kind==='EXACT','UNSUPPORTED_ALLOCATION_SPLIT');
  const data=record(value,['kind','shares']);
  const shares=list(data.shares,50).map(value=>{
    const row=record(value,['participantId','amountCents']);return {participantId:knownParticipant(row.participantId,participants),amountCents:amount(row.amountCents)};
  }).sort((a,b)=>compare(a.participantId,b.participantId));
  invariant(new Set(shares.map(r=>r.participantId)).size===shares.length,'DUPLICATE_ALLOCATION_PARTICIPANT');
  return {kind,shares};
}
function freeze<T>(value:T):T{
  if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;
}
function splitCents(total:number,split:AllocationSplit):ItemShare[]{
  if(split.kind==='EXACT'){
    invariant(split.shares.reduce((sum,row)=>sum+BigInt(row.amountCents),0n)===BigInt(total),'EXACT_ALLOCATION_TOTAL_MISMATCH');
    return split.shares.map(r=>({...r}));
  }
  const weights=split.kind==='EQUAL'?split.participantIds.map(participantId=>({participantId,units:1})):split.weights;
  const denominator=weights.reduce((sum,row)=>sum+BigInt(row.units),0n);
  const rows=weights.map(row=>{
    const numerator=BigInt(total)*BigInt(row.units);
    return {participantId:row.participantId,amountCents:Number(numerator/denominator),remainder:numerator%denominator};
  });
  const remaining=Number(BigInt(total)-rows.reduce((sum,r)=>sum+BigInt(r.amountCents),0n));
  const ranked=[...rows].sort((a,b)=>a.remainder===b.remainder?compare(a.participantId,b.participantId):a.remainder>b.remainder?-1:1);
  for(let i=0;i<remaining;i++)ranked[i]!.amountCents++;
  return rows.map(({participantId,amountCents})=>({participantId,amountCents}));
}

export function previewAllocationAgreement(value:unknown):AllocationPreview{
  const data=record(value,['currency','quote','quotedTotalCents','participantIds','items']);
  invariant(data.currency==='USD','UNSUPPORTED_ALLOCATION_CURRENCY');
  const rawQuote=record(data.quote,['merchantId','quoteId','version','termsHash']);
  invariant(typeof rawQuote.termsHash==='string'&&/^[a-f0-9]{64}$/.test(rawQuote.termsHash),'INVALID_QUOTE_TERMS_HASH');
  const quote={merchantId:id(rawQuote.merchantId),quoteId:id(rawQuote.quoteId),version:id(rawQuote.version),termsHash:rawQuote.termsHash};
  const participantIds=uniqueIds(data.participantIds),participants=new Set(participantIds),quotedTotalCents=amount(data.quotedTotalCents);
  const items:CalculatedItem[]=list(data.items,100).map((value):CalculatedItem=>{
    const row=record(value,['id','description','kind','amountCents','split']);
    invariant(row.kind==='ITEM'||row.kind==='FEE'||row.kind==='TAX'||row.kind==='DISCOUNT','INVALID_ALLOCATION_ITEM_KIND');
    const amountCents=amount(row.amountCents),split=splitRule(row.split,participants),sign=row.kind==='DISCOUNT'?-1:1;
    return {id:id(row.id),description:label(row.description),kind:row.kind,amountCents,split,allocations:splitCents(amountCents,split).map(r=>({...r,amountCents:r.amountCents===0?0:r.amountCents*sign}))};
  }).sort((a,b)=>compare(a.id,b.id));
  invariant(new Set(items.map(r=>r.id)).size===items.length,'DUPLICATE_ALLOCATION_ITEM');
  const netTotal=items.reduce((sum,row)=>sum+BigInt(row.amountCents)*(row.kind==='DISCOUNT'?-1n:1n),0n);
  invariant(safeCents(netTotal)===quotedTotalCents,'QUOTED_ALLOCATION_TOTAL_MISMATCH');
  const shares=participantIds.map(participantId=>{
    const components=items.flatMap(item=>item.allocations.filter(r=>r.participantId===participantId).map(r=>({itemId:item.id,amountCents:r.amountCents})));
    const net=components.reduce((sum,row)=>sum+BigInt(row.amountCents),0n);
    invariant(net>=0n,'NEGATIVE_PARTICIPANT_ALLOCATION');
    return {participantId,amountCents:safeCents(net),items:components};
  });
  invariant(shares.reduce((sum,row)=>sum+BigInt(row.amountCents),0n)===netTotal,'ALLOCATION_CONSERVATION_FAILED');
  const body:Omit<AllocationPreview,'fingerprint'>={state:'DRAFT_PREVIEW',policyVersion:ALLOCATION_POLICY_VERSION,currency:'USD',quote,quotedTotalCents,participantIds,items,shares};
  const fingerprint=createHash('sha256').update(JSON.stringify(body)).digest('hex');
  return freeze({...body,fingerprint});
}

export function checkPrivateSpendBoundaries(preview:AllocationPreview,value:unknown):PrivateSpendResult{
  invariant(Array.isArray(value)&&value.length<=50,'INVALID_SPEND_BOUNDARIES');
  const participants=new Set(preview.participantIds);
  const boundaries=value.map(v=>{
    const row=record(v,['participantId','hardMaxCents','confirmed']),participantId=knownParticipant(row.participantId,participants);
    invariant(typeof row.confirmed==='boolean','INVALID_SPEND_BOUNDARY');
    return {participantId,hardMaxCents:row.hardMaxCents===null?null:amount(row.hardMaxCents),confirmed:row.confirmed};
  });
  invariant(new Set(boundaries.map(r=>r.participantId)).size===boundaries.length,'DUPLICATE_SPEND_BOUNDARY');
  const checks:SpendCheck[]=preview.shares.map(share=>{
    const boundary=boundaries.find(b=>b.participantId===share.participantId),hardMaxCents=boundary?.hardMaxCents??null,confirmed=boundary?.confirmed??false;
    const status=hardMaxCents===null?'MISSING_LIMIT':!confirmed?'UNCONFIRMED_LIMIT':share.amountCents>hardMaxCents?'OVER_LIMIT':'WITHIN_LIMIT';
    return {participantId:share.participantId,amountCents:share.amountCents,hardMaxCents,confirmed,status};
  });
  return freeze({allocationFingerprint:preview.fingerprint,withinAllSpendLimits:checks.every(c=>c.status==='WITHIN_LIMIT'),checks});
}

// Shared agreement facts only: never spread private checks/constraints into this projection.
export function groupAllocationProjection(preview:AllocationPreview){
  return freeze({state:preview.state,policyVersion:preview.policyVersion,currency:preview.currency,fingerprint:preview.fingerprint,
    quote:{merchantId:preview.quote.merchantId,quoteId:preview.quote.quoteId,version:preview.quote.version,termsHash:preview.quote.termsHash},quotedTotalCents:preview.quotedTotalCents,
    items:preview.items.map(item=>({id:item.id,description:item.description,kind:item.kind,amountCents:item.amountCents,split:copySplit(item.split),allocations:item.allocations.map(r=>({participantId:r.participantId,amountCents:r.amountCents}))})),
    shares:preview.shares.map(share=>({participantId:share.participantId,amountCents:share.amountCents,items:share.items.map(r=>({itemId:r.itemId,amountCents:r.amountCents}))}))});
}
function copySplit(split:AllocationSplit):AllocationSplit{
  if(split.kind==='EQUAL')return {kind:split.kind,participantIds:[...split.participantIds]};
  if(split.kind==='WEIGHTED')return {kind:split.kind,unitsLabel:split.unitsLabel,weights:split.weights.map(r=>({participantId:r.participantId,units:r.units}))};
  return {kind:split.kind,shares:split.shares.map(r=>({participantId:r.participantId,amountCents:r.amountCents}))};
}
// The future caller must derive actorId from its authenticated participant session, never a query selector.
export function participantAllocationProjection(preview:AllocationPreview,privateResult:PrivateSpendResult,actorId:string){
  invariant(privateResult.allocationFingerprint===preview.fingerprint,'ALLOCATION_CHECK_BINDING_MISMATCH');
  const share=preview.shares.find(r=>r.participantId===actorId),check=privateResult.checks.find(r=>r.participantId===actorId);
  invariant(share&&check,'ALLOCATION_PARTICIPANT_REQUIRED',403);
  return freeze({state:preview.state,allocationFingerprint:preview.fingerprint,currency:preview.currency,
    share:{participantId:share.participantId,amountCents:share.amountCents,items:share.items.map(r=>({itemId:r.itemId,amountCents:r.amountCents}))},
    spendBoundary:{hardMaxCents:check.hardMaxCents,confirmed:check.confirmed,status:check.status}});
}
