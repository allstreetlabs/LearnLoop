// Operator tool only. Never starts HTTP, contacts Google, or creates a learner.
// Launch as the LearnLoop data UID with the protected existing env file.
import {DatabaseSync,backup} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {mkdtempSync,realpathSync,lstatSync} from 'node:fs';
import {join,isAbsolute,resolve,relative,sep} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const quote=name=>'"'+name.replaceAll('"','""')+'"';
export function rows(db){
 const result={};
 for(const {name} of db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all()){
  const columns=db.prepare('PRAGMA table_info('+quote(name)+')').all();const keys=columns.filter(c=>c.pk).sort((a,b)=>a.pk-b.pk).map(c=>c.name);
  if(!keys.length)throw new Error('Unexpected unkeyed table.');
  result[name]=db.prepare('SELECT * FROM '+quote(name)).all().sort((a,b)=>JSON.stringify(keys.map(k=>a[k])).localeCompare(JSON.stringify(keys.map(k=>b[k]))));
 }
 return result;
}
export const fingerprint=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export function preservation(before,after){
 if(Object.keys(after).sort().join()!==[...Object.keys(before),'public_course_catalog'].sort().join())throw new Error('Unexpected migration table scope.');
 for(const [name,values] of Object.entries(before)){
  const expected=name==='auth_identities'?values.map(row=>({...row,access_kind:'invited',email:null})):values;
  if(JSON.stringify(expected)!==JSON.stringify(after[name]))throw new Error('Existing learner or identity evidence changed.');
 }
 const catalog=after.public_course_catalog;
 if(catalog.length!==1||catalog[0].id!=='ll-es-a1-first-conversations'||catalog[0].version!==2||catalog[0].active!==1||catalog[0].auto_enroll!==1)throw new Error('Unexpected public starter.');
 return {preservedBeforeFingerprint:fingerprint(before),newItems:0,owners:before.users.length,invitedIdentities:before.auth_identities.length,publicCatalogRows:1,publicCatalogSha256:fingerprint(JSON.parse(catalog[0].definition_json))};
}
export async function migrate({releaseDir,dataDir,mode,expectedFingerprint,env=process.env}){
 if(!['preview','apply'].includes(mode)||!isAbsolute(releaseDir)||!isAbsolute(dataDir))throw new Error('Choose preview/apply and absolute release/data paths.');
 releaseDir=realpathSync(releaseDir);dataDir=realpathSync(dataDir);
 const distance=relative(releaseDir,dataDir);if(!distance||(!distance.startsWith('..'+sep)&&distance!=='..'&&!isAbsolute(distance)))throw new Error('Keep private data outside the release.');
 const filename=join(dataDir,'learnloop.sqlite'),stat=lstatSync(filename);if(!stat.isFile()||stat.isSymbolicLink()||stat.nlink!==1)throw new Error('Use an existing canonical learner DB.');
 if(typeof process.getuid==='function'&&stat.uid!==process.getuid())throw new Error('Run as the data owner, not root.');
 const load=path=>import(pathToFileURL(join(releaseDir,path)));
 const {readConfig}=await load('lib/config.mjs');
 const config=readConfig({...env,LEARNLOOP_PUBLIC_SIGNUP:'true',LEARNLOOP_PUBLIC_USER_LIMIT:'250'});
 if(config.mode!=='google'||config.accounts.length!==2)throw new Error('Preserve the two existing invitations.');
 let input=new DatabaseSync(filename,{readOnly:true}),store;
 try{
  const before=rows(input),columns=input.prepare('PRAGMA table_info(auth_identities)').all().map(c=>c.name);
  if(before.users?.length!==2||before.public_course_catalog||columns.join()!=='issuer,subject,user_id,invitation_hash,created_at'||!before.subject_registry||before.subject_registry.length!==4)throw new Error('Expected the unmigrated two-owner structural pilot.');
  if(config.accounts.some(a=>!before.users.some(u=>u.id===a.ownerId)))throw new Error('Invitation owner differs.');
  const prior=fingerprint(before);if(mode==='apply'&&expectedFingerprint!==prior)throw new Error('Library changed after preview. Stop and inspect.');
  let target=dataDir;
  if(mode==='preview'){
   target=mkdtempSync(join(dataDir,'.signup-preview-'));await backup(input,join(target,'learnloop.sqlite'));
  }
  input.close();input=null;
  const {openStore}=await load('lib/storage.mjs'),{createHostedAuth}=await load('lib/auth.mjs');store=await openStore(target);
  const transact=store.transaction;
  store.transaction=fn=>transact(()=>{
   if(fingerprint(rows(store.db))!==prior)throw new Error('Concurrent data change before migration.');
   const result=fn();preservation(before,rows(store.db));return result;
  });
  await createHostedAuth(store,target,config,{});
  const proof=preservation(before,rows(store.db));
  const counts=Object.fromEntries(['users','items','sources','item_revisions','review_events','progress','accepted_actions'].map(name=>[name,store.db.prepare('SELECT count(*) n FROM '+name).get().n]));
  return {schema:'learnloop.public-signup-migration/1',mode,...proof,counts,...(mode==='preview'?{previewDirectory:target}:{})};
 }finally{input?.close();store?.close();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const [mode,releaseDir,dataDir,expectedFingerprint]=process.argv.slice(2);
  console.log(JSON.stringify(await migrate({mode,releaseDir,dataDir,expectedFingerprint})));
 }catch{console.error('Signup migration refused or failed. Preserve private checkpoints and inspect; no credential or learner payload is printed.');process.exitCode=1;}
}
