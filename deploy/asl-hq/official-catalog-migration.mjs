// Attended operator only. No HTTP, Google traffic, learner enrollment or publishing.
import {DatabaseSync,backup} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {mkdtempSync,realpathSync,lstatSync,rmSync} from 'node:fs';
import {join,isAbsolute,resolve,relative,sep} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const quote=s=>'"'+s.replaceAll('"','""')+'"';
const ordered=x=>Array.isArray(x)?x.map(ordered):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,ordered(x[k])])):x;
export const canonical=x=>JSON.stringify(ordered(x));
export const digest=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
export const fingerprint=x=>digest(canonical(x));
export function snapshot(db){
 const rows={};
 const schema=db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT GLOB 'sqlite_*' ORDER BY type,name").all();
 for(const {name} of schema.filter(s=>s.type==='table')){
  const pk=db.prepare('PRAGMA table_info('+quote(name)+')').all().filter(c=>c.pk).sort((a,b)=>a.pk-b.pk).map(c=>c.name);
  if(!pk.length)throw Error('Unkeyed table needs review');
  rows[name]=db.prepare('SELECT * FROM '+quote(name)).all().sort((a,b)=>Buffer.compare(Buffer.from(canonical(a)),Buffer.from(canonical(b))));
 }
 return {schema,rows};
}
export function preservation(before,after){
 const added=['curated_course_drafts','curated_course_revisions'];
 if(added.some(n=>before.rows[n])||JSON.stringify(Object.keys(after.rows).sort())!==JSON.stringify([...Object.keys(before.rows),...added].sort()))throw Error('Unexpected catalog migration scope');
 for(const [name,rows]of Object.entries(before.rows))if(JSON.stringify(rows)!==JSON.stringify(after.rows[name]))throw Error('Prior logical rows changed');
 for(const object of before.schema){
  if(!after.schema.some(s=>JSON.stringify(s)===JSON.stringify(object)))throw Error('Prior schema changed');
 }
 if(after.schema.filter(s=>!before.schema.some(b=>JSON.stringify(b)===JSON.stringify(s))).some(s=>s.type!=='table'||!added.includes(s.name)))throw Error('Unexpected new schema object');
 if(after.rows.curated_course_drafts.length)throw Error('Migration created a draft');
 const catalog=after.rows.public_course_catalog,versions=after.rows.curated_course_revisions;
 if(!catalog?.length||versions.length!==catalog.length)throw Error('Official revision count differs');
 for(const row of catalog){
  const rev=versions.find(r=>r.course_id===row.id&&r.version===row.version);
  if(!rev||rev.sha256!==digest(JSON.parse(rev.definition_json))||rev.actor_id!=='system')throw Error('Initial official revision differs');
 }
 return {preservedBeforeFingerprint:fingerprint(before),afterFingerprint:fingerprint(after),newItems:0,owners:before.rows.users.length,publicCatalogRows:catalog.length,subjectRows:before.rows.subject_registry.length,officialRevisionRows:versions.length,adminDraftRows:0};
}
function checkAdmin(config,db,expected){
 let wanted;try{wanted=JSON.parse(expected);}catch{throw Error('Admin/config contract differs');}
 if(!Array.isArray(wanted)||!wanted.length||wanted.length>20||wanted.some(s=>typeof s!=='string'||!/^[a-f0-9]{64}$/.test(s))||new Set(wanted).size!==wanted.length||config.mode!=='google'||config.publicSignup!==true||config.publicUserLimit!==250||JSON.stringify(config.adminOwners.map(digest).sort())!==JSON.stringify([...wanted].sort()))throw Error('Admin/config contract differs');
 for(const owner of config.adminOwners){
  const identities=db.prepare('SELECT * FROM auth_identities WHERE user_id=?').all(owner),invited=config.accounts.find(a=>a.ownerId===owner),row=identities[0];
  if(!invited||identities.length!==1||row.access_kind!=='invited'||(invited.selector!=='sub:'+row.subject&&digest(invited.selector)!==row.invitation_hash))throw Error('Admin identity is not the selected invitation');
 }
}
export async function migrate({releaseDir,dataDir,mode,expectedFingerprint,env=process.env}){
 if(!['preview','apply'].includes(mode)||!isAbsolute(releaseDir)||!isAbsolute(dataDir))throw Error('Absolute operator paths required');
 releaseDir=realpathSync(releaseDir);dataDir=realpathSync(dataDir);
 const distance=relative(releaseDir,dataDir);if(!distance||(!distance.startsWith('..'+sep)&&distance!=='..'&&!isAbsolute(distance)))throw Error('Keep data outside release');
 const file=join(dataDir,'learnloop.sqlite'),s=lstatSync(file);
 if(!s.isFile()||s.isSymbolicLink()||s.nlink!==1||(process.getuid&&s.uid!==process.getuid()))throw Error('Canonical DB must belong to worker');
 const load=p=>import(pathToFileURL(join(releaseDir,p)));
 const {readConfig}=await load('lib/config.mjs'),config=readConfig(env);
 let input=new DatabaseSync(file,{readOnly:true}),store,target;
 try{
  if(input.prepare('PRAGMA user_version').get().user_version!==2||input.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||input.prepare('PRAGMA foreign_key_check').all().length)throw Error('Input integrity differs');
  checkAdmin(config,input,env.LEARNLOOP_RELEASE_ADMIN_SHA256S);
  const before=snapshot(input),prior=fingerprint(before);
  if(!before.rows.users?.length||!before.rows.users.some(u=>u.id==='local-owner')||before.rows.curated_course_drafts||before.rows.curated_course_revisions||!before.rows.public_course_catalog?.length)throw Error('Expected existing signup schema');
  if(mode==='apply'&&expectedFingerprint!==prior)throw Error('Input changed after preview');
  target=mode==='preview'?mkdtempSync(join(dataDir,'.official-preview-')):dataDir;
  if(mode==='preview')await backup(input,join(target,'learnloop.sqlite'));
  input.close();input=null;
  const {initializeCatalog}=await load('lib/catalog.mjs'),{checkedCourse}=await load('lib/courses.mjs'),{DEFAULT_SUBJECTS}=await load('public/course-schema.js');
  const db=new DatabaseSync(join(target,'learnloop.sqlite'));
  store={db,close:()=>db.close(),transaction:fn=>{
   db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE');
   try{
    if(fingerprint(snapshot(db))!==prior)throw Error('Concurrent write before migration');
    checkAdmin(config,db,env.LEARNLOOP_RELEASE_ADMIN_SHA256S);
    const subjects=db.prepare('SELECT id,label,active FROM subject_registry').all();
    if(DEFAULT_SUBJECTS.some(s=>!subjects.some(r=>r.id===s.id)))throw Error('Default subject registry is incomplete');
    const columns=name=>db.prepare('PRAGMA table_info('+quote(name)+')').all().map(c=>c.name).join();
    if(columns('sessions')!=='token,expires,user_id'||columns('auth_identities')!=='issuer,subject,user_id,invitation_hash,created_at,access_kind,email')throw Error('Existing hosted schema needs review');
    for(const row of before.rows.public_course_catalog){
     const checked=checkedCourse(JSON.parse(row.definition_json),{subjects:subjects.map(s=>({...s,active:true}))});
     if(checked.id!==row.id||checked.version!==row.version)throw Error('Catalog definition identity differs');
    }
    const result=fn();preservation(before,snapshot(db));db.exec('COMMIT');return result;
   }catch(error){db.exec('ROLLBACK');throw error;}
  }};
  initializeCatalog(store,new Date().toISOString());
  const proof=preservation(before,snapshot(store.db));
  return {schema:'learnloop.official-catalog-migration/1',mode,...proof,adminOwnerSha256s:config.adminOwners.map(digest).sort(),counts:Object.fromEntries(['users','items','sources','item_revisions','review_events','progress','accepted_actions'].map(n=>[n,before.rows[n].length]))};
 }finally{input?.close();store?.close();if(mode==='preview'&&target)rmSync(target,{recursive:true});}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const [mode,releaseDir,dataDir,expectedFingerprint]=process.argv.slice(2);console.log(JSON.stringify(await migrate({mode,releaseDir,dataDir,expectedFingerprint})));}
 catch{console.error('Official catalog migration refused; preserve checkpoints for inspection.');process.exitCode=1;}
}
