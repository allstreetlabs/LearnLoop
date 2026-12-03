import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {seedLibrary,applyAction,validateLibrary,makeBackup,validateBackup} from '../lib/domain.mjs';
import {courseShelf} from '../public/sections.js';
import {sectionsView} from '../public/section-screens.js';
import {createApp} from '../server.mjs';
const time='2026-12-02T22:00:00.000Z';
function library(){const l=seedLibrary(time);l.sets.push({id:'cyber',title:'Cybersecurity basics',createdAt:time},{id:'spanish',title:'Español B2',favorite:true,createdAt:time});return l;}
const favorite=(l,setId,value)=>applyAction(l,{id:randomUUID(),epoch:l.epoch,type:'favoriteSet',setId,favorite:value},time);

test('course search matches only course titles, folds accents/case/whitespace, and intersects favorites',()=>{
 const l=library();assert.equal(courseShelf(l).length,3);
 assert.deepEqual(courseShelf(l,{query:'  ESPANOL   b2 '}).map(c=>c.id),['spanish']);
 assert.deepEqual(courseShelf(l,{query:'cyber'}).map(c=>c.id),['cyber']);
 assert.equal(courseShelf(l,{query:'nearby substation'}).length,0);
 assert.deepEqual(courseShelf(l,{favoritesOnly:true}).map(c=>c.id),['spanish']);
 assert.equal(courseShelf(l,{query:'cyber',favoritesOnly:true}).length,0);
 assert.equal(courseShelf(l,{query:'   '}).length,3);
});
test('favorites are validated account metadata and round-trip without touching recall, sources or events',()=>{
 const l=library(),before=structuredClone(l);favorite(l,'cyber',true);
 assert.equal(l.sets.find(s=>s.id==='cyber').favorite,true);assert.equal(l.revision,before.revision+1);
 for(const key of ['items','events','sources','settings','conflicts','drafts'])assert.deepEqual(l[key],before[key]);
 const revision=l.revision;favorite(l,'cyber',true);assert.equal(l.revision,revision);
 const restored=validateBackup(makeBackup(l));assert.equal(restored.sets.find(s=>s.id==='cyber').favorite,true);
 favorite(l,'cyber',false);assert.equal(l.sets.find(s=>s.id==='cyber').favorite,false);assert.equal(l.events.length,0);
 assert.throws(()=>favorite(l,'missing',true),/learning set/);assert.throws(()=>favorite(l,'cyber','true'),/whether/);
 const invalid=structuredClone(l);invalid.sets[0].favorite='yes';assert.throws(()=>validateLibrary(invalid),/favorite/);
 delete restored.sets.find(s=>s.id==='cyber').favorite;validateLibrary(restored);
});
test('the shelf exposes searchable courses, pressed favorite/filter states, empty recovery and safe labels',()=>{
 const l=library();let html=sectionsView(l,()=>'',{favoritesOnly:true});
 assert.match(html,/Search courses/);assert.match(html,/1 of 3 courses/);assert.match(html,/data-course-filter="favorites" aria-pressed="true"/);
 assert.match(html,/Remove Español B2 from favorites/);assert(!html.includes('<h2>Cybersecurity basics</h2>'));
 html=sectionsView(l,()=>'',{query:'missing'});assert.match(html,/No courses match this title/);assert.match(html,/Show all courses/);
 html=sectionsView(l,()=>'',{connected:false});assert.match(html,/data-favorite-set="spanish"[^>]*disabled/);
 html=sectionsView(l,()=>'',{pending:[{type:'favoriteSet',setId:'cyber'}]});assert.match(html,/data-favorite-set="cyber"[^>]*disabled/);assert.match(html,/Saving favorite/);
 l.sets[1].title='<script>synthetic</script>';html=sectionsView(l,()=>'',{query:'<script>'});assert(!html.includes('<script>'));assert.match(html,/&lt;script&gt;/);
});
test('two API sessions share favorites, retries cannot undo later intent, owners stay isolated and restore/restart preserve them',async()=>{
 const dataDir=mkdtempSync(join(tmpdir(),'learnloop-shelf-'));let app=await createApp({dataDir}),origin;
 async function listen(){await new Promise(r=>app.server.listen(0,'127.0.0.1',r));origin=`http://127.0.0.1:${app.server.address().port}`;}
 async function call(path,cookie,data){const r=await fetch(origin+path,{method:data?'POST':'GET',headers:{...(cookie?{cookie}:{}),...(data?{origin,'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],body:await r.json()};}
 try{
  await listen();const one=await call('/api/session',null,{}),two=await call('/api/session',null,{}),l=one.body.library,setId=l.sets[0].id;
  const action={id:randomUUID(),epoch:l.epoch,ownerId:l.ownerId,type:'favoriteSet',setId,favorite:true};
  assert.equal((await call('/api/action',one.cookie,action)).status,200);
  let state=(await call('/api/state',two.cookie)).body.library;assert.equal(state.sets[0].favorite,true);assert.deepEqual(state.items,l.items);assert.equal(state.events.length,0);
  const backup=(await call('/api/backup',one.cookie)).body;
  await call('/api/action',two.cookie,{...action,id:randomUUID(),favorite:false});
  const retry=await call('/api/action',one.cookie,action);assert.equal(retry.body.duplicate,true);assert.equal(retry.body.library.sets[0].favorite,false);
  const other=await call('/api/session',null,{createName:'Separate shelf QA'});assert.equal(other.body.library.sets[0].favorite,undefined);
  assert.equal((await call('/api/action',other.cookie,{...action,id:randomUUID(),epoch:other.body.library.epoch,ownerId:other.body.library.ownerId})).status,400);
  assert.equal((await call('/api/action',other.cookie,{...action,id:randomUUID()})).status,401);
  const preview=(await call('/api/preview',one.cookie,{mode:'restore',file:backup})).body;
  const restored=await call('/api/restore',one.cookie,{...preview,file:backup,confirmation:'RESTORE'});assert.equal(restored.status,200);assert.equal(restored.body.library.sets[0].favorite,true);
  await new Promise(r=>app.server.close(r));app=await createApp({dataDir});await listen();
  state=(await call('/api/state',two.cookie)).body.library;assert.equal(state.sets[0].favorite,true);assert.deepEqual(state.items,l.items);
  assert.equal((await call('/api/state',other.cookie)).body.library.sets[0].favorite,undefined);
 }finally{await new Promise(r=>app.server.close(r));assert(resolve(dataDir).startsWith(resolve(tmpdir())+sep+'learnloop-shelf-'));rmSync(dataDir,{recursive:true,force:true});}
});
