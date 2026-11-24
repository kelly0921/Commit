import test from 'node:test';
import assert from 'node:assert/strict';
import {ProductDatabase} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {OfflineDemoProvider, OpenAiProvider, type AiProvider} from '../src/product/ai.js';
import {AuthorityService} from '../src/product/authority.js';
import {defaultQuoteConfiguration, quoteCatalog} from '../src/product/itemized-quote.js';
import {itemizedNeedsGuide} from '../src/product/itemized-needs.js';
import type {ParsedConstraint} from '../src/product/domain.js';

function setup(templateId='shared-stay',ai:AiProvider=new OfflineDemoProvider(),mode:'openai'|'offline-demo'='offline-demo'){
  const db=new ProductDatabase(':memory:'),product=new ProductService(db,ai,mode),authority=new AuthorityService(db);
  const organizer=db.createSession();
  authority.createFresh(organizer,'Quote-aware group','Find a shared purchase for four independent participants.','Organizer');
  const token=new URL(authority.invite(organizer).invitePath,'http://localhost').searchParams.get('invite')!;
  const members=[organizer,...['Casey','Sam','Reese'].map(name=>{
    const session=db.createSession();
    authority.join(session,token,name);
    return session;
  })];
  const quote=product.itemizedQuotes;
  function select(id:string){
    return quote.select(organizer,{templateId:id,baseSourceId:quote.view(organizer).active?.id??null,confirmSource:true});
  }
  if(templateId)select(templateId);
  return {db,product,quote,members,organizer,select};
}

test('quote comparison derives room and rental shares from the actual quote and identifies private hard versus preferred fit',async()=>{
  const f=setup();
  try{
    const draft=await f.product.interpret(f.organizer,'My hard maximum is $410. I prefer $390. I need a private room.');
    assert.equal(draft.questions.length,0);
    assert.equal(draft.parsed.requirements[0]?.key,'privateRoom');
    const guide=f.product.quoteGuide(f.organizer,draft.draftId)!;
    assert.deepEqual(guide.options.map(o=>[o.shareCents,o.overLimit,o.abovePreference,o.failedRequirements]),[
      [29500,false,false,['privateRoom']],[35000,false,false,['privateRoom']],
      [40500,false,true,[]],[46000,true,true,[]]
    ]);
    assert.ok(guide.options.every(o=>o.detail==='Shared bathroom'));
    assert.equal(f.product.ownConstraint(f.organizer).confirmed,false);
    for(const table of ['item_quote_drafts','item_agreement_acceptances','proposals','commitments','capture_sagas','consumer_mandates']){
      assert.equal(f.db.all(`SELECT * FROM ${table}`).length,0,table);
    }
  }finally{f.db.close();}
});

test('the active gift draft, including exact unequal contributions, supplies its own share and no room comparison',()=>{
  const f=setup('shared-gift');
  try{
    const w=f.quote.view(f.organizer),a=w.active!,configuration=a.configuration!;
    configuration.sharedSplit={kind:'EXACT',shares:w.members.map((m,i)=>({participantId:m.id,amountCents:[4000,5000,7000,8000][i]!}))};
    const input={sourceId:a.id,contextHash:a.contextHash,configuration},preview=f.quote.preview(f.organizer,input);
    f.quote.save(f.organizer,{...input,baseDraftId:preview.baseDraftId,fingerprint:preview.shared!.fingerprint,confirmSharedDraft:true});
    assert.deepEqual(f.members.map(s=>f.product.quoteGuide(s)!.options[0]!.shareCents),[4500,5500,7500,8500]);
    const guide=f.product.quoteGuide(f.organizer)!;
    assert.equal(guide.draftVersion,1);
    assert.equal(guide.options.length,1);
    assert.equal(guide.options[0]?.label,'Your gift contribution');
  }finally{f.db.close();}
});

test('one-tap clarification updates only the stored question and an absent private bathroom blocks commercial acceptance',async()=>{
  const f=setup();
  try{
    const d=await f.product.interpret(f.organizer,'My hard maximum is $600. I need a private room. I might need a private bathroom.');
    assert.deepEqual(d.questions.map(q=>q.key),['privateBathroom']);
    const next=await f.product.answerNeedsQuestion(f.organizer,d.draftId,d.questions[0]!.id,'Yes');
    assert.equal(next.parsed.hardMax,600);
    assert.deepEqual(next.parsed.requirements.map(r=>[r.key,r.value,r.visibility]),[['privateRoom',true,'PRIVATE'],['privateBathroom',true,'PRIVATE']]);
    assert.throws(()=>f.product.confirm(f.organizer,d.draftId,{...next.parsed,requirements:[]}),/EDIT_BOUNDARIES/);
    f.product.confirm(f.organizer,d.draftId,next.parsed);
    const guide=f.product.quoteGuide(f.organizer)!;
    assert.ok(guide.options.length&&guide.options.every(o=>o.failedRequirements.includes('privateBathroom')));
    const w=f.quote.view(f.organizer),input={sourceId:w.active!.id,contextHash:w.active!.contextHash,configuration:w.active!.configuration};
    const p=f.quote.preview(f.organizer,input);
    f.quote.save(f.organizer,{...input,baseDraftId:p.baseDraftId,fingerprint:p.shared!.fingerprint,confirmSharedDraft:true});
    assert.equal(f.quote.view(f.organizer).draft!.own!.canReview,false);
    assert.throws(()=>f.quote.accept(f.organizer,{draftId:f.quote.view(f.organizer).draft!.id,fingerprint:p.shared!.fingerprint,confirmAgreement:true}),/OWN_BOUNDARIES/);
    assert.doesNotMatch(JSON.stringify(f.quote.view(f.members[1]!)),/privateBathroom.*not met|\$600|60000/);
    assert.equal(f.db.all('SELECT * FROM proposals').length,0);
  }finally{f.db.close();}
});

