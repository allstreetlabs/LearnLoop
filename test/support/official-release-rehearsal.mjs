import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {get as httpGet} from 'node:http';
import {migrate,snapshot,digest,fingerprint,preservation} from '../../deploy/asl-hq/official-catalog-migration.mjs';
const base=process.platform==='win32'?'D:/Codex/LearnLoop':'/mnt/d/Codex/LearnLoop',oldRoot=join(base,'releases/public-google-a1-b1-20261205-389491f/app'),releaseDir=join(base,'releases/official-private-20261208-0af01e3/app');
const root=join(base,'tests/official-release-20261208');mkdirSync(root,{recursive:true});
const load=(dir,name)=>import(pathToFileURL(join(dir,name)));
const oldStore=await load(oldRoot,'lib/storage.mjs'),oldAuth=await load(oldRoot,'lib/auth.mjs'),oldConfig=await load(oldRoot,'lib/config.mjs'),oldPublic=await load(oldRoot,'lib/public-catalog.mjs'),oldDomain=await load(oldRoot,'lib/domain.mjs');
const env={NODE_ENV:'production',LEARNLOOP_AUTH_MODE:'google',LEARNLOOP_PUBLIC_ORIGIN:'https://learn.allstreetlabs.com',GOOGLE_CLIENT_ID:'fictional.apps.googleusercontent.com',GOOGLE_CLIENT_SECRET:'FICTIONAL_NOT_A_CREDENTIAL',LEARNLOOP_GOOGLE_ACCOUNTS:JSON.stringify([{sub:'original-fictional',ownerId:'local-owner'},{sub:'second-fictional',ownerId:'second-owner'}]),LEARNLOOP_PUBLIC_SIGNUP:'true',LEARNLOOP_PUBLIC_USER_LIMIT:'250',LEARNLOOP_ADMIN_OWNERS:'["local-owner"]',LEARNLOOP_RELEASE_ADMIN_SHA256S:JSON.stringify([digest('local-owner')])};
export async function fixture(){
 const dataDir=mkdtempSync(join(root,'rehearsal-')),store=await oldStore.openStore(dataDir);
 store.transaction(()=>store.createProfile('second-owner','Fictional second'));
 await oldAuth.createHostedAuth(store,dataDir,oldConfig.readConfig(env),{});
 const now='2026-12-08T00:00:00Z';store.transaction(()=>store.createProfile('public-fictional','Fictional public',oldPublic.starterLibrary(store,'public-fictional',now)));
 for(const [sub,owner,kind]of [['original-fictional','local-owner','invited'],['second-fictional','second-owner','invited'],['public-fictional','public-fictional','public']]){
  store.db.prepare('INSERT INTO auth_identities VALUES(?,?,?,?,?,?,?)').run('https://accounts.google.com',sub,owner,digest('sub:'+sub),1,kind,'fictional@example.invalid');
  store.db.prepare('INSERT INTO hosted_sessions VALUES(?,?,?,?,?)').run(digest(sub),Date.now()+86400000,owner,'https://accounts.google.com',sub);
 }
 let lib=store.get('local-owner');
 for(const [type,time,extra]of [['review','12:00',{}],['choice','12:00',{optionId:'correct'}],['choice','12:11',{optionId:'correct'}],['recall','12:22',{rating:'Good',method:'typed',missed:[]}]])oldDomain.applyAction(lib,{id:randomUUID(),epoch:lib.epoch,type,itemId:'DCF-01',version:lib.items.find(i=>i.id==='DCF-01').version,contentRevision:1,...extra},'2026-12-01T'+time+':00Z');
 store.transaction(()=>store.put(lib));store.db.prepare('INSERT INTO accepted_actions VALUES(?,?,?,?)').run('local-owner','fictional-dedupe','fictional-hash','{}');
 const before=snapshot(store.db);store.close();return {dataDir,before};
}
export function observed(dataDir){const db=new DatabaseSync(join(dataDir,'learnloop.sqlite'),{readOnly:true});try{return snapshot(db);}finally{db.close();}}
test('exact packaged preview preserves three existing owners, public identity, real due card, dedupe and sessions',async()=>{
 const f=await fixture(),proof=await migrate({releaseDir,dataDir:f.dataDir,mode:'preview',env});assert.equal(proof.owners,3);assert.equal(proof.newItems,0);assert.equal(proof.publicCatalogRows,1);assert.deepEqual(observed(f.dataDir),f.before);assert.equal(proof.preservedBeforeFingerprint,fingerprint(f.before));
});
test('apply adds only two global tables and the immutable existing official publication',async()=>{
 const f=await fixture(),proof=await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});
 const after=observed(f.dataDir);preservation(f.before,after);assert.equal(proof.afterFingerprint,fingerprint(after));assert.equal(after.rows.curated_course_drafts.length,0);assert.equal(after.rows.curated_course_revisions.length,1);assert.deepEqual(after.rows.auth_identities,f.before.rows.auth_identities);
 await assert.rejects(migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env}),/signup schema/);
});
test('stale preview, changed identity, or public account as admin refuses without learner edits',async()=>{
 for(const changes of [{expectedFingerprint:'0'.repeat(64)},{env:{...env,LEARNLOOP_ADMIN_OWNERS:'["public-fictional"]',LEARNLOOP_RELEASE_ADMIN_SHA256S:JSON.stringify([digest('public-fictional')])}},{env:{...env,LEARNLOOP_RELEASE_ADMIN_SHA256S:JSON.stringify(['0'.repeat(64)])}}]){
  const f=await fixture();await assert.rejects(migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env,...changes}));assert.deepEqual(observed(f.dataDir),f.before);
 }
});
test('two or three explicitly selected admins retain every separate library and progress row',async()=>{
 for(const owners of [['local-owner','second-owner'],['local-owner','second-owner','public-fictional']]){
  const f=await fixture();let accounts=JSON.parse(env.LEARNLOOP_GOOGLE_ACCOUNTS);
  if(owners.length===3){
   const db=new DatabaseSync(join(f.dataDir,'learnloop.sqlite'));db.prepare("UPDATE auth_identities SET access_kind='invited' WHERE user_id=?").run('public-fictional');db.close();
   accounts.push({sub:'public-fictional',ownerId:'public-fictional'});
  }
  const before=observed(f.dataDir),selected={...env,LEARNLOOP_GOOGLE_ACCOUNTS:JSON.stringify(accounts),LEARNLOOP_ADMIN_OWNERS:JSON.stringify(owners),LEARNLOOP_RELEASE_ADMIN_SHA256S:JSON.stringify(owners.map(digest).sort())};
  const result=await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(before),env:selected});preservation(before,observed(f.dataDir));assert.deepEqual(result.adminOwnerSha256s,owners.map(digest).sort());
  for(const name of ['library_metadata','learning_sets','items','progress','review_events'])assert.deepEqual(observed(f.dataDir).rows[name],before.rows[name]);
 }
});
test('an omitted, duplicate or extra selected-admin digest refuses without a partial role or data change',async()=>{
 for(const hashes of [[],[digest('local-owner'),digest('local-owner')],[digest('second-owner')],[digest('local-owner'),'0'.repeat(64)]]){
  const f=await fixture();await assert.rejects(migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env:{...env,LEARNLOOP_RELEASE_ADMIN_SHA256S:JSON.stringify(hashes)}}));assert.deepEqual(observed(f.dataDir),f.before);
 }
});
test('hosted admins retain normal own-library study access and the ordinary learner cannot administer or see another library',async()=>{
 const f=await fixture(),owners=['local-owner','second-owner'],selected={...env,LEARNLOOP_ADMIN_OWNERS:JSON.stringify(owners),LEARNLOOP_RELEASE_ADMIN_SHA256S:JSON.stringify(owners.map(digest).sort())};
 await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env:selected});
 const db=new DatabaseSync(join(f.dataDir,'learnloop.sqlite')),tokens=new Map();
 for(const [index,owner]of ['local-owner','second-owner','public-fictional'].entries()){
  const identity=db.prepare('SELECT issuer,subject FROM auth_identities WHERE user_id=?').get(owner),token=Buffer.alloc(32,index+1).toString('base64url');tokens.set(owner,token);
  db.prepare('INSERT INTO hosted_sessions VALUES(?,?,?,?,?)').run(digest(token),Date.now()+86400000,owner,identity.issuer,identity.subject);
 }
 db.close();const before=observed(f.dataDir),{createApp}=await load(releaseDir,'server.mjs'),{readConfig}=await load(releaseDir,'lib/config.mjs'),app=await createApp({dataDir:f.dataDir,config:readConfig(selected),googleProvider:{}});
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
 const get=(owner,path)=>new Promise((resolve,reject)=>httpGet({hostname:'127.0.0.1',port:app.server.address().port,path,headers:{Host:'learn.allstreetlabs.com','X-Forwarded-Proto':'https','X-Forwarded-For':'127.0.0.1',Cookie:'__Host-learnloop='+tokens.get(owner)}},res=>{const chunks=[];res.on('data',b=>chunks.push(b));res.on('end',()=>resolve({status:res.statusCode,body:JSON.parse(Buffer.concat(chunks))}));}).on('error',reject));
 try{
  for(const owner of tokens.keys()){
   const state=await get(owner,'/api/state?ownerId=someone-else');assert.equal(state.status,200);assert.equal(state.body.library.ownerId,owner);assert.equal(state.body.permissions.manageCatalog,owners.includes(owner));assert.deepEqual(state.body.library,app.getLibrary(owner));assert(Array.isArray(state.body.available));
   assert.equal((await get(owner,'/api/admin/catalog')).status,owners.includes(owner)?200:403);
  }
 }finally{await new Promise(r=>app.server.close(r));}
 assert.deepEqual(observed(f.dataDir),before);
});
test('all logical rows and schema are protected including sqliteX user objects',async()=>{
 const f=await fixture();await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});const after=observed(f.dataDir);
 for(const change of [a=>a.rows.progress[0].json+=' ',a=>a.rows.auth_identities[0].email='changed',a=>a.schema.push({type:'index',name:'sqliteXprivacy',tbl_name:'users',sql:'CREATE INDEX sqliteXprivacy ON users(display_name)'}),a=>a.rows.public_course_catalog[0].active=0]){const a=structuredClone(after);change(a);assert.throws(()=>preservation(f.before,a));}
 const db=new DatabaseSync(join(f.dataDir,'learnloop.sqlite'));db.exec('CREATE INDEX sqliteXprivacy ON users(display_name)');db.close();assert(observed(f.dataDir).schema.some(s=>s.name==='sqliteXprivacy'));
});
test('missing default subject or drifted sessions schema refuses without reseeding or altering anything',async()=>{
 for(const sql of ["DELETE FROM subject_registry WHERE id='industry'",'ALTER TABLE sessions DROP COLUMN user_id']){
  const f=await fixture(),db=new DatabaseSync(join(f.dataDir,'learnloop.sqlite'));db.exec(sql);const before=snapshot(db);db.close();
  await assert.rejects(migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(before),env}),/incomplete|schema needs review/);assert.deepEqual(observed(f.dataDir),before);
 }
});
test('dynamic multiple catalog entries migrate, with no auto-enrollment of a second official course',async()=>{
 const f=await fixture(),db=new DatabaseSync(join(f.dataDir,'learnloop.sqlite')),row=db.prepare('SELECT * FROM public_course_catalog').get(),definition=JSON.parse(row.definition_json);definition.id='fictional-extra-official';
 db.prepare('INSERT INTO public_course_catalog VALUES(?,?,?,?,?,?)').run(definition.id,definition.version,JSON.stringify(definition),1,0,row.updated_at);const before=snapshot(db);db.close();
 const result=await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(before),env});assert.equal(result.publicCatalogRows,2);assert.equal(result.officialRevisionRows,2);preservation(before,observed(f.dataDir));
});
test('global catalog and saved draft parent survive capture/recovery; only recovered sessions are revoked',async()=>{
 const f=await fixture();await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});
 const db=new DatabaseSync(join(f.dataDir,'learnloop.sqlite')),r=db.prepare('SELECT * FROM curated_course_revisions').get();
 db.prepare('INSERT INTO curated_course_drafts VALUES(?,?,?,?,?,?,?)').run(r.course_id,1,r.definition_json,'2026-12-08T00:00:00Z','local-owner',r.version,r.sha256);db.close();const before=observed(f.dataDir);
 const {captureData}=await load(releaseDir,'scripts/capture-data.mjs'),captured=await captureData({source:join(f.dataDir,'learnloop.sqlite'),destination:root,releaseSha:'0af01e374df0724d968f5612e7f21ffb31b81994'});
 const {prepareRecovery}=await load(releaseDir,'scripts/prepare-recovery.mjs'),destination=join(f.dataDir,'recovered');await prepareRecovery({source:join(captured.directory,'learnloop.sqlite'),destination,sha256:captured.files[0].sha256});const after=observed(destination);
 assert.deepEqual(after.schema,before.schema);for(const [name,rows]of Object.entries(before.rows))assert.deepEqual(after.rows[name],['sessions','hosted_sessions','oauth_transactions'].includes(name)?[]:rows);
});
test('last approved389 app can start on additive catalog schema without losing newer catalog/draft/learner rows',async()=>{
 const f=await fixture();await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});
 const {openStore}=await load(releaseDir,'lib/storage.mjs'),{publishCourse,checkedCourse}=await load(releaseDir,'lib/courses.mjs'),store=await openStore(f.dataDir);
 try{
  const row=store.db.prepare('SELECT * FROM public_course_catalog').get(),def=JSON.parse(row.definition_json);def.id='fictional-future-course';def.version=1;def.title='Fictional future official course';
  const checked=checkedCourse(def,{subjects:store.subjects()});
  store.transaction(()=>{
   store.put(publishCourse(store.get('local-owner'),checked,'2026-12-08T01:00:00Z',store.subjects()).library);
   store.db.prepare('INSERT INTO public_course_catalog VALUES(?,?,?,?,?,?)').run(def.id,1,JSON.stringify(checked),1,0,row.updated_at);
   store.db.prepare('INSERT INTO curated_course_revisions VALUES(?,?,?,?,?,?)').run(def.id,1,JSON.stringify(checked),digest(checked),row.updated_at,'local-owner');
   store.db.prepare('INSERT INTO curated_course_drafts VALUES(?,?,?,?,?,?,?)').run(def.id,1,JSON.stringify({...checked,version:2}),row.updated_at,'local-owner',1,digest(checked));
  });
 }finally{store.close();}
 const before=observed(f.dataDir);
 const {createApp}=await load(oldRoot,'server.mjs'),app=await createApp({dataDir:f.dataDir,config:oldConfig.readConfig(env),googleProvider:{}});
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));await new Promise(r=>app.server.close(r));assert.deepEqual(observed(f.dataDir),before);
});
