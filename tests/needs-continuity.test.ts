import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type {AddressInfo} from 'node:net';
import {ProductDatabase} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {OfflineDemoProvider} from '../src/product/ai.js';
import {createProductServer} from '../src/product/server.js';

function setup(path=':memory:'){
  const db=new ProductDatabase(path),ai=new OfflineDemoProvider(),service=new ProductService(db,ai,'offline-demo'),session=db.createSession();
  service.create(session,'Needs continuity','Find a shared purchase for four friends.',true);
  return {db,ai,service,session};
}
function snapshot(db:ProductDatabase){
  return Object.fromEntries(db.all<{name:string}>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map(t=>[t.name,db.all(`SELECT * FROM ${t.name} ORDER BY rowid`)]));
}

test('resume restores the exact private draft without confirming, calling AI or changing any saved state',async()=>{
  const f=setup();try{
    const own=f.service.ownConstraint(f.session),draft=await f.service.interpret(f.session,'My hard max is $450 and I need rentals.');
    const before=snapshot(f.db);f.ai.interpret=async()=>{throw Error('Resuming must not call AI');};
    const restored=f.service.resumableConstraintDraft(f.session)!;
    assert.equal(restored.draftId,draft.draftId);assert.deepEqual(restored.parsed,draft.parsed);
    assert.equal(restored.parsed.hardMax,450);assert.equal(restored.parsed.requirements[0]!.key,'rentalsRequired');
    assert.ok(restored.parsed.requirements.every(r=>r.visibility==='PRIVATE'));
    assert.equal(restored.source,'OFFLINE_DEMO');assert.equal(restored.revision,draft.revision);
    assert.equal(restored.statement,'My hard max is $450 and I need rentals.');
    assert.ok(Date.parse(restored.expiresAt)>Date.now());
    assert.deepEqual(f.service.ownConstraint(f.session),own);assert.deepEqual(snapshot(f.db),before);
  }finally{f.db.close();}
});

test('latest current draft wins; expired, future and changed-proposal drafts are not resumed',async()=>{
  const f=setup();try{
    assert.equal(f.service.resumableConstraintDraft(f.session),null);
    const first=await f.service.interpret(f.session,'My hard max is $400.');
    f.db.run('UPDATE constraint_drafts SET created_at=? WHERE id=?',new Date(Date.now()-1000).toISOString(),first.draftId);
    const second=await f.service.interpret(f.session,'My hard max is $450 and I need rentals.');
    assert.equal(f.service.resumableConstraintDraft(f.session)!.draftId,second.draftId);
    f.db.run('UPDATE constraint_drafts SET created_at=?',new Date(Date.now()+60000).toISOString());
    assert.equal(f.service.resumableConstraintDraft(f.session),null);
    f.db.run('UPDATE constraint_drafts SET created_at=?',new Date(Date.now()-600001).toISOString());
    assert.equal(f.service.resumableConstraintDraft(f.session),null);
    f.db.run('UPDATE constraint_drafts SET created_at=?',new Date().toISOString());
    f.db.run('UPDATE purchase_goals SET revision=revision+1');
    assert.equal(f.service.resumableConstraintDraft(f.session),null);
  }finally{f.db.close();}
});

test('resume is restricted to the current participant and group, including merchant exclusion',async()=>{
  const f=setup();try{
    await f.service.interpret(f.session,'My hard max is $523 and I need rentals.');
    const group=f.db.session(f.session.id)!.group_id,other=f.db.createSession();
    f.db.run('UPDATE demo_sessions SET group_id=?,persona=? WHERE id=?',group,'lawrence',other.id);
    assert.equal(f.service.resumableConstraintDraft(other),null);
    assert.doesNotMatch(JSON.stringify(f.service.group(other)),/523|rentalsRequired.*PRIVATE/);
    f.service.switchPersona(f.session,'merchant');assert.throws(()=>f.service.resumableConstraintDraft(f.session),/PARTICIPANT_ONLY/);
    f.service.switchPersona(f.session,'kelly');
    f.service.create(f.session,'Independent group','Find a different shared purchase for friends.',true);
    assert.equal(f.service.resumableConstraintDraft(f.session),null);
  }finally{f.db.close();}
});

