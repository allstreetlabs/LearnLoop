// Local rendering only; no private key or learner data is opened here.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';import {join} from 'node:path';import {createHash} from 'node:crypto';
const repo=fileURLToPath(new URL('../..',import.meta.url)),[dir]=process.argv.slice(2);
const read=p=>readFileSync(p,'utf8'),put=(n,t)=>writeFileSync(join(dir,n),t,{flag:'wx'}),pins=JSON.parse(read(join(dir,'operator-receipt.json')));
if(pins.schema!=='learnloop.official-materials/2'||!Array.isArray(pins.adminOwnerSha256s)||!pins.adminOwnerSha256s.length||pins.adminOwnerSha256s.length>20||new Set(pins.adminOwnerSha256s).size!==pins.adminOwnerSha256s.length||pins.adminOwnerSha256s.some(s=>typeof s!=='string'||!/^[a-f0-9]{64}$/.test(s))||JSON.stringify([...pins.adminOwnerSha256s].sort())!==JSON.stringify(pins.adminOwnerSha256s))throw Error('Use the exact bounded-set operator receipt; singular or malformed admin receipts are unsupported');
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Verifier template differs');return s.replace(a,b);};
const section=(s,a,b,t)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('Verifier section differs');return s.slice(0,i)+t+s.slice(j);};
let code=read(join(repo,'scripts/verify-public-signup-recovery-export.mjs')).replaceAll('389491f28ad5dffe7373df4277602b50cc4c37cc',pins.sourceCommit).replaceAll('9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455',pins.sumsSha256);
code=once(code,"if(typeof record.publicSignup!=='boolean'||record.publicUserLimit!==250||record.preservation?.publicCatalogRows!==1||record.preservation?.publicCatalogSha256!=='c8e166e662d376276bb41fcba6b8d9a1e55f47ebd6fb637df57903de4d4bbc60')throw new Error('Public signup recovery contract differs.');",`if(record.status!=='upgrade-private-and-cloud-retrieval-passed'||record.publicSignup!==true||record.publicUserLimit!==250||JSON.stringify(record.adminOwnerSha256s)!==JSON.stringify(${JSON.stringify(pins.adminOwnerSha256s)})||record.unitSha256!=='${pins.unitSha256}'||record.adapterSha256!=='${pins.adapterSha256}'||record.helperSha256!=='${pins.helperSha256}'||record.appStarted!==false||record.unitFileState!=='disabled'||record.root!=='/var/backups/learnloop/${pins.runId}'||!Number.isSafeInteger(record.preservation?.publicCatalogRows)||record.preservation.publicCatalogRows<1)throw Error('Official release recovery contract differs.');
const proofPath=new URL('./official-catalog-migration.mjs',import.meta.url);
if(digest(readFileSync(proofPath))!=='${pins.files['official-catalog-migration.mjs']}')throw Error('Recovery proof tool differs');
const {snapshot,fingerprint}=await import(proofPath);`);
code=once(code,"const {prepareRecovery}=await import",`const capturedDB=new DatabaseSync(join(retrieved,'checkpoint/learnloop.sqlite'),{readOnly:true});
let captured;try{captured=snapshot(capturedDB);}finally{capturedDB.close();}
if(fingerprint(captured)!==record.preservation.afterFingerprint)throw Error('ALL retrieved logical rows/schema differ from protected receipt');
const {prepareRecovery}=await import`);
code=section(code,'if(JSON.stringify(subjects)!==','\ndb.close();',`if(subjects.length!==record.preservation.subjectRows)throw Error('Recovered subject count differs');
const restored=snapshot(db);
if(JSON.stringify(restored.schema)!==JSON.stringify(captured.schema))throw Error('Recovered schema differs');
for(const [name,rows]of Object.entries(captured.rows))if(JSON.stringify(restored.rows[name])!==JSON.stringify(['sessions','hosted_sessions','oauth_transactions'].includes(name)?[]:rows))throw Error('Recovered logical rows differ');
const {readConfig}=await import(pathToFileURL(join(appRoot,'lib/config.mjs'))),config=readConfig(env);
if(!config.adminOwners.length||JSON.stringify(config.adminOwners.map(owner=>digest(Buffer.from(owner))).sort())!==JSON.stringify(record.adminOwnerSha256s))throw Error('Recovered admin selection differs');
for(const owner of config.adminOwners){
 const identity=db.prepare('SELECT * FROM auth_identities WHERE user_id=?').get(owner),invitation=config.accounts.find(a=>a.ownerId===owner);
 if(!invitation||!identity||identity.access_kind!=='invited'||(invitation.selector!=='sub:'+identity.subject&&digest(Buffer.from(invitation.selector))!==identity.invitation_hash))throw Error('Recovered admin invitation differs');
}
const catalog=db.prepare('SELECT * FROM public_course_catalog').all(),versions=db.prepare('SELECT * FROM curated_course_revisions').all(),drafts=db.prepare('SELECT * FROM curated_course_drafts').all();
if(catalog.length!==record.preservation.publicCatalogRows||versions.length!==record.preservation.officialRevisionRows||drafts.length!==record.preservation.adminDraftRows)throw Error('Recovered global catalog counts differ');
// Build fictional starter content in memory only, with no persisted profile/event.
const {starterLibrary}=await import(pathToFileURL(join(appRoot,'lib/public-catalog.mjs')));
const probe=starterLibrary({db,subjects:()=>subjects.map(s=>({...s,active:!!s.active}))},'offhost-starter-probe','2026-12-08T00:00:00.000Z');
const expectedNative=catalog.filter(c=>c.auto_enroll).map(c=>c.id);
if(probe.sets.length!==expectedNative.length+1||probe.events.length||probe.lessonSessions?.length||expectedNative.some(id=>!probe.sets.some(s=>s.id===id))||!probe.sets.some(s=>s.title==='Spanish B1 · Conversaciones en Colombia'))throw Error('Recovered public starter availability differs');
`);
code=code.replace('allPriorIdentitiesInvited:true,','adminOwnerSha256s:record.adminOwnerSha256s,officialRevisionRows:versions.length,adminDraftRows:drafts.length,allLogicalRowsVerified:true,');
put('verify-official-recovery-export.mjs',code);
let ps=read(join(repo,'scripts/verify-public-signup-recovery.ps1')).replaceAll('9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455',pins.sumsSha256).replaceAll('verify-public-signup-recovery-export.mjs','verify-official-recovery-export.mjs');
ps=once(ps,"$ErrorActionPreference='Stop'",`$ErrorActionPreference='Stop'
if ($PSVersionTable.PSEdition -ne 'Core' -or $PSVersionTable.PSVersion.Major -lt 7) {throw 'Use the bundled PowerShell 7; Windows PowerShell 5.1 is unsupported'}
$nodePath=(Get-Command node).Source
if ((& $nodePath -p 'process.versions.node.split(".")[0]') -ne '24') {throw 'Select the bundled Node 24 on the session PATH'}
if ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $PSScriptRoot 'verify-official-recovery-export.mjs')).Hash.ToLowerInvariant() -ne '${createHash('sha256').update(code).digest('hex')}') {throw 'Pinned recovery verifier differs'}`);
put('verify-official-recovery.ps1',ps);
const receipt={schema:'learnloop.official-recovery-tools/1',sourceCommit:pins.sourceCommit,runId:pins.runId,files:Object.fromEntries(['verify-official-recovery-export.mjs','verify-official-recovery.ps1','official-catalog-migration.mjs'].map(n=>[n,createHash('sha256').update(readFileSync(join(dir,n))).digest('hex')]))};put('recovery-tools-receipt.json',JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify(receipt));
