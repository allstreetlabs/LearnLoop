import test from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,mkdirSync} from 'node:fs';import {join} from 'node:path';import {tmpdir} from 'node:os';import {randomUUID} from 'node:crypto';
import {createApp} from '../server.mjs';import {readConfig} from '../lib/config.mjs';import {hash} from '../lib/domain.mjs';
test('action receipt is exact, authenticated, owner-scoped and read-only; incomplete or malformed lookup is refused',async()=>{
 const root=process.env.LEARNLOOP_TEST_ROOT||tmpdir();mkdirSync(root,{recursive:true});const dataDir=mkdtempSync(join(root,'action-receipts-')),app=await createApp({dataDir,config:readConfig({LEARNLOOP_AUTH_MODE:'local'})});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+app.server.address().port;
 const request=async(path,{body,cookie}={})=>{const response=await fetch(origin+path,{method:body?'POST':'GET',headers:{Origin:origin,...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:response.status,body:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};};
 try{
  const first=await request('/api/session',{body:{}}),second=await request('/api/session',{body:{createName:'Fictional receipt outsider'}}),lib=first.body.library,item=lib.items[0];
  const action={id:randomUUID(),epoch:lib.epoch,ownerId:lib.ownerId,device:'fictional-receipt-device',type:'review',itemId:item.id,version:item.version,contentRevision:item.revisions.at(-1).revision};assert.equal((await request('/api/action',{body:action,cookie:first.cookie})).status,200);
  const before=structuredClone(app.getLibrary(lib.ownerId)),query='/api/state?receiptEpoch='+action.epoch+'&receiptId='+action.id;
  assert.equal((await request(query)).status,401);
  const accepted=await request(query,{cookie:first.cookie});assert.equal(accepted.status,200);assert.deepEqual(accepted.body.actionReceipt,{epoch:action.epoch,id:action.id,accepted:true,requestHash:hash(action)});
  const outsider=await request(query+'&ownerId='+lib.ownerId,{cookie:second.cookie});assert.equal(outsider.status,200);assert.equal(outsider.body.library.ownerId,second.body.library.ownerId);assert.deepEqual(outsider.body.actionReceipt,{epoch:action.epoch,id:action.id,accepted:false,requestHash:null});
  const unknownId=randomUUID();assert.deepEqual((await request('/api/state?receiptEpoch='+action.epoch+'&receiptId='+unknownId,{cookie:first.cookie})).body.actionReceipt,{epoch:action.epoch,id:unknownId,accepted:false,requestHash:null});
  for(const suffix of ['receiptId='+action.id,'receiptEpoch='+action.epoch,'receiptEpoch='+action.epoch+'&receiptId=%27%20OR%201%3D1','receiptEpoch='+action.epoch+'&receiptId='+('x'.repeat(101))])assert.equal((await request('/api/state?'+suffix,{cookie:first.cookie})).status,400);
  assert.deepEqual(app.getLibrary(lib.ownerId),before);assert.equal((await request('/api/state',{cookie:first.cookie})).body.actionReceipt,undefined);
 }finally{await new Promise(r=>app.server.close(r));}
});
