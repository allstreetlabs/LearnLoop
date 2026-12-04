// Preparation only. Reads public reviewed artifacts; never connects to HQ.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const repo='D:/Codex/LearnLoop/work/structure-20261203',out='D:/Codex/LearnLoop/releases/structure-20261203-2e639b5',prior='D:/Codex/LearnLoop/releases/pilot-b1-20261203-df4759762c80',dir=out+'/upgrade-materials';
const source='2e639b5e85e6e36925e8f6f5710958395b36d8d6',old='df4759762c8044dd978a0545106fc603003e23c7',run='upgrade-20261204T045100Z';
const sha=b=>createHash('sha256').update(b).digest('hex'),read=p=>readFileSync(p,'utf8'),put=(p,t)=>writeFileSync(p,t,{flag:'wx'});
const once=(text,a,b)=>{if(text.split(a).length!==2)throw Error('Expected one replacement: '+a.slice(0,70));return text.replace(a,b);};
const receipt=JSON.parse(read(out+'/release-receipt.json'));if(receipt.sourceCommit!==source||receipt.fileCount!==147)throw Error('Unexpected package');
const sums=sha(readFileSync(out+'/app/SHA256SUMS')),oldSums=sha(readFileSync(prior+'/app/SHA256SUMS'));
const oldUnit=read(prior+'/upgrade-materials/learnloop.service'),oldAdapter=read(prior+'/upgrade-materials/learnloop-backup.py'),oldHelper=read(prior+'/upgrade-materials/hq-scheduled-backup.py');
if(sha(oldUnit)!=='acc85cc99e58cbf71c48497039f9ed509e21ef395f23506edae69d2b6cb2e1b6'||sha(oldAdapter)!=='85cab9f00fd687a4d0523e8d602db5df0481338f75c936d8c58234694cd798a1'||sha(oldHelper)!=='86453a93e760ff6c040221bb0a6331ae5781d8830090391d260ac922e01e2e43')throw Error('Old artifact differs');
if(oldUnit.split(old).length!==4)throw Error('Expected three unit paths');const unit=oldUnit.replaceAll(old,source);
let adapter=once(oldAdapter,old,source);adapter=once(adapter,oldSums,sums);adapter=once(adapter,'len(entries) != 138','len(entries) != 147');
const helper=once(oldHelper,sha(oldAdapter),sha(adapter));
mkdirSync(dir);for(const [name,data]of Object.entries({'learnloop.service':unit,'learnloop.service.before':oldUnit,'learnloop-backup.py':adapter,'hq-scheduled-backup.py':helper}))put(dir+'/'+name,data);
copyFileSync(out+'/'+receipt.archive,dir+'/learnloop-app.tar.gz');
for(const name of ['base-operator.py','encrypt-recovery.mjs','recovery-public.pem'])copyFileSync(prior+'/upgrade-materials/'+name,dir+'/'+name);
let prep=read(repo+'/deploy/asl-hq/prepare-upgrade.py');
const replacements=[['df4759762c8044dd978a0545106fc603003e23c7',source],['1ff42455a178164cc72eca59a561df735f583bbf',old],['7c1eb5458c11eb960f43343a8bfc0f9db1830d54d7522b8df11f16959352fd25',sha(oldUnit)],['a839c97e69a6e1f8439191e9040b2238c63502ddb3543e7328dc2dea6e614f29',sha(oldAdapter)],['fec942595cca9588a240ed31782f7463ce4d39b494b51a039dca9b6dba9544f6',sha(oldHelper)],['03467cbf15e54448cee68863006fa15305d88d2251c0d4f9b20e9efbe3db6112',receipt.archiveSha256],['acc85cc99e58cbf71c48497039f9ed509e21ef395f23506edae69d2b6cb2e1b6',sha(unit)],['85cab9f00fd687a4d0523e8d602db5df0481338f75c936d8c58234694cd798a1',sha(adapter)],['65996bf20cefd866be15bd68b4a1c6d1db3e73ca41313d2b891f0d13eb9f08d8',sums]];
// Simultaneous replacement avoids turning the newly inserted old pins into new pins.
const replaceMap=new Map(replacements),pattern=new RegExp([...replaceMap.keys()].join('|'),'g');prep=prep.replace(pattern,x=>replaceMap.get(x));
prep=once(prep,'len(entries)!=138','len(entries)!=147');prep=once(prep,"'3ffbfd714fcfab928b21fd5dd680d8fc032ba180fed95987d3b2edec4f86ca48'",JSON.stringify(oldSums));prep=once(prep,".replace('len(entries) != 138','len(entries) != 119')",".replace('len(entries) != 147','len(entries) != 138')");prep=prep.replaceAll('prepare-upgrade.py','prepare-structure.py');
put(dir+'/prepare-structure.py',prep);put(repo+'/deploy/asl-hq/prepare-structure.py',prep);
const extras=Object.fromEntries(['base-operator.py','encrypt-recovery.mjs','recovery-public.pem','hq-scheduled-backup.py'].map(name=>[name,sha(readFileSync(dir+'/'+name))]));
const supplement=JSON.stringify({schema:'learnloop.upgrade-continuation/1',runId:run,sourceCommit:source,files:extras},null,2)+'\n';put(dir+'/continuation-manifest-structure.json',supplement);
let continuation=read(repo+'/deploy/asl-hq/continue-upgrade.py');
const rep=new Map([...replacements,['86453a93e760ff6c040221bb0a6331ae5781d8830090391d260ac922e01e2e43',sha(helper)],['fdc69e5bd18ad71d80b625f83f3023e490f24f3c50c7b898830f672e0338fb46',sha(prep)],['8f82cf44546410d826d96b7dc1ed3164d8f9f510ec63bcedfccbfe10b9e3ae22',sha(supplement)]]);
continuation=continuation.replace(new RegExp([...rep.keys()].join('|'),'g'),x=>rep.get(x));
continuation=continuation.replaceAll('upgrade-20261203T103000Z',run).replaceAll('prepare-upgrade.py','prepare-structure.py').replaceAll('continuation-manifest-v3.json','continuation-manifest-structure.json').replaceAll('!=138','!=147');
const start=continuation.indexOf('def preserved(before,after):'),end=continuation.indexOf('\ndef counts(path):',start);if(start<0||end<0)throw Error('Preservation function missing');
continuation=continuation.slice(0,start)+`def preserved(before,after):
 a,b=rows(before),rows(after)
 if set(b)!=set(a)|{'subject_registry'}:raise ValueError('Unexpected database table scope change')
 for name,old_rows in a.items():
  if old_rows!=b[name]:raise ValueError('Existing learner/identity evidence changed')
 expected={('language','Language',1),('industry','Industry',1),('technology','Technology',1),('other','Other',1)}
 registry={(r['id'],r['label'],r['active']) for r in b['subject_registry'].values()}
 if 'subject_registry' not in a and registry!=expected:raise ValueError('Unexpected default subject registry')
 fingerprint=hashlib.sha256(json.dumps({n:sorted(v.values(),key=lambda r:json.dumps(r,sort_keys=True)) for n,v in a.items()},sort_keys=True).encode()).hexdigest()
 return {'preservedBeforeFingerprint':fingerprint,'newItems':0,'owners':len(a['users']),'subjectRows':len(registry)}
`+continuation.slice(end);
const migrationStart=continuation.indexOf("  account=pwd.getpwnam('learnloop');command="),migrationEnd=continuation.indexOf("  checkpoint(record,'switch-unit-current-and-dedicated-backup-pins')",migrationStart);if(migrationStart<0||migrationEnd<0)throw Error('Migration block missing');
continuation=continuation.slice(0,migrationStart)+`  account=pwd.getpwnam('learnloop')
  script="const {openStore}=await import(process.argv[1]);const s=await openStore(process.argv[2]);s.close();"
  command=[NODE,'--input-type=module','-e',script,(RELEASE/'lib/storage.mjs').as_uri(),DATA.parent]
  env={'PATH':'/usr/bin:/bin','HOME':str(DATA.parent),'LC_ALL':'C.UTF-8'}
  checkpoint(record,'initialize-admin-subject-registry-without-course-import')
  run(command,env=env,user=account.pw_uid,group=account.pw_gid)
  record['dataApplied']=True;write_json(ROOT/'upgrade-state.json',record)
  old_adapter['capture'](ROOT/'after-migration-before-switch')
  after=ROOT/'after-migration-before-switch/checkpoint/learnloop.sqlite';proof=preserved(before,after)
  record['preservation']=proof;write_json(ROOT/'upgrade-state.json',record)
`+continuation.slice(migrationEnd);
put(dir+'/continue-structure.py',continuation);put(repo+'/deploy/asl-hq/continue-structure.py',continuation);
const files=Object.fromEntries(['learnloop-app.tar.gz','learnloop.service','learnloop-backup.py'].map(name=>[name,sha(readFileSync(dir+'/'+name))]));
put(dir+'/upgrade-manifest.json',JSON.stringify({schema:'learnloop.upgrade-stage/1',sourceCommit:source,runId:run,files},null,2)+'\n');
const result={schema:'learnloop.structure-upgrade-materials/1',sourceCommit:source,runId:run,archiveSha256:receipt.archiveSha256,sumsSha256:sums,fileCount:147,unitSha256:sha(unit),adapterSha256:sha(adapter),helperSha256:sha(helper),prepareSha256:sha(prep),continueSha256:sha(continuation),stageManifestSha256:sha(readFileSync(dir+'/upgrade-manifest.json')),supplementSha256:sha(supplement)};
put(dir+'/materials-receipt.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
