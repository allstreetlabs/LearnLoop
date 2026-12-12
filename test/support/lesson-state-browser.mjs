// Normal synthetic UI, real delayed snapshots/other-tab sends. No production URL.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {mkdtempSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';import {join,isAbsolute} from 'node:path';
import {createApp} from '../../server.mjs';import {readConfig} from '../../lib/config.mjs';
const root=process.env.LEARNLOOP_TEST_ROOT;if(!root||!isAbsolute(root))throw Error('Use isolated D root');mkdirSync(root,{recursive:true});
const {chromium}=createRequire(import.meta.url)('C:/Users/studi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),browser=await chromium.launch({channel:'chrome',headless:true}),checks=[];
async function fixture(name){
 const dataDir=mkdtempSync(join(root,'lesson-state-'+name+'-')),app=await createApp({dataDir,config:readConfig({LEARNLOOP_AUTH_MODE:'local'})});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+app.server.address().port;let cookie;
 const api=async(path,body)=>{const r=await fetch(origin+path,{method:body?'POST':'GET',headers:{Origin:origin,...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];const value=await r.json();assert(r.ok,JSON.stringify(value));return value;};
 await api('/api/session',{});const definition=JSON.parse(readFileSync(new URL('../../content/spanish-first-conversations/course.json',import.meta.url))),preview=await api('/api/courses/preview',{definition});await api('/api/courses/publish',{...preview,definition,confirmation:'PUBLISH'});
 const context=await browser.newContext({viewport:{width:320,height:650}}),page=await context.newPage(),errors=[],actions=[];context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));page.on('pageerror',e=>errors.push(e.message));context.on('request',r=>{if(r.url()===origin+'/api/action'&&r.method()==='POST')actions.push(r.postDataJSON());});
 await page.goto(origin);await page.getByRole('button',{name:'Open local library',exact:true}).click();await page.locator('[data-library-subject=spanish], [data-library-subject=language]').click();await page.getByRole('button',{name:'Start course →',exact:true}).click();await page.locator('[data-welcome-continue],[data-read-next]').first().waitFor();if(await page.locator('[data-welcome-continue]').count())await page.locator('[data-welcome-continue]').click();await page.locator('[data-read-next]').waitFor();
 const round=()=>app.getLibrary().lessonSessions.at(-1),close=async()=>{assert.deepEqual(errors,[]);await context.close();await new Promise(r=>app.server.close(r));};
 return {name,dataDir,app,origin,api,context,page,round,actions,definition,close};
}
async function delayedSnapshot(f){let release,seen,once=true;const gate=new Promise(r=>release=r),held=new Promise(r=>seen=r);await f.page.route(f.origin+'/api/state*',async route=>{if(!once)return route.continue();once=false;const response=await route.fetch();seen();await gate;await route.fulfill({response});});await f.page.evaluate(()=>window.dispatchEvent(new Event('focus')));await held;return async()=>{const response=f.page.waitForResponse(r=>new URL(r.url()).pathname==='/api/state');release();await response;await f.page.waitForTimeout(150);};}
async function cacheEpoch(page){return page.evaluate(async()=>{const db=await new Promise(r=>{const q=indexedDB.open('learnloop-device');q.onsuccess=()=>r(q.result);});const lib=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get('local-owner:library');q.onsuccess=()=>r(q.result);});db.close();return lib?.epoch;});}
try{
 {
  const f=await fixture('snapshot');try{
   const release=await delayedSnapshot(f);await f.page.locator('[data-read-next]').click();await f.page.waitForFunction(()=>document.querySelector('.lesson-card progress')?.value===1);await release();assert.equal(await f.page.locator('.lesson-card progress').getAttribute('value'),'1');
   await f.page.locator('[data-direct-choice]').first().click();await f.page.locator('.feedback-focus').waitFor();assert.equal(await f.page.getByRole('alert').count(),0);assert.equal(f.actions.at(-1).sessionVersion,3);assert.equal(f.round().results.length,2);
   await f.page.screenshot({path:join(f.dataDir,'late-snapshot.png'),fullPage:true});checks.push({name:f.name,status:'passed',dataDir:f.dataDir});
  }finally{await f.close();}
 }
 for(const mode of ['accepted','rejected','wrong-receipt']){
  const f=await fixture(mode);try{
   await f.page.locator('[data-read-next]').click();await f.page.locator('[data-direct-choice]').first().waitFor();const answer=await f.page.locator('[data-direct-choice]').first().innerText();let offline=true;
   await f.page.route(f.origin+'/api/action',r=>offline?r.abort('failed'):r.continue());await f.page.locator('[data-direct-choice]').first().click();await f.page.getByRole('alert').filter({hasText:'Reconnect to sync'}).waitFor();
   if(mode==='wrong-receipt')await f.page.route(f.origin+'/api/state*',async route=>{const response=await route.fetch(),body=await response.json();if(body.actionReceipt)body.actionReceipt.requestHash='0'.repeat(64);await route.fulfill({response,json:body});});
   const other=await f.context.newPage();if(mode==='rejected')await other.route(f.origin+'/api/action',r=>r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:'Fictional other-tab refusal.'})}));await other.goto(f.origin);
   if(mode==='rejected')await other.getByRole('alert').filter({hasText:'Fictional other-tab refusal.'}).waitFor();else await f.page.waitForFunction(async()=>{const db=await new Promise(r=>{const q=indexedDB.open('learnloop-device');q.onsuccess=()=>r(q.result);});const lib=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get('local-owner:library');q.onsuccess=()=>r(q.result);});const pending=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get('local-owner:pending');q.onsuccess=()=>r(q.result||[]);});db.close();return lib?.lessonSessions?.at(-1)?.results.length===2&&pending.length===0;});
   offline=mode==='wrong-receipt';const refresh=f.page.waitForResponse(r=>new URL(r.url()).pathname==='/api/state');await f.page.evaluate(()=>window.dispatchEvent(new Event('online')));await refresh;
   if(mode==='accepted'){await f.page.waitForFunction(()=>!document.querySelector('[role=alert]')&&document.querySelector('.feedback-focus'));assert((await f.page.locator('.lesson-card').innerText()).includes(answer));assert.equal(f.round().results.length,2);}
   else if(mode==='rejected'){await f.page.getByRole('alert').filter({hasText:'Fictional other-tab refusal.'}).waitFor();assert.equal(f.round().results.length,1);}
   else {await f.page.locator('.feedback-focus').waitFor();assert(await f.page.getByRole('alert').filter({hasText:'Reconnect to sync'}).isVisible());}
   await f.page.screenshot({path:join(f.dataDir,'other-tab-'+mode+'.png'),fullPage:true});checks.push({name:mode,status:'passed',dataDir:f.dataDir});
  }finally{await f.close();}
 }
 {
  const f=await fixture('restore');try{
   const oldEpoch=f.app.getLibrary().epoch,release=await delayedSnapshot(f),file=await f.api('/api/backup'),preview=await f.api('/api/preview',{file,mode:'restore'}),restored=await f.api('/api/restore',{...preview,file,mode:'restore',confirmation:'RESTORE'});assert.notEqual(restored.library.epoch,oldEpoch);
   const update=f.page.waitForResponse(r=>new URL(r.url()).pathname==='/api/state');await f.page.evaluate(()=>window.dispatchEvent(new Event('focus')));await update;await f.page.waitForFunction(async epoch=>{const db=await new Promise(r=>{const q=indexedDB.open('learnloop-device');q.onsuccess=()=>r(q.result);});const lib=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get('local-owner:library');q.onsuccess=()=>r(q.result);});db.close();return lib?.epoch===epoch;},restored.library.epoch);
   await release();assert.equal(await cacheEpoch(f.page),restored.library.epoch);await f.page.locator('[data-read-next]').click();await f.page.waitForFunction(()=>document.querySelector('.lesson-card progress')?.value===1);assert.equal(f.actions.at(-1).epoch,restored.library.epoch);assert.equal(await f.page.getByRole('alert').count(),0);checks.push({name:f.name,status:'passed',dataDir:f.dataDir});
  }finally{await f.close();}
 }
 {
  const f=await fixture('correction');try{
   const release=await delayedSnapshot(f),definition=structuredClone(f.definition);definition.version++;definition.sections[0].ideas[0].answer+=' (fictional correction)';
   const preview=await f.api('/api/courses/preview',{definition});await f.api('/api/courses/publish',{...preview,definition,confirmation:'PUBLISH'});
   const update=f.page.waitForResponse(r=>new URL(r.url()).pathname==='/api/state');await f.page.evaluate(()=>window.dispatchEvent(new Event('focus')));await update;await f.page.getByRole('heading',{name:'This section has a correction.',exact:true}).waitFor();
   await release();assert(await f.page.getByRole('heading',{name:'This section has a correction.',exact:true}).isVisible());assert.equal(f.app.getLibrary().items.find(i=>i.id===definition.sections[0].ideas[0].id).revisions.length,2);checks.push({name:f.name,status:'passed',dataDir:f.dataDir});
  }finally{await f.close();}
 }
 writeFileSync(join(root,'lesson-state-result.json'),JSON.stringify({status:'passed',checks},null,2));console.log(JSON.stringify({status:'lesson-state-browser-passed',checks}));
}finally{await browser.close();}
