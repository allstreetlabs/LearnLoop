// Off-host acceptance: key arrives only on stdin; no cloud credentials are used.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {privateDecrypt,createDecipheriv,createHash,constants} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
const [privateRoot,appRoot]=process.argv.slice(2);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const record=JSON.parse(readFileSync(join(privateRoot,'deployment-result.json'),'utf8'));
const sourceCommit='389491f28ad5dffe7373df4277602b50cc4c37cc',sumHash='9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455';
if(record.sourceCommit!==sourceCommit||JSON.parse(readFileSync(join(appRoot,'release.json'),'utf8')).sourceCommit!==sourceCommit||digest(readFileSync(join(appRoot,'SHA256SUMS')))!==sumHash)throw new Error('Public signup recovery provenance differs.');
if(typeof record.publicSignup!=='boolean'||record.publicUserLimit!==250||record.preservation?.publicCatalogRows!==1||record.preservation?.publicCatalogSha256!=='c8e166e662d376276bb41fcba6b8d9a1e55f47ebd6fb637df57903de4d4bbc60')throw new Error('Public signup recovery contract differs.');
const encrypted=readFileSync(join(privateRoot,'recovery-export.enc'));
if(digest(encrypted)!==record.encryptedExportSha256)throw new Error('Operator ciphertext receipt differs.');
const envelope=JSON.parse(encrypted);
if(envelope.schema!=='learnloop.encrypted-recovery-export/1'||envelope.algorithm!=='RSA-OAEP-SHA256+AES-256-GCM')throw new Error('Unexpected encryption envelope.');
const key=privateDecrypt({key:readFileSync(0,'utf8'),oaepHash:'sha256',padding:constants.RSA_PKCS1_OAEP_PADDING},Buffer.from(envelope.key,'base64'));
const decipher=createDecipheriv('aes-256-gcm',key,Buffer.from(envelope.iv,'base64'));
decipher.setAuthTag(Buffer.from(envelope.tag,'base64'));
const payload=JSON.parse(Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext,'base64')),decipher.final()]));
key.fill(0);
if(payload.schema!=='learnloop.recovery-export/1'||payload.snapshot!==record.snapshot)throw new Error('Cloud recovery point differs.');
const required=new Set(['manifest.json','checkpoint/manifest.json','checkpoint/learnloop.sqlite','config/learnloop.env','config/learnloop.service','config/backup-learnloop.conf','config/Caddyfile.learnloop','config/release.json','config/SHA256SUMS']);
if(Object.keys(payload.files).length!==required.size||Object.keys(payload.files).some(p=>!required.has(p)))throw new Error('Unexpected retrieved scope.');
const retrieved=join(privateRoot,'retrieved-offhost');mkdirSync(retrieved,{mode:0o700});
for(const [name,value]of Object.entries(payload.files)){
 const destination=resolve(retrieved,name); // Exact allowlist above fixes every output path.
 mkdirSync(join(destination,'..'),{recursive:true,mode:0o700});
 writeFileSync(destination,Buffer.from(value,'base64'),{flag:'wx',mode:0o600});
}
const manifest=JSON.parse(readFileSync(join(retrieved,'manifest.json'),'utf8'));
if(manifest.schema!=='learnloop.hq-backup/1'||manifest.sourceCommit!==sourceCommit||Object.keys(manifest.sha256||{}).length!==required.size-1)throw new Error('Incomplete public-signup retrieval manifest.');
if(JSON.parse(readFileSync(join(retrieved,'config/release.json'),'utf8')).sourceCommit!==sourceCommit||digest(readFileSync(join(retrieved,'config/SHA256SUMS')))!==sumHash)throw new Error('Retrieved application provenance differs.');
if(digest(readFileSync(join(retrieved,'config/learnloop.service')))!==record.unitSha256||digest(readFileSync(join(retrieved,'config/backup-learnloop.conf')))!==record.dropinSha256)throw new Error('Retrieved service/config pins differ.');
for(const [name,sha]of Object.entries(manifest.sha256)){
 if(!required.has(name)||name==='manifest.json'||digest(readFileSync(join(retrieved,name)))!==sha)throw new Error('Retrieved file hash differs.');
}
const envBytes=readFileSync(join(retrieved,'config/learnloop.env'));
if(digest(envBytes)!==record.envSha256)throw new Error('Retrieved private configuration pin differs.');
const env={};for(const line of envBytes.toString('utf8').split('\n').filter(Boolean)){const at=line.indexOf('=');const name=line.slice(0,at);if(!/^[A-Z][A-Z0-9_]*$/.test(name)||Object.hasOwn(env,name))throw new Error('Unexpected configuration key.');env[name]=JSON.parse(line.slice(at+1));}
if(env.LEARNLOOP_PUBLIC_SIGNUP!==String(record.publicSignup)||env.LEARNLOOP_PUBLIC_USER_LIMIT!=='250'||env.LEARNLOOP_AUTH_MODE!=='google')throw new Error('Recovered signup controls differ.');
const checkpoint=JSON.parse(readFileSync(join(retrieved,'checkpoint/manifest.json'),'utf8'));
if(checkpoint.schema!=='learnloop.data-checkpoint/1'||checkpoint.releaseSha!==sourceCommit||checkpoint.files.length!==1||checkpoint.files[0].name!=='learnloop.sqlite'||checkpoint.files[0].sha256!==record.checkpointSha256)throw new Error('Retrieved database differs.');
const sums=readFileSync(join(appRoot,'SHA256SUMS'),'utf8').trim().split('\n');
for(const line of sums){const [sha,name]=line.split('  ');if(digest(readFileSync(join(appRoot,name)))!==sha)throw new Error('Trusted recovery tool release differs.');}
const {prepareRecovery}=await import(pathToFileURL(join(appRoot,'scripts/prepare-recovery.mjs')));
const destination=join(privateRoot,'recovered-offhost');
const recovery=await prepareRecovery({source:join(retrieved,'checkpoint/learnloop.sqlite'),sha256:record.checkpointSha256,destination});
const db=new DatabaseSync(join(destination,'learnloop.sqlite'),{readOnly:true});
const counts={};for(const table of ['users','items','sources','item_revisions','review_events','progress','accepted_actions'])counts[table]=db.prepare('SELECT count(*) n FROM '+table).get().n;
for(const [name,count]of Object.entries(record.counts))if(counts[name]!==count)throw new Error('Recovered learning counts differ.');
for(const table of ['sessions','hosted_sessions','oauth_transactions'])if(db.prepare('SELECT count(*) n FROM '+table).get().n!==0)throw new Error('Recovered access was not revoked.');
const subjects=db.prepare('SELECT id,label,active FROM subject_registry ORDER BY id').all();
if(JSON.stringify(subjects)!==JSON.stringify([{id:'industry',label:'Industry',active:1},{id:'language',label:'Language',active:1},{id:'other',label:'Other',active:1},{id:'technology',label:'Technology',active:1}]))throw new Error('Recovered admin subject registry differs.');
const columns=db.prepare('PRAGMA table_info(auth_identities)').all().map(c=>c.name);
if(columns.join()!=='issuer,subject,user_id,invitation_hash,created_at,access_kind,email')throw new Error('Recovered identity migration differs.');
if(db.prepare("SELECT count(*) n FROM auth_identities WHERE access_kind!='invited' OR email IS NOT NULL").get().n!==0||db.prepare('SELECT count(*) n FROM auth_identities').get().n!==record.preservation.invitedIdentities)throw new Error('Unexpected prepublication identities.');
const catalog=db.prepare('SELECT * FROM public_course_catalog').all();
if(catalog.length!==1||catalog[0].id!=='ll-es-a1-first-conversations'||catalog[0].version!==2||catalog[0].active!==1||catalog[0].auto_enroll!==1||digest(Buffer.from(catalog[0].definition_json))!=='c8e166e662d376276bb41fcba6b8d9a1e55f47ebd6fb637df57903de4d4bbc60')throw new Error('Recovered public starter differs.');
// Build fictional starter content in memory only. Never persist a user, round or event.
const {starterLibrary}=await import(pathToFileURL(join(appRoot,'lib/public-catalog.mjs')));
const probe=starterLibrary({db,subjects:()=>subjects.map(s=>({...s,active:!!s.active}))},'offhost-public-starter-probe','2026-12-05T19:10:00.000Z');
if(probe.sets.length!==2||probe.items.length!==72||probe.events.length||probe.lessonSessions?.length||!probe.sets.some(s=>s.id==='ll-es-a1-first-conversations')||!probe.sets.some(s=>s.title==='Spanish B1 · Conversaciones en Colombia'))throw new Error('Recovered public starters differ.');
db.close();
const acceptance={status:'independent-windows-recovery-passed',snapshot:record.snapshot,sourceCommit,subjectRows:subjects.length,publicCatalogRows:catalog.length,publicSignup:record.publicSignup,publicUserLimit:250,allPriorIdentitiesInvited:true,publicStarterCourses:probe.sets.length,publicStarterIdeas:probe.items.length,sourceSha256:record.checkpointSha256,counts,preservedFingerprint:recovery.preservedFingerprint,cleared:recovery.cleared,requiresFreshSignIn:true,rootOperatorDirectory:record.root};
writeFileSync(join(privateRoot,'offhost-acceptance.json'),JSON.stringify(acceptance,null,2),{flag:'wx',mode:0o600});
console.log(JSON.stringify(acceptance));