test('an unresolved restored draft stays blocked and cannot discard its clarification on confirmation',async()=>{
  const f=setup();try{
    await f.service.interpret(f.session,'My hard max is $450 and I need a helicopter transfer.');
    const restored=f.service.resumableConstraintDraft(f.session)!,before=snapshot(f.db);
    assert.ok(restored.parsed.clarifications.length);
    assert.throws(()=>f.service.confirm(f.session,restored.draftId,{...restored.parsed,clarifications:[]}),/CLARIFY_BEFORE_CONFIRMING/);
    assert.deepEqual(snapshot(f.db),before);
  }finally{f.db.close();}
});

test('only explicit confirmation saves a restored draft and prevents it from being resumed again',async()=>{
  const f=setup();try{
    await f.service.interpret(f.session,'My hard max is $450 and I need rentals.');
    const restored=f.service.resumableConstraintDraft(f.session)!;
    const result=f.service.confirm(f.session,restored.draftId,restored.parsed);
    assert.equal(result.confirmed,true);assert.equal(result.parsed.hardMax,450);
    assert.equal(f.service.resumableConstraintDraft(f.session),null);
    assert.equal(f.db.all('SELECT * FROM commitments').length,0);
    assert.equal(f.db.all('SELECT * FROM proposals').length,0);
    assert.equal(f.db.all('SELECT * FROM consumer_mandates').length,0);
  }finally{f.db.close();}
});

test('private draft continuity survives process/database reopening without new interpretation',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'commit-needs-continuity-')),path=join(dir,'staging.sqlite');
  let f:ReturnType<typeof setup>|undefined;
  try{
    f=setup(path);const sessionId=f.session.id,draft=await f.service.interpret(f.session,'My hard max is $450 and I need rentals.');
    f.db.close();f=undefined;
    const db=new ProductDatabase(path);
    try{
      const ai=new OfflineDemoProvider();ai.interpret=async()=>{throw Error('No new AI call after restart');};
      const service=new ProductService(db,ai,'offline-demo'),session=db.session(sessionId)!;
      assert.equal(service.resumableConstraintDraft(session)!.draftId,draft.draftId);
      assert.equal(service.resumableConstraintDraft(session)!.parsed.hardMax,450);
    }finally{db.close();}
  }finally{f?.db.close();rmSync(dir,{recursive:true,force:true});}
});

test('HTTP draft resume is opt-in, uncached, session protected and ignores foreign identity selectors',async()=>{
  const f=setup(),server=createProductServer(f.service);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+(server.address() as AddressInfo).port;
  try{
    await f.service.interpret(f.session,'My hard max is $523 and I need rentals.');
    assert.equal((await fetch(origin+'/api/constraints/me?resume=1')).status,401);
    const headers={cookie:'commit_demo='+f.session.id},before=snapshot(f.db);
    const plain=await fetch(origin+'/api/constraints/me',{headers});assert.equal(Object.hasOwn(await plain.json() as object,'resumeDraft'),false);
    const response=await fetch(origin+'/api/constraints/me?resume=1',{headers});
    assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(response.status,200);
    assert.equal((await response.json() as any).resumeDraft.parsed.hardMax,523);
    assert.deepEqual(snapshot(f.db),before);
    const other=f.db.createSession();f.db.run('UPDATE demo_sessions SET group_id=?,persona=? WHERE id=?',f.db.session(f.session.id)!.group_id,'lawrence',other.id);
    const foreign=await fetch(origin+'/api/constraints/me?resume=1&persona=kelly&userId=kelly',{headers:{cookie:'commit_demo='+other.id}});
    const projection=await foreign.json() as any;assert.equal(projection.resumeDraft,null);assert.doesNotMatch(JSON.stringify(projection),/523/);
    f.service.switchPersona(f.session,'merchant');assert.equal((await fetch(origin+'/api/constraints/me?resume=1',{headers})).status,403);
  }finally{await new Promise<void>(r=>server.close(()=>r()));f.db.close();}
});
