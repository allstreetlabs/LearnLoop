// Off-host acceptance: key arrives only on stdin; no cloud credentials are used.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {privateDecrypt,createDecipheriv,createHash,constants} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
const [privateRoot,appRoot]=process.argv.slice(2);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const record=JSON.parse(readFileSync(join(privateRoot,'deployment-result.json'),'utf8'));
const sourceCommit='2e639b5e85e6e36925e8f6f5710958395b36d8d6',sumHash='fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d';
if(record.sourceCommit!==sourceCommit||JSON.parse(readFileSync(join(appRoot,'release.json'),'utf8')).sourceCommit!==sourceCommit||digest(readFileSync(join(appRoot,'SHA256SUMS')))!==sumHash)throw new Error('Structural recovery provenance differs.');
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
if(manifest.schema!=='learnloop.hq-backup/1'||manifest.sourceCommit!==sourceCommit||Object.keys(manifest.sha256||{}).length!==required.size-1)throw new Error('Incomplete structural retrieval manifest.');
if(JSON.parse(readFileSync(join(retrieved,'config/release.json'),'utf8')).sourceCommit!==sourceCommit||digest(readFileSync(join(retrieved,'config/SHA256SUMS')))!==sumHash)throw new Error('Retrieved application provenance differs.');
if(digest(readFileSync(join(retrieved,'config/learnloop.service')))!==record.unitSha256||digest(readFileSync(join(retrieved,'config/backup-learnloop.conf')))!==record.dropinSha256)throw new Error('Retrieved service/config pins differ.');
for(const [name,sha]of Object.entries(manifest.sha256)){
 if(!required.has(name)||name==='manifest.json'||digest(readFileSync(join(retrieved,name)))!==sha)throw new Error('Retrieved file hash differs.');
}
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
db.close();
const acceptance={status:'independent-windows-recovery-passed',snapshot:record.snapshot,sourceCommit,subjectRows:subjects.length,sourceSha256:record.checkpointSha256,counts,preservedFingerprint:recovery.preservedFingerprint,cleared:recovery.cleared,requiresFreshSignIn:true,rootOperatorDirectory:record.root};
writeFileSync(join(privateRoot,'offhost-acceptance.json'),JSON.stringify(acceptance,null,2),{flag:'wx',mode:0o600});
console.log(JSON.stringify(acceptance));
