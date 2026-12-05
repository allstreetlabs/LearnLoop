// Exact packaged old/new runtimes; fresh fictional libraries only, never a host.
import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync} from 'node:fs';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import {DatabaseSync,backup} from 'node:sqlite';import {randomUUID,createHash} from 'node:crypto';
import {get as httpGet} from 'node:http';
import {migrate,rows,fingerprint,preservation} from '../../deploy/asl-hq/public-signup-migration.mjs';
const base=process.platform==='win32'?'D:/Codex/LearnLoop':'/mnt/d/Codex/LearnLoop';
const oldRoot=join(base,'releases/structure-20261203-2e639b5/app'),releaseDir=join(base,'releases/public-google-a1-b1-20261205-389491f/app');
const root=join(base,'tests/public-signup-release');mkdirSync(root,{recursive:true});
const load=(dir,name)=>import(pathToFileURL(join(dir,name)));
const oldStore=await load(oldRoot,'lib/storage.mjs'),oldDomain=await load(oldRoot,'lib/domain.mjs'),oldAuth=await load(oldRoot,'lib/auth.mjs'),oldConfig=await load(oldRoot,'lib/config.mjs'),oldCourses=await load(oldRoot,'lib/courses.mjs');
const {loadPilotCatalog}=await load(oldRoot,'lib/pilot-catalog.mjs');
const course=JSON.parse(readFileSync(join(releaseDir,'content/spanish-first-conversations/course.json')));
const env={NODE_ENV:'production',LEARNLOOP_AUTH_MODE:'google',LEARNLOOP_PUBLIC_ORIGIN:'https://learn.allstreetlabs.com',GOOGLE_CLIENT_ID:'fixture.apps.googleusercontent.com',GOOGLE_CLIENT_SECRET:'FICTIONAL_NOT_A_CREDENTIAL',LEARNLOOP_GOOGLE_ACCOUNTS:JSON.stringify([{sub:'pilot-one',ownerId:'local-owner'},{sub:'pilot-two',ownerId:'fixture-two'}])};
async function fixture(){
 const dataDir=mkdtempSync(join(root,'migration-')),store=await oldStore.openStore(dataDir);store.transaction(()=>{
  store.createProfile('fixture-two','Fictional second learner');
  for(const owner of store.profiles()){
   let lib=store.get(owner.id);for(const {pack}of loadPilotCatalog())oldDomain.importContent(lib,pack,'2026-12-05T08:00:00.000Z');
   lib=oldCourses.publishCourse(lib,course,'2026-12-05T08:00:00.000Z',store.subjects()).library;
   for(const [type,time,extra]of [['review','12:00',{}],['choice','12:00',{optionId:'correct'}],['choice','12:11',{optionId:'correct'}],['recall','12:22',{rating:'Good',method:'typed',missed:[]}]])oldDomain.applyAction(lib,{id:randomUUID(),epoch:lib.epoch,type,itemId:'DCF-01',version:lib.items.find(i=>i.id==='DCF-01').version,contentRevision:1,...extra},'2026-12-01T'+time+':00Z');
   store.put(lib);store.db.prepare('INSERT INTO accepted_actions VALUES(?,?,?,?)').run(owner.id,'fixture-dedupe','fixture-hash','{}');
  }
 });await oldAuth.createHostedAuth(store,dataDir,oldConfig.readConfig(env),{});
 for(const [subject,id]of [['pilot-one','local-owner'],['pilot-two','fixture-two']]){
  const digest=v=>createHash('sha256').update(v).digest('hex');store.db.prepare('INSERT INTO auth_identities VALUES(?,?,?,?,?)').run('https://accounts.google.com',subject,id,digest('sub:'+subject),1);
  store.db.prepare('INSERT INTO hosted_sessions VALUES(?,?,?,?,?)').run(digest(subject),Date.now()+86400000,id,'https://accounts.google.com',subject);
 }
 store.db.prepare('INSERT INTO oauth_transactions VALUES(?,?,?,?,?)').run('fixture-state','fixture-browser','fixture-verifier','fixture-nonce',Date.now()+60000);
 const before=rows(store.db),libraries=store.profiles().map(p=>store.get(p.id));store.close();return {dataDir,before,libraries};
}
function observed(dataDir){const db=new DatabaseSync(join(dataDir,'learnloop.sqlite'),{readOnly:true});try{return rows(db);}finally{db.close();}}
test('packaged signup preview preserves all224 existing items, real schedules and identities without touching the source',async()=>{
 const f=await fixture(),preview=await migrate({releaseDir,dataDir:f.dataDir,mode:'preview',env});assert.equal(preview.counts.items,224);assert.equal(preview.newItems,0);assert.equal(preview.publicCatalogRows,1);assert.deepEqual(observed(f.dataDir),f.before);assert.equal(preview.preservedBeforeFingerprint,fingerprint(f.before));
});
test('actual packaged apply adds only invited-default auth columns and curated catalog; old course/progress/session/dedupe remain exact',async()=>{
 const f=await fixture(),result=await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});assert.equal(result.newItems,0);assert.equal(result.owners,2);const after=observed(f.dataDir);preservation(f.before,after);
 assert(after.auth_identities.every(i=>i.access_kind==='invited'&&i.email===null));assert.equal(after.public_course_catalog.length,1);assert.equal(JSON.parse(after.public_course_catalog[0].definition_json).sections.flatMap(s=>s.ideas).length,36);
 const {openStore}=await load(releaseDir,'lib/storage.mjs'),store=await openStore(f.dataDir);try{for(const lib of f.libraries)assert.deepEqual(store.get(lib.ownerId),lib);}finally{store.close();}
 await assert.rejects(migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env}),/unmigrated/);
});
test('stale preview or changed invitations refuse before live migration and preserve every old row',async()=>{
 const f=await fixture();await assert.rejects(migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:'0'.repeat(64),env}),/changed after preview/);assert.deepEqual(observed(f.dataDir),f.before);
 await assert.rejects(migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env:{...env,LEARNLOOP_GOOGLE_ACCOUNTS:'[]'}}),/two existing/);assert.deepEqual(observed(f.dataDir),f.before);
});
test('preservation rejects any old progress/identity edit, unknown table or nonreviewed starter',async()=>{
 const f=await fixture();await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});const after=observed(f.dataDir);
 for(const change of [a=>a.progress[0].json+=' ',a=>a.auth_identities[0].subject='changed',a=>a.unexpected=[],a=>a.public_course_catalog[0].id='other']){const altered=structuredClone(after);change(altered);assert.throws(()=>preservation(f.before,altered));}
});
test('packaged capture/recovery keeps new catalog, identities and schedules while revoking only candidate sessions',async()=>{
 const f=await fixture();await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});const before=observed(f.dataDir),{captureData}=await load(releaseDir,'scripts/capture-data.mjs');
 const checkpoint=await captureData({source:join(f.dataDir,'learnloop.sqlite'),destination:root,releaseSha:'389491f28ad5dffe7373df4277602b50cc4c37cc'}),{prepareRecovery}=await load(releaseDir,'scripts/prepare-recovery.mjs');const destination=join(f.dataDir,'recovery-candidate');
 await prepareRecovery({source:join(checkpoint.directory,'learnloop.sqlite'),destination,sha256:checkpoint.files[0].sha256});const after=observed(destination);
 for(const [name,values]of Object.entries(before))assert.deepEqual(after[name],['sessions','hosted_sessions','oauth_transactions'].includes(name)?[]:values);
});
test('the actual packaged hosted app boots with public signup enabled or disabled without reseeding either old learner',async()=>{
 const f=await fixture();await migrate({releaseDir,dataDir:f.dataDir,mode:'apply',expectedFingerprint:fingerprint(f.before),env});const {createApp}=await load(releaseDir,'server.mjs'),{readConfig}=await load(releaseDir,'lib/config.mjs');const before=observed(f.dataDir);
 for(const enabled of ['true','false']){
  const app=await createApp({dataDir:f.dataDir,config:readConfig({...env,LEARNLOOP_PUBLIC_SIGNUP:enabled}),googleProvider:{}});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
  try{const response=await new Promise((resolve,reject)=>httpGet({host:'127.0.0.1',port:app.server.address().port,path:'/api/auth',headers:{Host:'learn.allstreetlabs.com','X-Forwarded-Proto':'https','X-Forwarded-For':'127.0.0.1'}},r=>{const chunks=[];r.on('data',b=>chunks.push(b));r.on('end',()=>resolve({status:r.statusCode,body:JSON.parse(Buffer.concat(chunks))}));}).on('error',reject));assert.equal(response.status,200);assert.deepEqual(response.body,{mode:'google',publicSignup:enabled==='true',authenticated:false});for(const lib of f.libraries)assert.deepEqual(app.getLibrary(lib.ownerId),lib);}finally{await new Promise(r=>app.server.close(r));}
 }
 assert.deepEqual(observed(f.dataDir),before);
});
