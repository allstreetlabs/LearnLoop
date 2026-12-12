// Run with pinned Node 24 on Linux against isolated prior/new app packages.
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
const [oldRoot,newRoot,testRoot,workerPath]=process.argv.slice(2);
const appAsset=(root,path)=>import(pathToFileURL(join(root,path)));
const {snapshot,fingerprint}=await appAsset(newRoot,'deploy/asl-hq/official-catalog-migration.mjs');
const dataDir=mkdtempSync(join(testRoot,'schema-fixture-'));
const filename=join(dataDir,'learnloop.sqlite'),worker=readFileSync(workerPath);
const withDb=(callback,readOnly=true)=>{
 const db=new DatabaseSync(filename,{readOnly});
 try{return callback(db);}finally{db.close();}
};
async function useApp(root,callback){
 const {createApp}=await appAsset(root,'server.mjs');
 const {readConfig}=await appAsset(root,'lib/config.mjs');
 const app=await createApp({dataDir,config:readConfig({NODE_ENV:'development',LEARNLOOP_AUTH_MODE:'local'})});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+app.server.address().port;
 async function call(path,{input,cookie}={}){
  const response=await fetch(origin+path,{method:input===undefined?'GET':'POST',headers:{origin,
   ...(cookie?{cookie}:{}),...(input===undefined?{}:{'content-type':'application/json'})},body:input===undefined?undefined:JSON.stringify(input)});
  return {status:response.status,json:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
 }
 try{await callback({call,app});}finally{await new Promise(resolve=>app.server.close(resolve));}
}
const result=(mode,expected)=>{
 const args=['--input-type=module','-',mode,newRoot,dataDir];
 if(expected)args.push(expected);
 return spawnSync(process.execPath,args,{input:worker,encoding:'utf8',env:{PATH:'/usr/bin:/bin',LANG:'C.UTF-8'},timeout:20000});
};
const passed=(mode,expected)=>{
 const run=result(mode,expected);
 assert.equal(run.status,0,run.stderr);
 return JSON.parse(run.stdout);
};
let personal;
await useApp(oldRoot,async({call,app})=>{
 const learner=await call('/api/session',{input:{createName:'Fictional existing learner'}});
 assert.equal(learner.status,200);
 personal=learner.json.library.ownerId;
 assert(app.getLibrary(personal).items.length);
});
const original=withDb(snapshot);
const review=passed('preview');
assert.equal(review.beforeFingerprint,fingerprint(original));
assert.deepEqual(withDb(snapshot),original);
assert.notEqual(result('apply','a'.repeat(64)).status,0);
assert.deepEqual(withDb(snapshot),original);
withDb(db=>db.prepare("UPDATE users SET display_name='Fictional concurrent update' WHERE id=?").run(personal),false);
assert.notEqual(result('apply',review.beforeFingerprint).status,0);
assert.deepEqual(withDb(db=>db.prepare('SELECT name FROM sqlite_master WHERE name=?').all('private_course_invites')),[]);
const reviewed=passed('preview');
const migrated=passed('apply',reviewed.beforeFingerprint);
assert.equal(migrated.afterFingerprint,reviewed.afterFingerprint);
const withTracks=withDb(snapshot);
assert.equal(migrated.afterFingerprint,fingerprint(withTracks));
assert.equal(withTracks.rows.subject_browse_groups.length,3);
assert.equal(withTracks.rows.private_course_invites.length,0);
assert.notEqual(result('apply',reviewed.beforeFingerprint).status,0);
assert.deepEqual(withDb(snapshot),withTracks);
await useApp(newRoot,async({call,app})=>{
 const login=await call('/api/session',{input:{profileId:personal}});
 assert.equal(login.status,200);
 assert.equal(login.json.profile.name,'Fictional concurrent update');
 assert(!login.json.library.sets.some(set=>['ll-petroleum-trade-fundamentals','ll-spanish-next-units','ll-data-center-delivery-and-operations'].includes(set.id)));
 const starter=app.getLibrary(personal);
 assert(starter.items.length);
 for(const folder of ['petroleum-trade-fundamentals','data-center-delivery-and-operations','spanish-practical-exchanges']){
   const definition=JSON.parse(readFileSync(join(newRoot,'content',folder,'course.json'),'utf8'));
   const preview=await call('/api/courses/preview',{cookie:login.cookie,input:{definition}});
   assert.equal(preview.status,200,JSON.stringify(preview.json));
   const save=await call('/api/courses/publish',{cookie:login.cookie,input:{...preview.json,definition,confirmation:'PUBLISH'}});
   assert.equal(save.status,200,JSON.stringify(save.json));
   assert.equal(save.json.library.sets.find(set=>set.id===definition.id).publisher,'private');
   assert(!app.getLibrary('local-owner').sets.some(set=>set.id===definition.id));
 }
 const table=withDb(db=>db.prepare('SELECT * FROM public_course_catalog').all());
 assert.deepEqual(table,original.rows.public_course_catalog);
});
const beforeRollback=withDb(snapshot);
await useApp(oldRoot,async({call,app})=>{
 assert.equal((await call('/healthz')).status,200);
 assert.equal(app.getLibrary(personal).sets.filter(set=>set.courseDefinition).length,3);
});
assert.deepEqual(withDb(snapshot),beforeRollback);
const {captureData}=await appAsset(newRoot,'scripts/capture-data.mjs');
const {prepareRecovery}=await appAsset(newRoot,'scripts/prepare-recovery.mjs');
const checkpoint=await captureData({source:filename,destination:testRoot,releaseSha:'26afdfe4012699e1101ce4e1aaa3ccf2f5eed803'});
const restored=await prepareRecovery({source:join(checkpoint.directory,'learnloop.sqlite'),destination:dataDir+'-recovered',sha256:checkpoint.files[0].sha256});
assert(restored.requiresFreshSignIn);
console.log(JSON.stringify({status:'tracks-schema-rehearsed',dataDir,workerAndStaleInput:'passed',previousApplicationReopen:'passed',privateCatalogIsolation:'passed',localBackupRecovery:'passed',beforeFingerprint:reviewed.beforeFingerprint,afterFingerprint:migrated.afterFingerprint}));
