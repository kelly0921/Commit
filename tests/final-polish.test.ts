import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createRentalPreviewServer} from '../src/rentals/preview-server.js';
// @ts-expect-error Browser presentation only
import {canRetainView,loadingPage,createAppViews} from '../product-public/app-views.js';
// @ts-expect-error Fictional, in-memory projections only
import {designFixtures} from '../scripts/design-fixtures.mjs';

test('refresh retention never crosses participant, group or route boundaries',()=>{
 const current={scope:'group-one/kelly',path:'/group'};
 assert.equal(canRetainView(current,{...current}),true);
 for(const next of [{scope:'group-one/sarah',path:'/group'},{scope:'group-two/kelly',path:'/group'},{scope:'group-one/kelly',path:'/you'}])assert.equal(canRetainView(current,next),false);
 assert.equal(canRetainView(null,current),false);
 assert.equal(canRetainView({scope:current.scope,path:'/commit?proposal=old'},{scope:current.scope,path:'/commit?proposal=new'}),false);
});
test('contextual loading presents no financial result or synthetic participant completion',async()=>{
 const f=await designFixtures();
 const loading=loadingPage({knownGroup:f.group.name});
 assert.match(loading,/aria-busy="true"/);assert.match(loading,/Updating your group/);assert.match(loading,/aria-hidden="true"/);
 assert.doesNotMatch(loading,/\$390|AUTHORIZED|Confirmed|data-action=|data-commitment=|of 4 committed|Finalize/);
 const shell=createAppViews({session:f.session,path:'/group'}).shell(loading);
 assert.match(shell,/aria-label="Main navigation"/);assert.match(shell,/Vermont Ski Weekend/);
});
test('loading group titles are escaped without creating an action or displaying private needs',()=>{
 const html=loadingPage({knownGroup:'Friends <script>alert(1)</script>'});
 assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>|data-action=/);
});
test('waiting and checking remain non-success states after the presentation polish',async()=>{
 const f=await designFixtures(),views=createAppViews({session:f.session,path:'/commit'}),ledger=structuredClone(f.ledger);
 ledger.current.state='ORDER_CREATED';ledger.current.reconciliation='CHECKING';
 const pending=views.commitPage(f.group,ledger);
 assert.match(pending,/data-provider-approved="false"/);assert.match(pending,/Approval not confirmed/);assert.doesNotMatch(pending,/<strong>Held, not charged/);
 const waiting=createAppViews({session:f.session,path:'/waiting'}).waitingPage(f.approved);
 assert.match(waiting,/Waiting for Alex/);assert.doesNotMatch(waiting,/data-action="review-finalize"/);
});
test('rental illustrations are exact public assets, with unknown filenames still rejected',async()=>{
 const server=createRentalPreviewServer();server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
  const address=server.address();assert.ok(address&&typeof address!=='string');const origin='http://127.0.0.1:'+address.port;
  for(const name of ['cedar-house','maple-courtyard','birch-place']){
   const response=await fetch(origin+'/images/'+name+'.png');assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'image/png');
   const bytes=new Uint8Array(await response.arrayBuffer());assert.deepEqual([...bytes.slice(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(response.headers.get('set-cookie'),null);
  }
  assert.equal((await fetch(origin+'/images/private.png')).status,404);
 }finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
});