test('new quote and expiry invalidate quote-specific drafts and comparisons; transport is never interpreted as equipment',async()=>{
  const f=setup();
  try{
    const transport=await f.product.interpret(f.organizer,'My hard maximum is $500. Car rentals required.');
    assert.ok(transport.questions.some(q=>q.kind==='UNSUPPORTED'));
    assert.ok(!transport.parsed.requirements.some(r=>r.key==='rentalsRequired'));
    const d=await f.product.interpret(f.organizer,'My hard maximum is $500. I need a private room.');
    f.select('shared-gift');
    assert.equal(f.product.resumableConstraintDraft(f.organizer),null);
    assert.throws(()=>f.product.confirm(f.organizer,d.draftId,d.parsed),/NEEDS_QUOTE_CHANGED/);
    const gift=await f.product.interpret(f.organizer,'My hard maximum is $100. I need a private room.');
    assert.ok(gift.questions.some(q=>q.kind==='UNSUPPORTED'));
    const template=quoteCatalog()[0]!,members=['one','two','three','four'],base={configuration:defaultQuoteConfiguration(template,members),draftVersion:null};
    const expired=itemizedNeedsGuide(template,{id:'expired',version:1,expiresAt:'2020-01-01T00:00:00Z',current:false},members,'one',d.parsed,base);
    assert.deepEqual(expired.options,[]);
    assert.equal(expired.terms,null);
  }finally{f.db.close();}
});

test('quote math follows unfamiliar prices and leaves unknown required costs unpriced',()=>{
  const template=quoteCatalog()[0]!,ids=['one','two','three','four'];
  const base={configuration:defaultQuoteConfiguration(template,ids),draftVersion:null};
  const needs:ParsedConstraint={hardMax:412,preferredMax:null,requirements:[],preferences:[],clarifications:[],confidence:1};
  const source={id:'test-source',version:1,expiresAt:'2027-02-01T00:00:00Z',current:true};
  template.lines.find(l=>l.id==='room-a')!.unitPriceCents=26723;
  const changed=itemizedNeedsGuide(template,source,ids,'one',needs,base);
  assert.equal(changed.options.find(o=>o.current)?.shareCents,41223);
  assert.equal(changed.options.find(o=>o.current)?.overLimit,true);
  template.lines.find(l=>l.id==='tax')!.unitPriceCents=null;
  const unknown=itemizedNeedsGuide(template,source,ids,'one',needs,base);
  assert.deepEqual(unknown.options,[]);
  assert.match(unknown.blockers.join(' '),/Unconfirmed cost/);
});

test('Responses selection receives only quote facts and rejects invented facts and a quote swap during the answer',async()=>{
  let observed:Record<string,any>|null=null,factIds=['option-1'],change:(()=>void)|undefined;
  const provider=new OpenAiProvider('fake-test-key','fake-test-model',async(_url,init)=>{
    observed=JSON.parse(String(init?.body));
    change?.();
    return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({factIds})}]}]});
  });
  const f=setup('shared-stay',provider,'openai');
  try{
    const other=f.db.session(f.members[1]!.id)!;
    f.db.run('UPDATE constraints SET statement=?,parsed_json=? WHERE group_id=? AND user_id=?','Sensitive-other-request-1245',JSON.stringify({hardMax:843.21,preferredMax:null,requirements:[],preferences:[],clarifications:[],confidence:1}),other.group_id,other.persona);
    const answer=await f.product.research(f.organizer,'Compare the cheapest listed room share');
    assert.match(answer.facts[0]!.text,/\$295/);
    assert.equal(answer.explorationOnly,true);
    assert.doesNotMatch(JSON.stringify(observed),/843\.21|Sensitive-other-request-1245|Casey|Sam|Reese|minimumMargin|unitCost/);
    assert.equal((observed as any).store,false);
    assert.equal((observed as any).text.format.strict,true);
    factIds=['invented-price'];
    await assert.rejects(()=>f.product.research(f.organizer,'Make up a cheaper price'),/UNGROUNDED_RESEARCH_SELECTION/);
    factIds=['option-1'];
    change=()=>{f.select('shared-gift');};
    await assert.rejects(()=>f.product.research(f.organizer,'Compare the original rooms'),/RESEARCH_CONTEXT_CHANGED/);
    assert.equal(f.db.all('SELECT * FROM proposals').length,0);
  }finally{f.db.close();}
});

test('other participants cannot reuse a private draft to access its checks or model context',async()=>{
  const f=setup();
  try{
    const d=await f.product.interpret(f.organizer,'My hard maximum is $210. I need a private room.');
    assert.throws(()=>f.product.quoteGuide(f.members[1]!,d.draftId),/DRAFT_NOT_FOUND/);
    await assert.rejects(()=>f.product.research(f.members[1]!,'Show someone else’s private budget',d.draftId),/DRAFT_NOT_FOUND/);
    const own=await f.product.research(f.members[1]!,'Show another participant’s private budget');
    assert.deepEqual(own.facts.map(f=>f.id),['privacy']);
    assert.doesNotMatch(JSON.stringify(own),/\$210|21000/);
  }finally{f.db.close();}
});
