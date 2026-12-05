// Windows-only fictional recovery envelope. Never opens a production key or learner DB.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';import {join} from 'node:path';import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';
const [privateRoot,publicKeyPath]=process.argv.slice(2),base='D:/Codex/LearnLoop',app=base+'/releases/public-google-a1-b1-20261205-389491f/app',materials=base+'/releases/public-google-a1-b1-20261205-389491f/upgrade-materials';
if(process.platform!=='win32'||!privateRoot.startsWith(base+'/private/')&&!privateRoot.startsWith('D:\\Codex\\LearnLoop\\private\\'))throw new Error('Use only the named private D rehearsal root.');
const digest=b=>createHash('sha256').update(b).digest('hex');let source;
for(const name of readdirSync(base+'/tests/public-signup-release').filter(n=>n.startsWith('migration-'))){
 const candidate=join(base,'tests/public-signup-release',name,'learnloop.sqlite');let db;
 try{db=new DatabaseSync(candidate,{readOnly:true});if(db.prepare('PRAGMA table_info(auth_identities)').all().length===7&&db.prepare('SELECT count(*) n FROM items').get().n===224&&db.prepare("SELECT count(*) n FROM auth_identities WHERE subject IN ('pilot-one','pilot-two')").get().n===2&&db.prepare('SELECT count(*) n FROM public_course_catalog').get().n===1){source=candidate;break;}}catch{}finally{db?.close();}
}
if(!source)throw new Error('Run synthetic package migration rehearsals first.');
const {captureData}=await import(pathToFileURL(app+'/scripts/capture-data.mjs')),checkpoint=await captureData({source,destination:join(privateRoot,'capture-stage'),releaseSha:'389491f28ad5dffe7373df4277602b50cc4c37cc'}),pins=JSON.parse(readFileSync(materials+'/operator-receipt.json'));
const env={NODE_ENV:'production',LEARNLOOP_AUTH_MODE:'google',LEARNLOOP_PUBLIC_ORIGIN:'https://learn.allstreetlabs.com',LEARNLOOP_PORT:'8830',LEARNLOOP_DATA_DIR:'/var/lib/learnloop',GOOGLE_REDIRECT_URI:'https://learn.allstreetlabs.com/auth/google/callback',GOOGLE_CLIENT_ID:'fixture.apps.googleusercontent.com',GOOGLE_CLIENT_SECRET:'FICTIONAL_NOT_A_CREDENTIAL',LEARNLOOP_GOOGLE_ACCOUNTS:JSON.stringify([{sub:'pilot-one',ownerId:'local-owner'},{sub:'pilot-two',ownerId:'fixture-two'}]),LEARNLOOP_PUBLIC_SIGNUP:'true',LEARNLOOP_PUBLIC_USER_LIMIT:'250'};
const raw={
 'checkpoint/learnloop.sqlite':readFileSync(join(checkpoint.directory,'learnloop.sqlite')),'checkpoint/manifest.json':readFileSync(join(checkpoint.directory,'manifest.json')),
 'config/learnloop.env':Buffer.from(Object.entries(env).map(([k,v])=>k+'='+JSON.stringify(v)+'\n').join('')),
 'config/learnloop.service':readFileSync(materials+'/learnloop.service'),'config/backup-learnloop.conf':Buffer.from('FICTIONAL backup drop-in; not installed\n'),
 'config/Caddyfile.learnloop':readFileSync(app+'/deploy/asl-hq/Caddyfile.learnloop'),'config/release.json':readFileSync(app+'/release.json'),'config/SHA256SUMS':readFileSync(app+'/SHA256SUMS')
};
const manifest={schema:'learnloop.hq-backup/1',sourceCommit:pins.sourceCommit,sha256:Object.fromEntries(Object.entries(raw).map(([k,b])=>[k,digest(b)]))};raw['manifest.json']=Buffer.from(JSON.stringify(manifest));
const snapshot='f'.repeat(64),payload={schema:'learnloop.recovery-export/1',snapshot,files:Object.fromEntries(Object.entries(raw).map(([k,b])=>[k,b.toString('base64')]))};
execFileSync(process.execPath,[materials+'/encrypt-recovery.mjs',publicKeyPath,join(privateRoot,'recovery-export.enc')],{input:JSON.stringify(payload),windowsHide:true,stdio:['pipe','pipe','pipe']});
const db=new DatabaseSync(join(checkpoint.directory,'learnloop.sqlite'),{readOnly:true});const counts=Object.fromEntries(['users','items','sources','item_revisions','review_events','progress','accepted_actions'].map(n=>[n,db.prepare('SELECT count(*) n FROM '+n).get().n]));db.close();
const record={sourceCommit:pins.sourceCommit,snapshot,checkpointSha256:checkpoint.files[0].sha256,encryptedExportSha256:digest(readFileSync(join(privateRoot,'recovery-export.enc'))),unitSha256:digest(raw['config/learnloop.service']),dropinSha256:digest(raw['config/backup-learnloop.conf']),envSha256:digest(raw['config/learnloop.env']),counts,publicSignup:true,publicUserLimit:250,preservation:{publicCatalogRows:1,publicCatalogSha256:pins.publicCatalogSha256,invitedIdentities:2},root:'FICTIONAL-local-rehearsal-only'};
writeFileSync(join(privateRoot,'deployment-result.json'),JSON.stringify(record),{flag:'wx',mode:0o600});console.log(JSON.stringify({status:'synthetic-envelope-prepared',counts}));
