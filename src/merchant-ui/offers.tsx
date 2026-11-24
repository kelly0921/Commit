import React,{useEffect,useState} from 'react';
import type {Transport} from './adapter.js';
import type {MerchantOfferService} from '../merchant/offers.js';
type Offer=ReturnType<MerchantOfferService['view']>;
const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const stayDate=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeZone:'UTC'});
const localTime=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
const packageNames:Record<string,string>={'summit-itemized-stay':'Summit itemized stay','summit-lodge':'Summit Lodge',slopeside:'Slopeside','pine-retreat':'Pine Retreat'};
export function MerchantOfferPanel({transport}:{transport:Transport}){
 const [offers,setOffers]=useState<Offer[]>([]),[review,setReview]=useState<{offer:Offer;confirmationToken:string}|null>(null),[checked,setChecked]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const refresh=async()=>{const res=await fetch('/api/merchant/offers');if(res.ok)setOffers((await res.json()).offers);};
 useEffect(()=>{let live=true;const read=()=>{if(live)void refresh().catch(()=>{});};read();const timer=setInterval(read,3000);return()=>{live=false;clearInterval(timer);};},[]);
 async function open(offer:Offer){setError('');setChecked(false);try{setReview(await transport('/api/merchant/offers/review',{offerId:offer.id}) as {offer:Offer;confirmationToken:string});}catch{setError('This draft needs a fresh valid simulation before publication.');}}
 async function publish(event:React.MouseEvent){if(!event.isTrusted||!checked||!review||busy)return;setBusy(true);setError('');try{await transport('/api/merchant/offers/publish',{offerId:review.offer.id,confirmationToken:review.confirmationToken,confirmExactTerms:true});setReview(null);setChecked(false);await refresh();}catch{setError('Publication was not confirmed. Review the exact draft again; its confirmation may have expired.');}finally{setBusy(false);}}
 const discountLabel=(o:Offer)=>o.eligiblePackageIds.includes('summit-itemized-stay')?'off shared living spaces':'off';
 const details=(o:Offer)=><><p><strong>{o.discountPercent}% {discountLabel(o)} · groups of {o.minimumGroupSize}+</strong><br/>{o.eligiblePackageIds.join(' / ')}<br/>Eligible stays: {o.eligibleStartDate} – {o.eligibleEndDate}<br/>Booking window: {new Date(o.validFrom).toLocaleString()} – {new Date(o.validUntil).toLocaleString()}<br/>Maximum {o.maxRedemptions} group redemptions · {o.redemptions} reserved/consumed</p><p>Scenario estimate in the simulated cohort: <b>{o.impact.newlyFeasibleGroups} newly feasible groups</b> · {money(o.impact.incrementalGmvCents)} modeled incremental GMV · {money(o.impact.incrementalGmvCents)} modeled incremental PayPal TPV · {money(o.impact.discountCostCents)} merchant discount cost. Newly feasible groups were infeasible before and feasible after under all deterministic boundaries. Potential PayPal volume requires replans, fresh consumer approvals and completed checkout.</p></>;
 const revoke=(o:Offer)=><button onClick={async(e:React.MouseEvent)=>{if(!e.isTrusted||!window.confirm('Revoke this offer for new groups? Existing accepted proposals retain their exact terms.'))return;await transport('/api/merchant/offers/revoke',{offerId:o.id,confirmExactTerms:true});await refresh();}}>Revoke for new groups</button>;
 if(review){
  const {offer}=review;
  return <section className="merchant-offers reviewing" aria-label="Merchant offer approval">
   <div className="offers-intro"><h2>Publication review</h2></div>
   {error&&<p role="alert">{error}</p>}
   <div className="offer-confirmation" role="region" aria-labelledby="publish-title">
    <h3 id="publish-title">{offer.discountPercent}% {discountLabel(offer)}</h3>
    <dl className="offer-review-terms">
     <div><dt>Applies to</dt><dd>{offer.eligiblePackageIds.map(id=>packageNames[id]??id).join(', ')}</dd></div>
     <div><dt>Group size</dt><dd>{offer.minimumGroupSize}+ people</dd></div>
     <div><dt>Eligible stays</dt><dd>{stayDate.formatRange(new Date(offer.eligibleStartDate),new Date(offer.eligibleEndDate))}</dd></div>
     <div><dt>Redemption limit</dt><dd>{offer.maxRedemptions} groups</dd></div>
     <div className="offer-review-window"><dt>Offer active (local time)</dt><dd>{localTime.formatRange(new Date(offer.validFrom),new Date(offer.validUntil))}</dd></div>
    </dl>
    <p>Publishing makes these exact terms available for eligible groups to review and accept.</p>
    <details className="offer-review-details">
     <summary>View details</summary>
     <ul><li>Within the discount ceiling</li><li>Meets merchant price and margin floors</li></ul>
     <p>Scenario estimate: {offer.impact.newlyFeasibleGroups} newly feasible groups · {money(offer.impact.incrementalGmvCents)} modeled incremental GMV and PayPal TPV · {money(offer.impact.discountCostCents)} merchant discount cost.</p>
     <p>Published terms are immutable. Revocation blocks new applications and preserves previously applied terms. Each participant still approves their own payment.</p>
    </details>
    <label><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/> I confirm these exact merchant terms for offer version {offer.version}.</label>
    <div className="offer-buttons"><button className="primary" disabled={!checked||busy} onClick={publish}>{busy?'Publishing…':'Publish Offer'}</button><button disabled={busy} onClick={()=>{setReview(null);setChecked(false);}}>Cancel</button></div>
   </div>
  </section>;
 }
 return <section className="merchant-offers overview" aria-label="Merchant offer approval"><div className="offers-intro"><p className="eyebrow">AI prepares. You decide.</p><h2>Group offers</h2><p>Ask the analyst to simulate, then “Draft that offer.” Drafts have no effect on consumer prices.</p></div>{error&&<p role="alert">{error}</p>}{offers.length?<div className="offer-list">{offers.slice(0,4).map(o=><article key={o.id} className={o.status==='DRAFT'?'draft-offer':'published-offer'}><span className="safety-pill">{o.status==='DRAFT'?(o.eligiblePackageIds.includes('summit-itemized-stay')?'Unpublished draft':'AI prepared · unpublished'):o.status} · v{o.version}</span>{o.status==='DRAFT'?<>{details(o)}<button className="primary" onClick={()=>void open(o)}>Review publication</button></>:<><div className="published-summary"><strong>{o.discountPercent}% {discountLabel(o)} · groups of {o.minimumGroupSize}+</strong><span>{o.redemptions} / {o.maxRedemptions} redemptions reserved/consumed</span></div><details className="published-terms"><summary>View exact terms{o.status==='PUBLISHED'?' & offer controls':''}</summary>{details(o)}{o.status==='PUBLISHED'?revoke(o):null}</details></>}</article>)}</div>:<p className="offer-empty">No drafts yet. A simulation is read-only; drafting creates an unpublished offer.</p>}</section>;
}
