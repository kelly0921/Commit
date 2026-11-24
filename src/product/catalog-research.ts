import {createHash} from 'node:crypto';
import {invariant,money,publicPackage,type MerchantPackage} from './domain.js';
import type {needsPriceGuide} from './needs-guide.js';

export type ResearchGuide=ReturnType<typeof needsPriceGuide>&{unresolvedNeeds?:boolean;contextFingerprint?:string};
export type ResearchFact={id:string;text:string;sourceId:string};
type Topic='INCLUSIONS'|'REFUND'|'QUALITY'|'TERMS'|'LIMITATIONS';
const topics:Topic[]=['INCLUSIONS','REFUND','QUALITY','TERMS','LIMITATIONS'];
function object(value:unknown,keys:string[]):Record<string,unknown>{
 invariant(value!==null&&typeof value==='object'&&!Array.isArray(value),'INVALID_RESEARCH_ARGUMENTS');const row=value as Record<string,unknown>;
 invariant(keys.every(k=>Object.hasOwn(row,k))&&Object.keys(row).every(k=>keys.includes(k)),'INVALID_RESEARCH_ARGUMENTS');return row;
}
function projectedGuide(g:ResearchGuide){
 return {kind:g.kind,revision:g.revision,currency:g.currency,groupSize:g.groupSize,joinedCount:g.joinedCount,fictional:g.fictional,groupFeasibilityVerified:g.groupFeasibilityVerified,minShareCents:g.minShareCents,maxShareCents:g.maxShareCents,rentalsIncluded:g.rentalsIncluded,ownBedIncluded:g.ownBedIncluded,unresolvedNeeds:!!g.unresolvedNeeds,options:g.options.map(o=>({id:o.id,name:o.name,startDate:o.startDate,endDate:o.endDate,minShareCents:o.minShareCents,maxShareCents:o.maxShareCents,components:{sharedCents:o.components.sharedCents,liftCents:o.components.liftCents,rentalCents:o.components.rentalCents,bedCents:o.components.bedCents},rentalPriceCents:o.rentalPriceCents,bedSupplementCents:o.bedSupplementCents,rating:o.rating,reviewCount:o.reviewCount,distanceMinutes:o.distanceMinutes,refundPercent:o.refundPercent,cancelBy:o.cancelBy}))};
}
export function priceContextFingerprint(catalog:MerchantPackage[],guide:ResearchGuide){
 const snapshot={catalog:catalog.map(publicPackage).sort((a,b)=>a.id.localeCompare(b.id)),guide:projectedGuide(guide)};
 return createHash('sha256').update(JSON.stringify(snapshot)).digest('hex');
}
const range=(lo:number,hi:number)=>lo===hi?money(lo):`${money(lo)}–${money(hi)}`;
export class CatalogResearchContext {
 readonly source;
 readonly packageIds:string[];
 private readonly packageNames=new Map<string,string>();
 private readonly facts=new Map<string,ResearchFact>();
 private readonly packageFacts=new Map<string,Map<Topic,string[]>>();
 private readonly guideIds:string[]=[];
 private readonly limitIds:string[]=[];
 private readonly seen=new Set<string>();
 readonly trace:{name:string;packageId?:string|null;topic?:string}[]=[];
 constructor(catalog:MerchantPackage[],guide:ResearchGuide,observedAt=new Date().toISOString()){
  invariant(guide.fictional===true&&guide.groupFeasibilityVerified===false,'RESEARCH_SOURCE_NOT_SUPPORTED');
  invariant(catalog.length<=50&&new Set(catalog.map(p=>p.id)).size===catalog.length&&catalog.every(p=>typeof p.id==='string'&&p.id.length>0&&p.id.length<=100),'INVALID_RESEARCH_CATALOG');
  const fingerprint=priceContextFingerprint(catalog,guide);this.packageIds=catalog.map(p=>p.id).sort();
  this.source=Object.freeze({id:'catalog-'+fingerprint,kind:'FICTIONAL_CATALOG' as const,label:'Fictional merchant catalog',observedAt,contextFingerprint:fingerprint,revision:guide.revision,groupSize:guide.groupSize,joinedCount:guide.joinedCount,unresolvedNeeds:!!guide.unresolvedNeeds,liveInventoryVerified:false,quoteVerified:false,groupFitVerified:false});
  const add=(id:string,text:string)=>{invariant(!this.facts.has(id),'DUPLICATE_RESEARCH_FACT');this.facts.set(id,Object.freeze({id,text,sourceId:this.source.id}));return id;};
  this.guideIds.push(add('guide:scope',`Estimates are for your individual package share and assume ${guide.groupSize} people; ${guide.joinedCount} have joined. They do not confirm a group fit.`));
  this.guideIds.push(add('guide:included','The estimate covers lodging/parking and a lift ticket, plus equipment rentals or an own-bed supplement only when included in your current needs. Transport, unlisted meals and costs outside the listed package are excluded; additional taxes/fees are not represented by this demo catalog.'));
  this.guideIds.push(add('guide:method','Shared lodging and parking use the current equal split; each person pays their own listed add-ons. This guide does not choose a plan or change the allocation rule.'));
  this.guideIds.push(add('guide:range',guide.options.length?`Current catalog estimates range from ${range(guide.minShareCents!,guide.maxShareCents!)} for your share.`:'No catalog estimate passes the quality, merchant and current-person conditions checked in this exploration. This is not a statement about other participants’ private needs.'));
  if(guide.options.length){const first=guide.options[0]!;this.guideIds.push(add('guide:lowest-estimate',`${first.name} has the lowest estimate in this price guide: ${range(first.minShareCents,first.maxShareCents)} for your share. This is not a best-value recommendation for the group.`));}
  const limits:[string,string][]=[
   ['unknown:rooms','Bedroom/bathroom counts, private rooms and participant room assignments are not verified in this catalog. An own-bed supplement does not establish a private room or bathroom.'],
   ['unknown:transport','Flights and car rentals are not included or verified. “Rentals” in this catalog means ski equipment, not a rental car.'],
   ['unknown:booking','No live supplier quote, availability check, date hold or accommodation reservation is provided by this price guide. A payment confirmation would not establish a booking.'],
   ['unknown:group-total','This guide does not establish everyone’s allocations or the group total. Those require the existing group solver and confirmed needs.'],
   ['unknown:privacy','These tools cannot access another participant’s private budget, raw needs, private reasons or payment records.'],
   ['unknown:allocation','Weighted/private-room allocation previews are not enabled in the current purchase flow. A different allocation needs an explicit agreement and a newly reviewed proposal before payment.'],
   ['unknown:refund','Only the listed package cancellation deadline and refund percentage are represented. An unconditional refund or guarantee beyond that deadline is not verified.'],
   ['unknown:coverage','That detail is not verified by the current catalog. Authorized supplier information is needed; this assistant cannot fill in missing facts.'],
   ['scope:authority','Reading these facts does not save needs, select a plan, publish an offer, reserve inventory or approve/capture a payment.']
  ];
  for(const [id,text] of limits)this.limitIds.push(add(id,text));
  for(const pkg of catalog){
   this.packageNames.set(pkg.id,pkg.name);
   const group=new Map<Topic,string[]>(),option=guide.options.find(o=>o.id===pkg.id),prefix=option?'':`${pkg.name} is not in your current estimate comparison. `,base='package:'+encodeURIComponent(pkg.id)+':';
   const put=(topic:Topic,suffix:string,text:string)=>{const id=add(base+suffix,prefix+text);group.set(topic,[...(group.get(topic)??[]),id]);return id;};
   if(option){
    const names={sharedCents:'shared lodging/parking',liftCents:'lift ticket',rentalCents:'equipment rental',bedCents:'own-bed supplement'};
    const components=(Object.keys(names) as (keyof typeof names)[]).filter(k=>option.components[k]>0).map(k=>`${names[k]} ${money(option.components[k])}`).join(' + ');
    this.guideIds.push(put('INCLUSIONS','estimate',`${pkg.name}: estimated individual share ${range(option.minShareCents,option.maxShareCents)} = ${components}. Any one-cent range reflects the incomplete-group split assumption, not a new charge.`));
    put('INCLUSIONS','extras',`${pkg.name}: equipment rental ${money(option.rentalPriceCents)} ${guide.rentalsIncluded?'is included in this estimate':'is not included in this estimate'}; the own-bed supplement ${money(option.bedSupplementCents)} ${guide.ownBedIncluded?'is included':'is not included'}. These are catalog add-ons, not a room assignment.`);
   }
   put('INCLUSIONS','amenities',`${pkg.name} lists these included amenities: ${pkg.quality.includedAmenities.join(', ')||'none declared'}. These are fictional catalog declarations, not a live supplier verification.`);
   put('REFUND','refund',`${pkg.name} lists a ${pkg.terms.refundPercent}% refund for cancellation by ${pkg.terms.cancelBy}. Refund terms beyond that deadline are not verified.`);
   put('QUALITY','quality',`${pkg.name} declares rating ${pkg.quality.rating.toFixed(1)}/5, ${pkg.quality.reviewCount} reviews, accommodation quality ${pkg.quality.accommodationQuality}/5 and ${pkg.distanceMinutes} minutes to the lifts. These are fictional catalog attributes, not an AI quality judgment or group recommendation.`);
   put('TERMS','dates',`${pkg.name} lists dates ${pkg.terms.startDate}–${pkg.terms.endDate} and capacity ${pkg.capacity}. This does not establish current inventory, rooms or a reservation.`);
   group.set('LIMITATIONS',[...this.limitIds]);this.packageFacts.set(pkg.id,group);
  }
  invariant(JSON.stringify([...this.facts.values()]).length<=120000,'RESEARCH_SOURCE_TOO_LARGE');
 }
 get availableFactIds(){return [...this.seen];}
 toolDefinitions(){return [
  {type:'function',name:'read_price_guide',description:'Read deterministic individual-share estimates and component arithmetic, package IDs and scope. No group recommendation or live quote.',parameters:{type:'object',properties:{},required:[],additionalProperties:false},strict:true},
  {type:'function',name:'read_package_facts',description:'Read declared inclusions, refund, quality, listed dates or unknowns for a scoped package. Null packageId reads general catalog limits. No supplier/booking/payment action.',parameters:{type:'object',properties:{packageId:{type:['string','null'],enum:[...this.packageIds,null]},topic:{type:'string',enum:topics}},required:['packageId','topic'],additionalProperties:false},strict:true}
 ];}
 run(name:unknown,args:unknown){
  invariant(this.trace.length<4,'RESEARCH_TOOL_LIMIT');let ids:string[];
  if(name==='read_price_guide'){object(args,[]);ids=this.guideIds;this.trace.push({name});}
  else{
   invariant(name==='read_package_facts','RESEARCH_TOOL_NOT_ALLOWED');const row=object(args,['packageId','topic']);
   invariant(row.packageId===null||typeof row.packageId==='string'&&this.packageIds.includes(row.packageId),'RESEARCH_PACKAGE_NOT_FOUND');invariant(topics.includes(row.topic as Topic),'INVALID_RESEARCH_ARGUMENTS');
   ids=row.packageId===null?(row.topic==='INCLUSIONS'?['guide:included',...this.limitIds]:this.limitIds):(this.packageFacts.get(row.packageId as string)!.get(row.topic as Topic)??[]);
   this.trace.push({name,packageId:row.packageId as string|null,topic:row.topic as string});
  }
  ids=[...new Set([...ids,'unknown:group-total','unknown:coverage','scope:authority'])];ids.forEach(id=>this.seen.add(id));
  return {source:this.source,packages:this.packageIds.map(id=>({id,name:this.packageNames.get(id),estimateAvailable:this.guideIds.includes('package:'+encodeURIComponent(id)+':estimate')})),facts:ids.map(id=>this.facts.get(id)!)};
 }
 render(selection:unknown){
  const row=object(selection,['factIds']);invariant(Array.isArray(row.factIds)&&row.factIds.length>0&&row.factIds.length<=6&&new Set(row.factIds).size===row.factIds.length,'INVALID_RESEARCH_SELECTION');
  invariant(row.factIds.every(id=>typeof id==='string'&&this.seen.has(id)),'UNGROUNDED_RESEARCH_SELECTION');
  return {source:this.source,facts:row.factIds.map(id=>({...this.facts.get(id as string)!})),explorationOnly:true,groupFitVerified:false,bookingVerified:false,commitmentEligible:false};
 }
}
