// Local rendering only. Resulting attended operators must be reviewed, never auto-run.
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';import {join} from 'node:path';
const repo=fileURLToPath(new URL('../..',import.meta.url)),base='D:/Codex/LearnLoop/releases/',out=base+'public-google-a1-b1-20261205-389491f/upgrade-materials',prior=base+'structure-20261203-2e639b5/upgrade-materials';
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n'),sha=b=>createHash('sha256').update(b).digest('hex'),put=(p,b)=>{if(process.argv.includes('--check-existing')){if(!readFileSync(p).equals(Buffer.from(b)))throw Error('Generated material differs: '+p);}else writeFileSync(p,b,{flag:'wx'});},m=JSON.parse(read(out+'/materials-receipt.json'));
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Template scope differs: '+a.slice(0,80));return s.replace(a,b);};
const between=(s,a,b,value)=>{const start=s.indexOf(a),end=s.indexOf(b,start);if(start<0||end<0)throw Error('Template section missing.');return s.slice(0,start)+value+s.slice(end);};
const {checkedCourse}=await import('file:///'+base+'public-google-a1-b1-20261205-389491f/app/lib/courses.mjs');
const {DEFAULT_SUBJECTS}=await import('file:///'+base+'public-google-a1-b1-20261205-389491f/app/public/course-schema.js');
const definition=JSON.parse(read(base+'public-google-a1-b1-20261205-389491f/app/content/spanish-first-conversations/course.json'));definition.version=2;definition.description=definition.description.replace('Local review candidate, not a complete A1 qualification.','An introductory course, not a complete A1 qualification.');
const catalogSha=sha(JSON.stringify(checkedCourse(definition,{subjects:DEFAULT_SUBJECTS})));
const replacements=new Map([
 ['2e639b5e85e6e36925e8f6f5710958395b36d8d6',m.sourceCommit],['df4759762c8044dd978a0545106fc603003e23c7',m.oldSourceCommit],
 ['acc85cc99e58cbf71c48497039f9ed509e21ef395f23506edae69d2b6cb2e1b6',m.oldUnitSha256],['46e59a0ca202ed0742d411a2687f98b1d6aeee1d65d8e2a098e30fd71d9dab27',m.unitSha256],
 ['85cab9f00fd687a4d0523e8d602db5df0481338f75c936d8c58234694cd798a1',m.oldAdapterSha256],['fef346407856adffb7ea8ac56a3daa4f1f37835e6a9c81648357ba7279ce03be',m.adapterSha256],
 ['86453a93e760ff6c040221bb0a6331ae5781d8830090391d260ac922e01e2e43',m.oldHelperSha256],['ef286ca741042338668d460133b713f870e3de2248ae841e6e012909fdf54738',m.helperSha256],
 ['589ba462c51c041e96942aed5bdeadf56cc8f3eb6e32ab6734eb404c56bb529d',m.archiveSha256],['fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d',m.sumsSha256],['65996bf20cefd866be15bd68b4a1c6d1db3e73ca41313d2b891f0d13eb9f08d8','fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d']
]);
const mapped=s=>s.replace(new RegExp([...replacements.keys()].join('|'),'g'),x=>replacements.get(x));
let prep=mapped(read(prior+'/prepare-structure.py')).replaceAll('prepare-structure.py','prepare-public-signup.py').replaceAll('len(entries)!=147','len(entries)!=177');
prep=once(prep,"EXPECTED={","EXPECTED={\n '/etc/learnloop/learnloop.env':'"+m.oldEnvSha256+"',");
prep=once(prep,".replace('len(entries) != 147','len(entries) != 138')",".replace('len(entries) != 177','len(entries) != 147')");
put(out+'/prepare-public-signup.py',prep);put(join(repo,'deploy/asl-hq/prepare-public-signup.py'),prep);
const extras=Object.fromEntries(['base-operator.py','encrypt-recovery.mjs','recovery-public.pem','hq-scheduled-backup.py','public-signup-migration.mjs'].map(name=>[name,sha(readFileSync(out+'/'+name))]));
const supplement=JSON.stringify({schema:'learnloop.upgrade-continuation/1',runId:m.runId,sourceCommit:m.sourceCommit,files:extras},null,2)+'\n';put(out+'/continuation-manifest-public.json',supplement);
let continuation=mapped(read(prior+'/continue-structure.py')).replaceAll('upgrade-20261204T045100Z',m.runId).replaceAll('prepare-structure.py','prepare-public-signup.py').replaceAll('continuation-manifest-structure.json','continuation-manifest-public.json').replaceAll('!=147','!=177');
continuation=once(continuation,'import argparse,hashlib,json,os,pathlib,pwd,re,shutil,socket,sqlite3,stat,subprocess,sys,time','import argparse,hashlib,json,os,pathlib,pwd,re,shutil,socket,sqlite3,stat,subprocess,sys,time,urllib.request');
continuation=once(continuation,"'fa2f9c4aae8c0db11c794e2df6f58a21ce4b1d162d46c65c8955527abc5c6e16'",JSON.stringify(sha(prep)));
continuation=once(continuation,"'df13703e889958a2ec4657711913e426887f446f89af402b68953e700562ad2b'",JSON.stringify(sha(supplement)));
continuation=once(continuation,"'hq-scheduled-backup.py':NEW_HELPER}","'hq-scheduled-backup.py':NEW_HELPER,'public-signup-migration.mjs':'"+m.migrationSha256+"'}");
continuation=once(continuation,"phase='startup'",`ENV_BASE='${m.oldEnvSha256}'
CATALOG_SHA='${catalogSha}'
WORKER=pathlib.Path('/opt/learnloop/operators')/ROOT.name/'public-signup-migration.mjs'
phase='startup'`);
continuation=once(continuation," if stat.S_IMODE(ENV.stat().st_mode)!=0o640:raise ValueError('Private configuration permissions differ')",` if stat.S_IMODE(ENV.stat().st_mode)!=0o640:raise ValueError('Private configuration permissions differ')
 allowed={ENV_BASE}
 if (ROOT/'upgrade-state.json').exists():
  record=json.loads(protected(ROOT/'upgrade-state.json').read_text());allowed.update(record.get(k) for k in ['publicEnvSha256','disabledEnvSha256'] if record.get(k))
 if sha(ENV) not in allowed:raise ValueError('Unknown private configuration; preserve concurrent owner changes')`);
