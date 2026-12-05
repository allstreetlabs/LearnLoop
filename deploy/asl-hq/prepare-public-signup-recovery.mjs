// Render off-host verification tools locally; never reads a real recovery key.
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import {join} from 'node:path';
const repo=fileURLToPath(new URL('../..',import.meta.url)),dir='D:/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f/upgrade-materials';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n'),put=(p,b)=>writeFileSync(p,b,{flag:'wx'});
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Recovery template differs.');return s.replace(a,b);};
const pins=JSON.parse(read(dir+'/operator-receipt.json'));
let code=read(join(repo,'scripts/verify-structure-recovery-export.mjs')).replaceAll('2e639b5e85e6e36925e8f6f5710958395b36d8d6',pins.sourceCommit).replaceAll('fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d',pins.sumsSha256).replaceAll('Structural','Public signup').replaceAll('structural','public-signup');
code=once(code,"const encrypted=readFileSync",`if(typeof record.publicSignup!=='boolean'||record.publicUserLimit!==250||record.preservation?.publicCatalogRows!==1||record.preservation?.publicCatalogSha256!=='${pins.publicCatalogSha256}')throw new Error('Public signup recovery contract differs.');
const encrypted=readFileSync`);
code=once(code,"const checkpoint=JSON.parse",`const envBytes=readFileSync(join(retrieved,'config/learnloop.env'));
if(digest(envBytes)!==record.envSha256)throw new Error('Retrieved private configuration pin differs.');
const env={};for(const line of envBytes.toString('utf8').split('\\n').filter(Boolean)){const at=line.indexOf('=');const name=line.slice(0,at);if(!/^[A-Z][A-Z0-9_]*$/.test(name)||Object.hasOwn(env,name))throw new Error('Unexpected configuration key.');env[name]=JSON.parse(line.slice(at+1));}
if(env.LEARNLOOP_PUBLIC_SIGNUP!==String(record.publicSignup)||env.LEARNLOOP_PUBLIC_USER_LIMIT!=='250'||env.LEARNLOOP_AUTH_MODE!=='google')throw new Error('Recovered signup controls differ.');
const checkpoint=JSON.parse`);
code=once(code,"db.close();",`const columns=db.prepare('PRAGMA table_info(auth_identities)').all().map(c=>c.name);
if(columns.join()!=='issuer,subject,user_id,invitation_hash,created_at,access_kind,email')throw new Error('Recovered identity migration differs.');
if(db.prepare(\"SELECT count(*) n FROM auth_identities WHERE access_kind!='invited' OR email IS NOT NULL\").get().n!==0||db.prepare('SELECT count(*) n FROM auth_identities').get().n!==record.preservation.invitedIdentities)throw new Error('Unexpected prepublication identities.');
const catalog=db.prepare('SELECT * FROM public_course_catalog').all();
if(catalog.length!==1||catalog[0].id!=='ll-es-a1-first-conversations'||catalog[0].version!==2||catalog[0].active!==1||catalog[0].auto_enroll!==1||digest(Buffer.from(catalog[0].definition_json))!=='${pins.publicCatalogSha256}')throw new Error('Recovered public starter differs.');
// Build fictional starter content in memory only. Never persist a user, round or event.
const {starterLibrary}=await import(pathToFileURL(join(appRoot,'lib/public-catalog.mjs')));
const probe=starterLibrary({db,subjects:()=>subjects.map(s=>({...s,active:!!s.active}))},'offhost-public-starter-probe','2026-12-05T19:10:00.000Z');
if(probe.sets.length!==2||probe.items.length!==72||probe.events.length||probe.lessonSessions?.length||!probe.sets.some(s=>s.id==='ll-es-a1-first-conversations')||!probe.sets.some(s=>s.title==='Spanish B1 · Conversaciones en Colombia'))throw new Error('Recovered public starters differ.');
db.close();`);
code=once(code,'subjectRows:subjects.length,','subjectRows:subjects.length,publicCatalogRows:catalog.length,publicSignup:record.publicSignup,publicUserLimit:250,allPriorIdentitiesInvited:true,publicStarterCourses:probe.sets.length,publicStarterIdeas:probe.items.length,');
put(join(repo,'scripts/verify-public-signup-recovery-export.mjs'),code);put(dir+'/verify-public-signup-recovery-export.mjs',code);
let ps=read(join(repo,'scripts/verify-structure-recovery.ps1')).replaceAll('fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d',pins.sumsSha256).replaceAll('verify-structure-recovery-export.mjs','verify-public-signup-recovery-export.mjs').replaceAll('structural','public signup');
put(join(repo,'scripts/verify-public-signup-recovery.ps1'),ps);put(dir+'/verify-public-signup-recovery.ps1',ps);
console.log('Public-signup off-host verification tools rendered; no key or learner data opened.');
