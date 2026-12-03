#!/usr/bin/env python3
"""Attended upgrade of the exact reviewed pilot; publish requires off-host attestation."""
import argparse,hashlib,json,os,pathlib,pwd,re,shutil,socket,sqlite3,stat,subprocess,sys,time
from contextlib import closing
ROOT=pathlib.Path('/var/backups/learnloop/upgrade-20261203T103000Z')
STAGE=pathlib.Path('/home/sam/learnloop-upgrade-20261203T103000Z')
SOURCE='df4759762c8044dd978a0545106fc603003e23c7'
OLD='1ff42455a178164cc72eca59a561df735f583bbf'
RELEASE=pathlib.Path('/opt/learnloop/releases')/SOURCE
CURRENT=pathlib.Path('/opt/learnloop/current')
DATA=pathlib.Path('/var/lib/learnloop/learnloop.sqlite')
NODE=pathlib.Path('/opt/learnloop/runtime/node24/bin/node')
UNIT=pathlib.Path('/etc/systemd/system/learnloop.service')
ADAPTER=pathlib.Path('/usr/local/libexec/learnloop-backup.py')
HELPER=pathlib.Path('/usr/local/libexec/asl-hq-scheduled-backup.py')
DROPIN=pathlib.Path('/etc/systemd/system/asl-hq-encrypted-backup.service.d/learnloop.conf')
CADDY=pathlib.Path('/etc/caddy/Caddyfile')
ENV=pathlib.Path('/etc/learnloop/learnloop.env')
BOOT_LINK=pathlib.Path('/etc/systemd/system/multi-user.target.wants/learnloop.service')
OLD_HELPER='fec942595cca9588a240ed31782f7463ce4d39b494b51a039dca9b6dba9544f6'
NEW_HELPER='86453a93e760ff6c040221bb0a6331ae5781d8830090391d260ac922e01e2e43'
OLD_UNIT='7c1eb5458c11eb960f43343a8bfc0f9db1830d54d7522b8df11f16959352fd25'
OLD_ADAPTER='a839c97e69a6e1f8439191e9040b2238c63502ddb3543e7328dc2dea6e614f29'
NEW_UNIT='acc85cc99e58cbf71c48497039f9ed509e21ef395f23506edae69d2b6cb2e1b6'
NEW_ADAPTER='85cab9f00fd687a4d0523e8d602db5df0481338f75c936d8c58234694cd798a1'
SUMS='65996bf20cefd866be15bd68b4a1c6d1db3e73ca41313d2b891f0d13eb9f08d8'
SUPPLEMENT_SHA='8f82cf44546410d826d96b7dc1ed3164d8f9f510ec63bcedfccbfe10b9e3ae22'
EXTRAS={'base-operator.py':'46f59aa0988683c933651126857a6bf72788821a784f62c617b780c35b335bcb','encrypt-recovery.mjs':'99efcdc7e4e1aabc475832dffb7d6e74a949ba213a64cb4628920d6aff53f451','recovery-public.pem':'24292a5c776c33e48ff6eddafb9a6dd0a2553e3174fa9e845cfe3bc5e5b485fe','hq-scheduled-backup.py':NEW_HELPER}
UNCHANGED={DROPIN:'c8af35d098193d0dfd62aa110b40790d495903ab3b1beb7f2e459f7ff0fc899e',CADDY:'703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b',NODE:'a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01'}
phase='startup'
base=None

def sha(path):return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()
def protected(path):
 path=pathlib.Path(path)
 for p in (path,*path.parents):
  info=p.stat()
  if p.resolve(strict=True)!=p or info.st_uid or info.st_mode&0o022:raise ValueError('Untrusted protected path')
 return path

def verified(path,digest):
 protected(path)
 if sha(path)!=digest:raise ValueError('Reviewed protected bytes differ')

def load(path,name):
 protected(path);namespace={'__file__':str(path),'__name__':name};exec(compile(pathlib.Path(path).read_bytes(),str(path),'exec'),namespace);return namespace

def write_json(path,value,exclusive=False):
 raw=(json.dumps(value,indent=2)+'\n').encode()
 if exclusive:
  with pathlib.Path(path).open('xb') as f:f.write(raw)
  pathlib.Path(path).chmod(0o600)
 else:
  temp=pathlib.Path(str(path)+'.next')
  with temp.open('xb') as f:f.write(raw);f.flush();os.fsync(f.fileno())
  temp.chmod(0o600);os.replace(temp,path)