continuation=between(continuation,'def preserved(before,after):','\ndef counts(path):',`def preserved(before,after):
 a,b=rows(before),rows(after)
 if set(b)!=set(a)|{'public_course_catalog'} or 'public_course_catalog' in a:raise ValueError('Unexpected migration table scope')
 for name,old in a.items():
  expected={key:{**row,'access_kind':'invited','email':None} for key,row in old.items()} if name=='auth_identities' else old
  if expected!=b[name]:raise ValueError('Existing learner or identity evidence changed')
 catalog=list(b['public_course_catalog'].values())
 if len(catalog)!=1 or catalog[0]['id']!='ll-es-a1-first-conversations' or catalog[0]['version']!=2 or catalog[0]['active']!=1 or catalog[0]['auto_enroll']!=1 or hashlib.sha256(catalog[0]['definition_json'].encode()).hexdigest()!=CATALOG_SHA:raise ValueError('Public starter differs')
 fingerprint=hashlib.sha256(json.dumps({n:sorted(v.values(),key=lambda r:json.dumps(r,sort_keys=True)) for n,v in a.items()},sort_keys=True).encode()).hexdigest()
 return {'preservedBeforeFingerprint':fingerprint,'newItems':0,'owners':len(a['users']),'invitedIdentities':len(a['auth_identities']),'publicCatalogRows':1,'publicCatalogSha256':CATALOG_SHA}
`);
const workerSource=read(join(repo,'deploy/asl-hq/continue-public-signup-worker-v2.py'));
if(sha(workerSource)!=='d64c36525343eb2b32e3a58d051aff73827ff2b7fb2fa56ad40515724a3cb0f3')throw Error('Reviewed worker helper source differs.');
const workerStart=workerSource.indexOf('def verify_worker_launch():'),workerEnd=workerSource.indexOf('def configured_environment():',workerStart);
if(workerStart<0||workerEnd<0)throw Error('Reviewed worker helper boundaries differ.');
const workerFunctions=workerSource.slice(workerStart,workerEnd);
const configFunctions=`
${workerFunctions}
def configured_environment():
 protected(ENV);values={}
 for line in ENV.read_text().splitlines():
  if not line:continue
  name,raw=line.split('=',1)
  if not re.fullmatch('[A-Z][A-Z0-9_]*',name) or name in values:raise ValueError('Unexpected or duplicate private configuration key')
  value=json.loads(raw)
  if not isinstance(value,str) or any(ord(c)<32 for c in value):raise ValueError('Private configuration value differs')
  values[name]=value
 required={'NODE_ENV','LEARNLOOP_AUTH_MODE','LEARNLOOP_PUBLIC_ORIGIN','LEARNLOOP_PORT','LEARNLOOP_DATA_DIR','GOOGLE_REDIRECT_URI','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','LEARNLOOP_GOOGLE_ACCOUNTS'}
 if set(values) not in (required,required|{'LEARNLOOP_PUBLIC_SIGNUP','LEARNLOOP_PUBLIC_USER_LIMIT'}):raise ValueError('Private configuration scope differs')
 return {**values,'PATH':'/usr/bin:/bin','HOME':str(DATA.parent),'LC_ALL':'C.UTF-8'}

def verify_signup_mode(expected):
 request=urllib.request.Request('http://127.0.0.1:8830/api/auth',headers={'Host':'learn.allstreetlabs.com','X-Forwarded-Proto':'https','X-Forwarded-For':'127.0.0.1'})
 with urllib.request.urlopen(request,timeout=5) as response:
  result=json.loads(response.read(4097))
  if response.status!=200 or result!={'mode':'google','publicSignup':expected,'authenticated':False}:raise ValueError('Effective signup mode differs')

def migration(mode,fingerprint=None):
 verified(WORKER,EXTRAS['public-signup-migration.mjs']);account=pwd.getpwnam('learnloop')
 command=[NODE,WORKER,mode,RELEASE,DATA.parent]+([fingerprint] if fingerprint else [])
 result=json.loads(run(command,env=configured_environment(),user=account.pw_uid,group=account.pw_gid,cwd='/'))
 if result.get('mode')!=mode or result.get('newItems')!=0 or result.get('owners')!=2 or result.get('publicCatalogRows')!=1 or result.get('publicCatalogSha256')!=CATALOG_SHA:raise ValueError('Migration proof differs')
 return result

def prepare_public_environment(record):
 verified(ENV,ENV_BASE);raw=ENV.read_bytes()
 if re.search(br'(?m)^\\s*(?:export\\s+)?LEARNLOOP_PUBLIC_(?:SIGNUP|USER_LIMIT)\\s*=',raw):raise ValueError('Existing public controls need separate review')
 prefix=raw+(b'' if raw.endswith(b'\\n') else b'\\n')
 for name,value in [('public-enabled.env',b'true'),('public-disabled.env',b'false')]:
  content=prefix+b'LEARNLOOP_PUBLIC_SIGNUP="'+value+b'"\\nLEARNLOOP_PUBLIC_USER_LIMIT="250"\\n'
  with (ROOT/name).open('xb') as f:f.write(content)
  (ROOT/name).chmod(0o600)
 record['publicEnvSha256']=sha(ROOT/'public-enabled.env');record['disabledEnvSha256']=sha(ROOT/'public-disabled.env');write_json(ROOT/'upgrade-state.json',record)

def enable_public_environment(record):
 verified(ROOT/'public-enabled.env',record['publicEnvSha256']);verified(ENV,ENV_BASE)
 base['atomic_copy'](ROOT/'public-enabled.env',ENV,ENV_BASE,0o640)
 if sha(ENV)!=record['publicEnvSha256'] or ENV.stat().st_gid!=pwd.getpwnam('learnloop').pw_gid or stat.S_IMODE(ENV.stat().st_mode)!=0o640:raise ValueError('Private configuration install differs')
 record['envSha256']=record['publicEnvSha256'];write_json(ROOT/'upgrade-state.json',record)

`;
continuation=once(continuation,'def apply_upgrade():',configFunctions+'def apply_upgrade():');
continuation=once(continuation," for path,name in [(UNIT,'service.before'),(ADAPTER,'adapter.before'),(HELPER,'shared-helper.before')]:"," for path,name in [(UNIT,'service.before'),(ADAPTER,'adapter.before'),(HELPER,'shared-helper.before'),(ENV,'environment.before')]:");
continuation=between(continuation,"  account=pwd.getpwnam('learnloop')\n  script=", "  checkpoint(record,'switch-unit-current-and-dedicated-backup-pins')",`  checkpoint(record,'preview-public-signup-migration')
  install_worker();prepare_public_environment(record);preview=migration('preview')
  record['migrationPreview']=preview;record['migrationStarted']=True;write_json(ROOT/'upgrade-state.json',record)
  checkpoint(record,'migrate-only-auth-columns-and-public-starter-registry')
  applied=migration('apply',preview['preservedBeforeFingerprint'])
  record['dataApplied']=True;record['migrationApplied']=applied;write_json(ROOT/'upgrade-state.json',record)
  old_adapter['capture'](ROOT/'after-migration-before-switch')
  after=ROOT/'after-migration-before-switch/checkpoint/learnloop.sqlite';proof=preserved(before,after)
  record['preservation']=proof;write_json(ROOT/'upgrade-state.json',record)
`);
continuation=once(continuation,"  checkpoint(record,'switch-unit-current-and-dedicated-backup-pins');switch_files()","  checkpoint(record,'switch-unit-current-and-dedicated-backup-pins');switch_files()\n  checkpoint(record,'enable-public-signup-in-protected-config');enable_public_environment(record)");
continuation=once(continuation,"'appStarted':False,'unitFileState':prop('learnloop.service','UnitFileState')","'appStarted':False,'unitFileState':prop('learnloop.service','UnitFileState'),'envSha256':sha(ENV),'publicSignup':True,'publicUserLimit':250");
continuation=once(continuation,"    if record.get('dataApplied'):switch_files()","    if record.get('migrationStarted'):switch_files()");
continuation=once(continuation," if sha(ENV)!=record['envSha256'] or state('learnloop.service')", " if sha(ENV)!=record.get('publicEnvSha256') or sha(ENV)!=record['envSha256'] or state('learnloop.service')");
continuation=once(continuation,"'unitFileState':prop('learnloop.service','UnitFileState')}\n  write_json(ROOT/'publication-result.json'","'unitFileState':prop('learnloop.service','UnitFileState'),'publicSignup':True,'publicUserLimit':250,'envSha256':sha(ENV)}\n  write_json(ROOT/'publication-result.json'");
continuation=once(continuation,"  base['verify_private_unit']();baseline(True);backup_context()","  verify_signup_mode(True);base['verify_private_unit']();baseline(True);backup_context()");
const disable=`
def disable_public():
 record=json.loads(protected(ROOT/'upgrade-state.json').read_text())
 if record.get('phase')!='published-awaiting-live-acceptance' or (ROOT/'public-disabled-result.json').exists():raise ValueError('Inspect exact published state; no blind containment replay')
 baseline(True);verified(ENV,record['publicEnvSha256']);verified(ROOT/'public-disabled.env',record['disabledEnvSha256']);backup_context()
 if state('learnloop.service')!='active' or state('asl-hq-encrypted-backup.timer')!='active' or state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Containment window differs')
 record['containmentOriginalUnitFileState']=prop('learnloop.service','UnitFileState');record['containmentStarted']=True;write_json(ROOT/'upgrade-state.json',record)
 try:
  record['containmentBeforeBackup']=combined_backup();disable_own_boot(NEW_UNIT)
  record['timerPaused']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','asl-hq-encrypted-backup.timer'])
  if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup is active; do not change config')
  run(['systemctl','stop','learnloop.service'])
  if state('learnloop.service')!='inactive':raise ValueError('App did not stop')
  backup_context()['capture'](ROOT/'before-public-disable')
  base['atomic_copy'](ROOT/'public-disabled.env',ENV,record['publicEnvSha256'],0o640)
  record['envSha256']=record['disabledEnvSha256'];write_json(ROOT/'upgrade-state.json',record)
  verified(ENV,record['disabledEnvSha256']);record['containmentBackup']=combined_backup()
  run(['systemctl','start','learnloop.service']);base['health']();verify_signup_mode(False);base['verify_private_unit']()
  verified(ENV,record['disabledEnvSha256'])
  if record['containmentOriginalUnitFileState']=='enabled':run(['systemctl','enable','learnloop.service']);check_boot('enabled')
  result={'status':'public-access-disabled-data-preserved','sourceCommit':SOURCE,'publicSignup':False,'allPublicSessionsDenied':True,'invitedAccessRetained':True,'envSha256':sha(ENV),'backup':record['containmentBackup']}
  write_json(ROOT/'public-disabled-result.json',result,True);emit('public-access-disabled',**result)
 except BaseException:
  run(['systemctl','stop','learnloop.service']);disable_own_boot(NEW_UNIT);raise
 finally:maintain_timer(record)

`;
continuation=once(continuation,'def main():',disable+'def main():');continuation=once(continuation,"choices=['apply','publish']","choices=['apply','publish','disable-public']");continuation=once(continuation,"  else:publish(args.verified_snapshot,args.verified_source_sha)","  elif args.mode=='publish':publish(args.verified_snapshot,args.verified_source_sha)\n  else:disable_public()");
put(out+'/continue-public-signup.py',continuation);put(join(repo,'deploy/asl-hq/continue-public-signup.py'),continuation);
const files=Object.fromEntries(['learnloop-app.tar.gz','learnloop.service','learnloop-backup.py'].map(name=>[name,sha(readFileSync(out+'/'+name))]));put(out+'/upgrade-manifest.json',JSON.stringify({schema:'learnloop.upgrade-stage/1',sourceCommit:m.sourceCommit,runId:m.runId,files},null,2)+'\n');
const result={...m,publicCatalogSha256:catalogSha,prepareSha256:sha(prep),continueSha256:sha(continuation),stageManifestSha256:sha(readFileSync(out+'/upgrade-manifest.json')),supplementSha256:sha(supplement)};
put(out+'/operator-receipt.json',JSON.stringify(result,null,2)+'\n');put(join(repo,'deploy/asl-hq/public-signup-release-pins.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
