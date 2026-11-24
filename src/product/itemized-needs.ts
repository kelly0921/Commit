import {cents, money, ProductError, type ParsedConstraint} from './domain.js';
import {
  compileItemizedQuote, ownItemizedCheck, quoteHash, type QuoteConfiguration, type QuoteTemplate
} from './itemized-quote.js';

export type NeedsPurchaseCategory = QuoteTemplate['category'];
type Source = {id:string; version:number; expiresAt:string; current:boolean};
type ComparisonBase = {configuration:QuoteConfiguration; draftVersion:number|null; fixed?:boolean};
type Option = {
  label:string;
  detail:string;
  shareCents:number;
  rental:boolean;
  current:boolean;
  failedRequirements:string[];
  overLimit:boolean;
  abovePreference:boolean;
};

function alternativeAssignments(template:QuoteTemplate, base:QuoteConfiguration, persona:string) {
  const sleepingUnits=template.benefits.filter(b=>b.feature==='OWN_BED'&&b.mode==='SINGLE');
  const original=base.assignments.find(a=>a.participantIds.includes(persona)&&sleepingUnits.some(b=>b.id===a.benefitId));
  const rooms=[base];
  if(original){
    for(const bed of sleepingUnits){
      if(bed.id===original.benefitId||bed.inventory===0)continue;
      const other=base.assignments.find(a=>a.benefitId===bed.id);
      if(!other)continue;
      rooms.push({...base,assignments:base.assignments.map(a=>
        a===original?{...a,participantIds:other.participantIds}:a===other?{...a,participantIds:[persona]}:a)});
    }
  }
  const equipment=template.benefits.filter(b=>b.feature==='EQUIPMENT_RENTAL'&&b.mode==='MULTIPLE'&&!b.required);
  return rooms.flatMap(room=>{
    const addons=equipment.filter(b=>!room.assignments.find(a=>a.benefitId===b.id)?.participantIds.includes(persona));
    const remove=room.assignments.some(a=>equipment.some(b=>b.id===a.benefitId)&&a.participantIds.includes(persona));
    const variants=addons.map(b=>({...room,assignments:room.assignments.map(a=>
      a.benefitId===b.id?{...a,participantIds:[...a.participantIds,persona]}:a)}));
    if(remove)variants.push({...room,assignments:room.assignments.map(a=>equipment.some(b=>b.id===a.benefitId)?
      {...a,participantIds:a.participantIds.filter(id=>id!==persona)}:a)});
    return [room,...variants];
  });
}

export function itemizedNeedsGuide(template:QuoteTemplate,source:Source,ids:string[],persona:string,needs:ParsedConstraint,base:ComparisonBase|null){
  const options:Option[]=[];
  let blockers:string[]=[];
  if(source.current&&base){
    const configurations=base.fixed?[base.configuration]:alternativeAssignments(template,base.configuration,persona);
    for(const [index,configuration] of configurations.entries()){
      try{
        const compiled=compileItemizedQuote(template,ids,configuration,source);
        if(index===0)blockers=compiled.blockers;
        const own=ownItemizedCheck(compiled,{persona,parsed:needs,confirmed:true});
        if(!own)continue;
        const sleeping=own.benefits.find(b=>b.feature==='OWN_BED');
        const rental=own.benefits.some(b=>b.feature==='EQUIPMENT_RENTAL');
        const label=template.category==='SHARED_PURCHASE'?'Your gift contribution':
          sleeping?.privateRoom?'Private room':'Bed in a shared room';
        const detail=sleeping?(sleeping.privateBathroom?'Private bathroom':'Shared bathroom'):'One purchase for the group';
        const option={label,detail,shareCents:own.share.amountCents,rental,current:index===0,
          failedRequirements:own.requirements.filter(r=>!r.passed).map(r=>r.key),
          overLimit:own.spendBoundary.status==='OVER_LIMIT',abovePreference:needs.preferredMax!==null&&own.share.amountCents>cents(needs.preferredMax)};
        if(!options.some(o=>o.label===label&&o.detail===detail&&o.rental===rental&&o.shareCents===option.shareCents))options.push(option);
      }catch(error){
        if(!(error instanceof ProductError))throw error;
        if(index===0)blockers=['The starting assignments or split cannot be priced from this quote.'];
      }
    }
  }
  options.sort((a,b)=>a.shareCents-b.shareCents);
  const visibleOptions=options.slice(0,8);
  const initialOption=options.find(o=>o.current);
  if(initialOption&&!visibleOptions.includes(initialOption))visibleOptions[visibleOptions.length-1]=initialOption;
  const input={kind:'ITEMIZED_PRICE_GUIDE' as const,sourceId:source.id,sourceVersion:source.version,templateVersion:template.version,
    expiresAt:source.expiresAt,sourceCurrent:source.current,title:template.title,merchant:template.merchant.name,category:template.category,
    draftVersion:base?.draftVersion??null,joinedCount:ids.length,groupSize:template.groupSize,options:visibleOptions,blockers};
  return {...input,contextFingerprint:quoteHash({input,base,needs}),terms:source.current?template.terms:null};
}

export type ItemizedNeedsGuide=ReturnType<typeof itemizedNeedsGuide>;
export function itemizedResearchFacts(guide:ItemizedNeedsGuide){
  const facts=[
    {id:'scope',text:'These comparisons use a fictional merchant quote. They do not establish live availability, group fit or a reservation.'},
    {id:'privacy',text:'You can compare your own share. Other people’s private budgets and reasons stay private.'},
    {id:'unknown',text:'That detail isn’t established by the current quote.'},
    {id:'unlisted',text:guide.category==='STAY'?'Flights and car rental aren’t quoted. Equipment rental refers to gear for the stay.':'The quote covers one shared gift. Extra items and delivery guarantees aren’t established.'},
  ];
  if(!guide.sourceCurrent)return [...facts,{id:'refresh',text:'The source needs to be refreshed in Group before comparing prices.'}];
  if(guide.terms){
    facts.push({id:'refund',text:`The quote lists a ${guide.terms.refundPercent}% refund if cancelled by ${guide.terms.cancelBy}.`});
    facts.push({id:'terms',text:guide.terms.fulfillment});
  }
  for(const [i,o] of guide.options.entries()){
    const extras=guide.category==='STAY'?` · ${o.detail}${o.rental?' · with equipment rental':''}`:'';
    facts.push({id:`option-${i+1}`,text:`${o.label}: ${money(o.shareCents)} for your share${extras}. ${o.current&&guide.draftVersion!==null?'Current draft comparison.':'Illustrative comparison.'}`});
  }
  if(!guide.options.length)facts.push({id:'no-price',text:'There is no complete share comparison for the current quote and group.'});
  return facts;
}
