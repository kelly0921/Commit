import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import type {AddressInfo} from 'node:net';
import {ProductDatabase} from '../src/product/db.js';
import {ProductService} from '../src/product/service.js';
import {OfflineDemoProvider} from '../src/product/ai.js';
import {AuthorityService} from '../src/product/authority.js';
import {invitePreview} from '../src/product/invite-preview.js';
import {createProductServer} from '../src/product/server.js';
// @ts-expect-error Browser presentation module
import {createAppViews,detailSheet} from '../product-public/app-views.js';
// @ts-expect-error Fixture builder with no remote providers
import {designFixtures} from '../scripts/design-fixtures.mjs';
Object.defineProperty(globalThis,'window',{value:{addEventListener(){},matchMedia:()=>({matches:false}),isSecureContext:false},configurable:true});
// @ts-expect-error Browser presentation module
const {youPage,joinPage,startPage}=await import('../product-public/agent-ui.js');
const fixture=await designFixtures();
const view=(path='/group')=>createAppViews({session:fixture.session,path});
function setup(){const db=new ProductDatabase(':memory:'),service=new ProductService(db,new OfflineDemoProvider(),'offline-demo'),s=db.createSession(),a=new AuthorityService(db);a.createFresh(s,'Public group','Ski together on the declared public dates.','Kelly');const result=a.invite(s),token=new URL(result.invitePath,'https://commit.invalid').searchParams.get('invite')!;return {db,service,s,a,token};}
function snapshot(db:ProductDatabase){return db.all<{name:string}>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map(r=>[r.name,db.all('SELECT * FROM "'+r.name+'" ORDER BY rowid')]);}
test('invitation preview whitelists public context and never writes or reveals private/financial capability data',()=>{const {db,token}=setup();try{const before=snapshot(db),p=invitePreview(db,token);assert.deepEqual(Object.keys(p).sort(),['name','organizer','participants','dates','goal','demoIdentity'].sort());assert.equal(p.organizer,'Kelly');assert.equal(p.name,'Public group');assert.deepEqual(p.participants,[{name:'Kelly',initial:'K'}]);assert.deepEqual(p.dates,[{start:'2027-02-12',end:'2027-02-14'}]);assert.doesNotMatch(JSON.stringify(p),/hardMax|preferredMax|constraints|allocations|commitment|paypal|token_hash|group_id|user_id|csrf/i);assert.deepEqual(snapshot(db),before);}finally{db.close();}});
test('invitation preview rejects missing, malformed, foreign, expired and revoked capabilities',()=>{const {db,token}=setup();try{for(const bad of [null,'short','x'.repeat(43)])assert.throws(()=>invitePreview(db,bad),/INVITE_EXPIRED_OR_INVALID/);const h=createHash('sha256').update(token).digest('hex');db.run('UPDATE group_invites SET expires_at=? WHERE token_hash=?','2020-01-01',h);assert.throws(()=>invitePreview(db,token),/INVITE_EXPIRED_OR_INVALID/);db.run('UPDATE group_invites SET expires_at=?,revoked_at=? WHERE token_hash=?','2099-01-01','2026-01-01',h);assert.throws(()=>invitePreview(db,token),/INVITE_EXPIRED_OR_INVALID/);}finally{db.close();}});
test('full invitation rejects preview without exposing membership/payment internals',()=>{const {db,s,token}=setup();try{const gid=db.session(s.id)!.group_id!;db.run('UPDATE group_invites SET max_members=2 WHERE group_id=?',gid);db.run('INSERT INTO group_members VALUES(?,?,?)',gid,'lawrence','MEMBER');assert.throws(()=>invitePreview(db,token),/INVITE_UNAVAILABLE/);}finally{db.close();}});
test('public HTTP preview needs exact capability, returns no-store/no-referrer, and creates no session',async()=>{const {db,service,token}=setup(),server=createProductServer(service);await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));try{const origin='http://127.0.0.1:'+(server.address() as AddressInfo).port,before=snapshot(db);assert.equal((await fetch(origin+'/api/invites/preview')).status,404);const r=await fetch(origin+'/api/invites/preview?invite='+token);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.equal(r.headers.get('set-cookie'),null);assert.equal((await r.json() as any).organizer,'Kelly');assert.deepEqual(snapshot(db),before);}finally{await new Promise<void>(r=>server.close(()=>r()));db.close();}});
test('joined group primary view puts social progress before own amount and financial breakdown in a sheet',()=>{const html=view().groupPage(fixture.approved);assert.ok(html.indexOf('3 of 4 committed')<html.indexOf('Your share'));assert.ok(html.indexOf('Waiting for Alex')<html.indexOf('Your share'));assert.match(html,/person-status is-ready/);assert.match(html,/<dialog[^>]*aria-labelledby/);assert.doesNotMatch(html,/card home-state|Your group, together/);});
test('detail sheet is a native named modal with explicit close and focus target',()=>{const html=detailSheet('terms','Exact terms','<p>Refund conditions</p>');assert.match(html,/aria-haspopup="dialog"/);assert.match(html,/aria-labelledby="terms-title"/);assert.match(html,/data-sheet-close[^>]*autofocus/);assert.match(html,/Refund conditions/);});
test('settings never duplicate preference forms or hide financial authority confirmation',()=>{const html=youPage(fixture.own,{mandate:null,boundaries:{confirmed:true},organizer:true,timeline:[]},{pushEnabled:false,pushConfigured:false,progress:false,recommendations:true},fixture.session);assert.equal((html.match(/id="preferences-form"/g)??[]).length,1);assert.match(html,/Review & save permissions/);assert.match(html,/Switch changes are not saved/);assert.match(html,/I explicitly delegate/);assert.match(html,/Always requires me/);});
test('join presents verified public invitation first and keeps identity an explicit second step',()=>{const html=joinPage({name:'Friends trip',organizer:'Kelly',participants:[{name:'Lawrence',initial:'L'}],dates:[{start:'2027-02-12',end:'2027-02-14'}],goal:'Ski together'});assert.ok(html.indexOf('Kelly invited you')<html.indexOf('name="displayName"'));assert.match(html,/id="join-form" hidden/);assert.match(html,/data-action="join-back"/);assert.doesNotMatch(joinPage(null,true),/join-form|displayName/);});
test('onboarding invite stage offers sharing and return without recreating group or asking identity again',()=>{const html=startPage({inviteStep:true});assert.match(html,/Invite your people/);assert.match(html,/data-action="invite-create"/);assert.match(html,/Go to my group/);assert.doesNotMatch(html,/fresh-form|displayName|<nav/);});
test('pending checkout tells the buyer to approve and then waits for authoritative background reconciliation',()=>{
 const ledger=structuredClone(fixture.ledger);
 Object.assign(ledger.current,{state:'ORDER_CREATED',approvalUrl:'https://www.sandbox.paypal.com/checkoutnow?token=EXACT_ORDER'});
 const checkout=view('/commit').commitPage(fixture.group,ledger);
 assert.match(checkout,/PayPal approval needed/);assert.match(checkout,/Continue to PayPal/);
 assert.match(checkout,/checks your exact approval automatically/);
 ledger.current.state='PAYER_APPROVED';
 const checking=view('/commit').commitPage(fixture.group,ledger);
 assert.match(checking,/Checking your approval/);assert.match(checking,/Your approval is not confirmed yet/);
 for(const html of [checkout,checking])assert.doesNotMatch(html,/data-action="commit-authorize"|data-action="commit-verify"|data-action="refresh-payments"|You’re committed/);
});