def emit(event,**values):print(json.dumps({'event':event,**values}),flush=True)
def checkpoint(state,next_phase):
 global phase
 phase=next_phase;state['phase']=phase;write_json(ROOT/'upgrade-state.json',state)
 if base is not None:base['step']=phase
 emit(phase)

def run(argv,**kwargs):return base['run'](argv,**kwargs)
def state(unit):return base['state'](unit)
def prop(unit,key):return run(['systemctl','show',unit,'-p',key,'--value']).decode().strip()

def claim():
 if os.geteuid()!=0 or socket.gethostname().split('.')[0]!='asl-hq':raise ValueError('Expected attended root on HQ')
 protected(ROOT)
 verified(ROOT/'prepare-upgrade.py','fdc69e5bd18ad71d80b625f83f3023e490f24f3c50c7b898830f672e0338fb46')
 prep=load(ROOT/'prepare-upgrade.py','reviewed_prepare')
 staged=json.loads((ROOT/'staging-result.json').read_text())
 if staged.get('sourceCommit')!=SOURCE or staged.get('status')!='protected-staging-verified-not-deployed' or staged.get('verifiedFiles')!=138:raise ValueError('Missing protected staging acceptance')
 if not (ROOT/'continuation-manifest.json').exists():
  if not isinstance(globals().get('PINNED_OPERATOR_BYTES'),bytes):raise ValueError('Use the hash-pinned attended bootstrap')
  fd=os.open(STAGE,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
  try:
   raw=prep['read_pinned'](fd,'continuation-manifest-v3.json',65536)
   if hashlib.sha256(raw).hexdigest()!=SUPPLEMENT_SHA:raise ValueError('Continuation manifest differs')
   if json.loads(raw)!={'schema':'learnloop.upgrade-continuation/1','runId':ROOT.name,'sourceCommit':SOURCE,'files':EXTRAS}:raise ValueError('Unexpected continuation scope')
   files={name:prep['read_pinned'](fd,name,65536) for name in EXTRAS}
   if any(hashlib.sha256(files[name]).hexdigest()!=digest for name,digest in EXTRAS.items()):raise ValueError('Continuation payload differs')
  finally:os.close(fd)
  for name,data in {**files,'continuation-manifest.json':raw,'continue-upgrade.py':PINNED_OPERATOR_BYTES}.items():
   with (ROOT/name).open('xb') as f:f.write(data)
   (ROOT/name).chmod(0o600)
 verified(ROOT/'continuation-manifest.json',SUPPLEMENT_SHA)
 for name,digest in EXTRAS.items():verified(ROOT/name,digest)
 if isinstance(globals().get('PINNED_OPERATOR_BYTES'),bytes) and (ROOT/'continue-upgrade.py').read_bytes()!=PINNED_OPERATOR_BYTES:raise ValueError('Protected continuation differs')
 return prep

def baseline(new=False):
 for path,digest in UNCHANGED.items():verified(path,digest)
 verified(HELPER,NEW_HELPER if new else OLD_HELPER)
 verified(UNIT,NEW_UNIT if new else OLD_UNIT);verified(ADAPTER,NEW_ADAPTER if new else OLD_ADAPTER)
 expected=RELEASE if new else RELEASE.parent/OLD
 if not CURRENT.is_symlink() or CURRENT.resolve(strict=True)!=expected:raise ValueError('Navigation release differs')
 protected(CURRENT.parent);protected(ENV)
 if stat.S_IMODE(ENV.stat().st_mode)!=0o640:raise ValueError('Private configuration permissions differ')

# Capture files are closed DELETE-journal SQLite candidates verified by the backup adapter.
def rows(path):
 with closing(sqlite3.connect(pathlib.Path(path).as_uri()+'?mode=ro&immutable=1',uri=True)) as db:
  if db.execute('PRAGMA user_version').fetchone()!=(2,) or db.execute('PRAGMA integrity_check').fetchall()!=[('ok',)] or db.execute('PRAGMA foreign_key_check').fetchall():raise ValueError('Invalid preservation checkpoint')
  names=[r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]
  result={}
  for name in names:
   q='"'+name.replace('"','""')+'"';columns=[r[1] for r in db.execute('PRAGMA table_info('+q+')')]
   pk=[r[1] for r in sorted(db.execute('PRAGMA table_info('+q+')'),key=lambda r:r[5]) if r[5]]
   if not pk:raise ValueError('Unexpected unkeyed preservation table')
   values={}
   for row in db.execute('SELECT * FROM '+q):
    obj=dict(zip(columns,row));key=tuple(obj[k] for k in pk)
    if 'json' in obj:obj['json']=json.loads(obj['json'])
    values[key]=obj
   result[name]=values
  return result

def preserved(before,after):
 a,b=rows(before),rows(after)
 if set(a)!=set(b):raise ValueError('Database table scope changed')
 strict={'users','sessions','auth_identities','hosted_sessions','oauth_transactions','accepted_actions'}
 old_items=set(a['items']);new_items=set(b['items'])-old_items
 for name,old_rows in a.items():
  if name in strict and old_rows!=b[name]:raise ValueError('Existing identity/session/action state changed')
  for key,value in old_rows.items():
   if key not in b[name]:raise ValueError('Existing learner row removed')
   target=b[name][key]
   if name=='library_metadata':
    x,y=value['json'],target['json']
    if {k:v for k,v in x.items() if k not in ['revision','pilotCatalogReceipts']}!={k:v for k,v in y.items() if k not in ['revision','pilotCatalogReceipts']}:raise ValueError('Existing library metadata changed')
    if not x['revision']<=y['revision']<=x['revision']+3:raise ValueError('Unexpected library revision delta')
    receipts=y.get('pilotCatalogReceipts',[])
    if {r['key'] for r in receipts}!={'data-center-air','cybersecurity','spanish-b1'} or len(receipts)!=3:raise ValueError('Incomplete pilot catalog receipts')
    for r in x.get('pilotCatalogReceipts',[]):
     if r not in receipts:raise ValueError('Existing catalog receipt changed')
   elif value!=target:raise ValueError('Existing learner evidence changed')
 # Every new item is bound by a reviewed receipt; existing sets remain intact.
 bound={(owner,rid) for (owner,),row in b['library_metadata'].items() for r in row['json']['pilotCatalogReceipts'] for rid in r['itemIds']}
 if not new_items<=bound:raise ValueError('Unbound imported item')
 for key,row in b['review_events'].items():
  if key not in a['review_events'] and row['json'].get('kind')!='import':raise ValueError('Provisioning manufactured learning evidence')
 fingerprint=hashlib.sha256(json.dumps({n:sorted(v.values(),key=lambda r:json.dumps(r,sort_keys=True)) for n,v in a.items()},sort_keys=True).encode()).hexdigest()
 return {'preservedBeforeFingerprint':fingerprint,'newItems':len(new_items),'owners':len(a['users'])}

def counts(path):
 data=rows(path);return {name:len(data[name]) for name in ['users','items','sources','item_revisions','review_events','progress','accepted_actions']}

def check_boot(expected):
 observed=prop('learnloop.service','UnitFileState')
 if observed!=expected:raise ValueError('LearnLoop boot enablement differs')
 if expected=='enabled':
  protected(BOOT_LINK.parent)
  if not BOOT_LINK.is_symlink() or BOOT_LINK.resolve(strict=True)!=UNIT:raise ValueError('Unrecognized LearnLoop boot link')
 elif expected!='disabled' or os.path.lexists(BOOT_LINK):raise ValueError('Expected disabled own service without boot link')

def disable_own_boot(unit_sha):
 verified(UNIT,unit_sha)
 observed=prop('learnloop.service','UnitFileState')
 if observed=='enabled':
  check_boot('enabled');run(['systemctl','disable','learnloop.service'])
 elif observed!='disabled':raise ValueError('Unrecognized own-service boot state; no disable')
 check_boot('disabled')

def backup_context():
 # Both admission layers are mandatory: shared helper -> adapter -> immutable release.
 target=CURRENT.resolve(strict=True)
 if target not in (RELEASE,RELEASE.parent/OLD):raise ValueError('Unrecognized capture release')
 baseline(target==RELEASE)
 helper=load(HELPER,'checked_shared_helper')
 extension=helper['learnloop_extension']()
 extension['release_context']()
 return extension

def combined_backup():
 if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup window is occupied; preserve active job')
 backup_context()
 previous=prop('asl-hq-encrypted-backup.service','InvocationID')
 run(['systemctl','start','asl-hq-encrypted-backup.service'],timeout=900)
 invocation=prop('asl-hq-encrypted-backup.service','InvocationID')
 if invocation==previous or not re.fullmatch('[a-f0-9]{32}',invocation) or prop('asl-hq-encrypted-backup.service','Result')!='success' or prop('asl-hq-encrypted-backup.service','ExecMainStatus')!='0' or state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('New successful backup invocation not established')
 messages=run(['journalctl','_SYSTEMD_INVOCATION_ID='+invocation,'-o','cat','--no-pager'],timeout=30).decode();snapshots=[]
 for line in messages.splitlines():
  try:entry=json.loads(line)
  except ValueError:continue
  if entry.get('status')=='backup_complete':snapshots.append(entry.get('snapshot',''))
 if len(snapshots)!=1 or not re.fullmatch('[a-f0-9]{64}',snapshots[0]):raise ValueError('Unique cloud snapshot not established')
 return {'invocation':invocation,'snapshot':snapshots[0]}

def switch_files():
 if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup is active; no release-pin writes')
 if state('asl-hq-encrypted-backup.timer')!='inactive' or state('learnloop.service')!='inactive':raise ValueError('Expected stopped app and paused timer before release-pin writes')
 check_boot('disabled')
 for path,digest in UNCHANGED.items():verified(path,digest)
 # Each write compares exact old/new bytes, preserving any unrecognized concurrent edit.
 protected(RELEASE)
 for target,new,oldsha,newsha,mode in [(UNIT,ROOT/'learnloop.service',OLD_UNIT,NEW_UNIT,0o644),(ADAPTER,ROOT/'learnloop-backup.py',OLD_ADAPTER,NEW_ADAPTER,0o644),(HELPER,ROOT/'hq-scheduled-backup.py',OLD_HELPER,NEW_HELPER,0o600)]:
  verified(new,newsha)
  if sha(target)==newsha:continue
  verified(target,oldsha);base['atomic_copy'](new,target,oldsha,mode)
 if CURRENT.resolve(strict=True)!=RELEASE:
  if CURRENT.resolve(strict=True)!=RELEASE.parent/OLD:raise ValueError('Unrecognized current link; no overwrite')
  temp=CURRENT.parent/('current.'+ROOT.name)
  temp.symlink_to(RELEASE,target_is_directory=True)
  if CURRENT.resolve(strict=True)!=RELEASE.parent/OLD:raise ValueError('Current link changed during switch')
  os.replace(temp,CURRENT)
 baseline(True);backup_context()
 run(['systemctl','daemon-reload'])

def maintain_timer(record):
 if not record.get('timerPaused'):return
 # Restore the original timer only when a valid complete old/new capture context exists.
 backup_context()
 run(['systemctl','start','asl-hq-encrypted-backup.timer']);record['timerPaused']=False
 write_json(ROOT/'upgrade-state.json',record)

def apply_upgrade():
 baseline(False)
 if state('learnloop.service')!='active' or state('asl-hq-encrypted-backup.service')!='inactive' or state('asl-hq-encrypted-backup.timer')!='active':raise ValueError('Expected clear attended service window')
 if (ROOT/'upgrade-state.json').exists():raise ValueError('Existing upgrade checkpoint; inspect instead of blind retry')
 if RELEASE.exists():raise ValueError('New immutable release already exists; preserve it')
 protected(RELEASE.parent)
 if shutil.disk_usage(DATA.parent).free<max(1024**3,DATA.stat().st_size*6):raise ValueError('Insufficient upgrade/recovery space')
 record={'schema':'learnloop.upgrade-state/1','sourceCommit':SOURCE,'phase':'preflight','appStopped':False,'timerPaused':False,'dataApplied':False,'envSha256':sha(ENV),'originalUnitFileState':prop('learnloop.service','UnitFileState'),'bootDisabled':False}
 check_boot(record['originalUnitFileState'])
 write_json(ROOT/'upgrade-state.json',record,True)
 try:
  checkpoint(record,'verify-before-upgrade-backup');record['beforeBackup']=combined_backup();write_json(ROOT/'upgrade-state.json',record)
  checkpoint(record,'install-inactive-immutable-release')
  shutil.copytree(ROOT/'candidate-app',RELEASE,symlinks=False);RELEASE.chmod(0o755)
  for p in RELEASE.rglob('*'):
   if p.is_symlink():raise ValueError('Unexpected immutable release link')
   p.chmod(0o755 if p.is_dir() else 0o644)
  verified(RELEASE/'SHA256SUMS',SUMS)
  entries=(RELEASE/'SHA256SUMS').read_text().splitlines()
  if len(entries)!=138:raise ValueError('Incomplete installed release')
  for line in entries:
   digest,name=line.split('  ',1);verified(RELEASE/name,digest)
  for path,name in [(UNIT,'service.before'),(ADAPTER,'adapter.before'),(HELPER,'shared-helper.before')]:
   with (ROOT/name).open('xb') as f:f.write(path.read_bytes())
   (ROOT/name).chmod(0o600)
  if (ROOT/'hq-scheduled-backup.py').read_bytes().replace(NEW_ADAPTER.encode(),OLD_ADAPTER.encode())!=HELPER.read_bytes():raise ValueError('Shared helper differs beyond one reviewed admission pin')
  baseline(False)
  checkpoint(record,'disable-owned-boot-entry-until-attested-publication');record['bootDisabled']=True;write_json(ROOT/'upgrade-state.json',record);disable_own_boot(OLD_UNIT)
  checkpoint(record,'stop-only-learnloop-for-final-capture')
  record['timerPaused']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','asl-hq-encrypted-backup.timer'])
  if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup started; no app/data switch')
  record['appStopped']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','learnloop.service'])
  if state('learnloop.service')!='inactive':raise ValueError('LearnLoop is not stopped')
  old_adapter=backup_context();old_adapter['capture'](ROOT/'before-upgrade')
  before=ROOT/'before-upgrade/checkpoint/learnloop.sqlite'
  owner_rows=rows(before)['users'];owners=[str(key[0]) for key in owner_rows]
  if len(owners)!=2 or any(not re.fullmatch('[A-Za-z0-9_-]{1,100}',owner) for owner in owners):raise ValueError('Expected the two existing pilot libraries')
  account=pwd.getpwnam('learnloop');command=[NODE,RELEASE/'scripts/provision-pilot-catalog.mjs','--data-dir',DATA.parent,'--owners',','.join(owners)]
  env={'PATH':'/usr/bin:/bin','HOME':str(DATA.parent),'LC_ALL':'C.UTF-8'}
  checkpoint(record,'preview-additive-catalog')
  preview=json.loads(run(command,env=env,user=account.pw_uid,group=account.pw_gid));fingerprint=preview['libraryFingerprint']
  checkpoint(record,'apply-reviewed-additive-catalog')
  result=json.loads(run(command+['--apply','--service-stopped','--expect-library-sha256',fingerprint],env=env,user=account.pw_uid,group=account.pw_gid));record['dataApplied']=True;write_json(ROOT/'upgrade-state.json',record)
  old_adapter['capture'](ROOT/'after-import-before-switch')
  after=ROOT/'after-import-before-switch/checkpoint/learnloop.sqlite';proof=preserved(before,after)
  if proof['newItems']!=sum(p['itemsAfter']-p['itemsBefore'] for p in result['profiles']):raise ValueError('Imported counts do not match preserved checkpoint')
  record['preservation']=proof;record['provisioning']=result;write_json(ROOT/'upgrade-state.json',record)
  checkpoint(record,'switch-unit-current-and-dedicated-backup-pins');switch_files()
  checkpoint(record,'verify-new-combined-cloud-backup');backup=combined_backup()
  checkpoint(record,'retrieve-and-verify-actual-cloud-snapshot')
  recovered=base['recover_from_cloud'](backup['snapshot'],{'runId':ROOT.name})
  retrieved=ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite'
  proof=preserved(before,retrieved);record['preservation']=proof
  manifest=json.loads((ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/manifest.json').read_text())
  if sha(retrieved)!=manifest['files'][0]['sha256']:raise ValueError('Retrieved checkpoint bytes differ')
  output={'status':'upgrade-private-and-cloud-retrieval-passed','sourceCommit':SOURCE,'counts':counts(retrieved),'requiresOffHostAcceptance':True,**recovered,'root':str(ROOT),'backupInvocation':backup['invocation'],'preservation':proof,'unitSha256':NEW_UNIT,'adapterSha256':NEW_ADAPTER,'helperSha256':sha(HELPER),'dropinSha256':sha(DROPIN),'caddySha256':sha(CADDY),'appStarted':False,'unitFileState':prop('learnloop.service','UnitFileState')}
  write_json(ROOT/'deployment-result.json',output,True)
  base['share_file']({'runId':ROOT.name},'recovery-export.enc');base['share_file']({'runId':ROOT.name},'deployment-result.json')
  checkpoint(record,'private-ready-awaiting-independent-D-recovery');emit('upgrade-private-ready',**output)
 except BaseException:
  # No data rollback: preserve all captured/current learner writes. Finish exact new pins if necessary.
  if record.get('appStopped'):
   try:
    run(['systemctl','stop','learnloop.service'])
    if record.get('dataApplied'):switch_files()
   except BaseException:emit('containment-needs-operator-reconciliation',appMustRemainStopped=True,backupPinsNeedInspection=True)
  raise
 finally:maintain_timer(record)

def publish(snapshot,checkpoint_sha):
 record=json.loads((ROOT/'upgrade-state.json').read_text());result=json.loads((ROOT/'deployment-result.json').read_text())
 if record.get('phase')!='private-ready-awaiting-independent-D-recovery' or snapshot!=result['snapshot'] or checkpoint_sha!=result['checkpointSha256']:raise ValueError('Independent off-host recovery attestation differs')
 baseline(True)
 if sha(ENV)!=record['envSha256'] or state('learnloop.service')!='inactive' or state('asl-hq-encrypted-backup.timer')!='active' or prop('asl-hq-encrypted-backup.service','Result')!='success':raise ValueError('Private readiness or backup state changed')
 check_boot('disabled');backup_context()
 checkpoint(record,'start-reviewed-public-pilot')
 try:
  run(['systemctl','start','learnloop.service'])
  for attempt in range(20):
   try:base['health']();break
   except Exception:
    if attempt==19:raise
    time.sleep(1)
  base['verify_private_unit']();baseline(True);backup_context()
  if sha(ENV)!=record['envSha256']:raise ValueError('Private identity configuration changed')
  if record['originalUnitFileState']=='enabled':
   verified(UNIT,NEW_UNIT);check_boot('disabled');record['bootEnableAttempted']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','enable','learnloop.service']);check_boot('enabled')
  else:check_boot('disabled')
  output={'status':'published-awaiting-live-acceptance','sourceCommit':SOURCE,'snapshot':snapshot,'checkpointSha256':checkpoint_sha,'unitSha256':sha(UNIT),'adapterSha256':sha(ADAPTER),'helperSha256':sha(HELPER),'dropinSha256':sha(DROPIN),'caddySha256':sha(CADDY),'unitFileState':prop('learnloop.service','UnitFileState')}
  write_json(ROOT/'publication-result.json',output,True);checkpoint(record,'published-awaiting-live-acceptance');emit('upgrade-published',**output)
 except BaseException:
  run(['systemctl','stop','learnloop.service'])
  try:disable_own_boot(NEW_UNIT)
  except BaseException:emit('boot-state-needs-operator-inspection',serviceMustRemainStopped=True)
  raise

def main():
 global base
 parser=argparse.ArgumentParser();parser.add_argument('mode',choices=['apply','publish']);parser.add_argument('--verified-snapshot');parser.add_argument('--verified-source-sha');args=parser.parse_args()
 claim();base=load(ROOT/'base-operator.py','reviewed_original_operator');base.update(ROOT=ROOT,SOURCE=SOURCE,RELEASE=RELEASE,CADDY_BASE=UNCHANGED[CADDY])
 os.umask(0o077)
 try:
  if args.mode=='apply':apply_upgrade()
  else:publish(args.verified_snapshot,args.verified_source_sha)
 except BaseException as error:
  emit('upgrade-failed',phase=phase,category=type(error).__name__,protectedDiagnostics=str(ROOT/'operator-diagnostics.log'),requiresInspectionBeforeRetry=True)
  raise SystemExit(1)

if __name__=='__main__':main()
