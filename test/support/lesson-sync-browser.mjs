// Synthetic loopback-only: real UI and outbox, with one delayed IndexedDB read.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {mkdtempSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';import {join,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=process.env.LEARNLOOP_TEST_ROOT;if(!root||!isAbsolute(root))throw Error('Use isolated D test root');mkdirSync(root,{recursive:true});const dataDir=mkdtempSync(join(root,'lesson-sync-'));
const defect=process.argv.includes('--expect-defect'),appRoot=defect?'D:/Codex/LearnLoop/releases/official-private-20261208-0af01e3/app':fileURLToPath(new URL('../..',import.meta.url));
if(defect)assert.equal(JSON.parse(readFileSync(join(appRoot,'release.json'))).sourceCommit,'0af01e374df0724d968f5612e7f21ffb31b81994');
const {createApp}=await import(pathToFileURL(join(appRoot,'server.mjs'))),{readConfig}=await import(pathToFileURL(join(appRoot,'lib/config.mjs'))),app=await createApp({dataDir,config:readConfig({NODE_ENV:'development',LEARNLOOP_AUTH_MODE:'local'})});
await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+app.server.address().port;
 let browser;const errors=[],actions=[];
try{
 let cookie;const post=async(path,body)=>{const response=await fetch(origin+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(body)});if(response.headers.get('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];const result=await response.json();assert(response.ok,JSON.stringify(result));return result;};
 await post('/api/session',{});const definition=JSON.parse(readFileSync(new URL('../../content/spanish-first-conversations/course.json',import.meta.url)));const preview=await post('/api/courses/preview',{definition});await post('/api/courses/publish',{...preview,definition,confirmation:'PUBLISH'});
 const require=createRequire(import.meta.url),{chromium}=require('C:/Users/studi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');browser=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext({viewport:{width:390,height:840}});await context.addInitScript(()=>{
  const original=IDBObjectStore.prototype.get,handler=Object.getOwnPropertyDescriptor(IDBRequest.prototype,'onsuccess');
  IDBObjectStore.prototype.get=function(key){
   const request=original.call(this,key);
   if(window.__holdNextPending&&this.transaction.mode==='readonly'&&String(key).endsWith(':pending')){
    window.__holdNextPending=false;
    Object.defineProperty(request,'onsuccess',{set(fn){handler.set.call(request,event=>{window.__pendingHeld=true;window.__releasePending=()=>{window.__pendingHeld=false;fn.call(request,event);};});},get(){return handler.get.call(request);}});
   }
   return request;
  };
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST'&&r.url()===origin+'/api/action')actions.push(r.postDataJSON());});
 await page.goto(origin);await page.getByRole('button',{name:'Open local library',exact:true}).click();await page.locator('[data-library-subject=spanish], [data-library-subject=language]').click();await page.getByRole('button',{name:'Start course →',exact:true}).click();await page.locator('[data-welcome-continue],[data-read-next]').first().waitFor();if(await page.locator('[data-welcome-continue]').count())await page.locator('[data-welcome-continue]').click();await page.locator('[data-read-next]').waitFor();
 const first=structuredClone(app.getLibrary().lessonSessions.at(-1)),cards=app.getLibrary().items.map(i=>({id:i.id,card:i.card}));assert.equal(first.cursor,0);
 await page.evaluate(()=>{window.__holdNextPending=true;window.dispatchEvent(new Event('focus'));});await page.waitForFunction(()=>window.__pendingHeld===true);
 await page.locator('[data-read-next]').click();
 if(defect){
  await page.getByRole('alert').filter({hasText:'This check is saved on this device, pending sync.'}).waitFor();
 }else{
  await page.waitForFunction(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('learnloop-device');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});const p=await new Promise(resolve=>{const r=db.transaction('kv').objectStore('kv').get('local-owner:pending');r.onsuccess=()=>resolve(r.result||[]);});db.close();return p.some(a=>a.type==='lesson'&&a.command==='check');});
  assert.equal(await page.getByRole('alert').count(),0);
 }
 await page.evaluate(()=>window.__releasePending());
 if(defect){
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.waitForFunction(()=>document.querySelector('.lesson-card h1')?.textContent==='Ready to practise?');
  assert.equal(await page.getByRole('alert').count(),1);assert.equal(app.getLibrary().lessonSessions.at(-1).results[0]?.outcome,'read');assert.equal(app.getLibrary().lessonSessions.at(-1).cursor,0);
  await page.screenshot({path:join(dataDir,'false-sync-warning.png'),fullPage:true});
 }else{
  await page.waitForFunction(()=>document.querySelector('.lesson-card progress')?.value===1);assert.equal(await page.getByRole('alert').count(),0);assert.equal(app.getLibrary().lessonSessions.at(-1).cursor,1);
  assert.equal(actions.filter(a=>a.command==='check').length,1);assert.equal(actions.filter(a=>a.command==='continue').length,1);
  await page.screenshot({path:join(dataDir,'synced-first-reading.png'),fullPage:true});
  // A real connection loss still keeps an explicit, durable pending action.
  const round=app.getLibrary().lessonSessions.at(-1),cursor=round.cursor;
  let failPosts=true,refuseNext=false;
  await page.route(origin+'/api/action',route=>{
   if(failPosts)return route.abort('failed');
   if(refuseNext){refuseNext=false;return route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:'Fictional save refused; review this action.'})});}
   return route.continue();
  });
  const answer=page.locator('[data-read-next],[data-direct-choice]').first();assert(await answer.count());await answer.click();
  await page.getByRole('alert').filter({hasText:'Your progress is saved on this device.'}).waitFor();assert.equal(app.getLibrary().lessonSessions.at(-1).cursor,cursor);assert.equal(app.getLibrary().lessonSessions.at(-1).results[cursor],undefined);
  await page.screenshot({path:join(dataDir,'real-offline-warning.png'),fullPage:true});
  failPosts=false;await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await page.waitForFunction(()=>!document.querySelector('[role=alert]')&&document.querySelector('.feedback-focus'));
  assert(app.getLibrary().lessonSessions.at(-1).results[cursor]);assert.equal(app.getLibrary().lessonSessions.at(-1).cursor,cursor);
  const checks=actions.filter(a=>a.command==='check');assert.equal(checks.length,3);assert.equal(checks[1].id,checks[2].id); // same durable action, exactly one retry
  await page.getByRole('button',{name:'Continue',exact:true}).click();await page.waitForFunction(n=>document.querySelector('.lesson-card progress')?.value===n,cursor+1);
  // A real server refusal stays visible; reconnect does not dismiss unrelated errors.
  refuseNext=true;await page.locator('[data-read-next],[data-direct-choice]').first().click();await page.getByRole('alert').filter({hasText:'Fictional save refused; review this action.'}).waitFor();
  const refresh=page.waitForResponse(r=>r.url()===origin+'/api/state');await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await refresh;assert(await page.getByRole('alert').filter({hasText:'Fictional save refused; review this action.'}).isVisible());
  assert.equal(app.getLibrary().lessonSessions.at(-1).results.length,2);assert.deepEqual(app.getLibrary().items.map(i=>({id:i.id,card:i.card})),cards);
 }
 assert.deepEqual(errors,[]);const result={status:defect?'defect-reproduced':'passed',dataDir,appRoot,scope:'Fictional loopback UI; delayed read only, no injected lesson/outbox writes',roundId:first.id,cursor:app.getLibrary().lessonSessions.at(-1).cursor,actions:actions.map(a=>({id:a.id,command:a.command})),errors};writeFileSync(join(dataDir,'result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{await browser?.close();await new Promise(r=>app.server.close(r));}
