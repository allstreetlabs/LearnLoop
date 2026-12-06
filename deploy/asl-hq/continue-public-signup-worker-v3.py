#!/usr/bin/env python3
"""One guarded repair/resume of the exact failed preview. Never starts the app."""
import argparse,hashlib,json,os,pathlib,pwd,re,shutil,socket,sqlite3,stat,subprocess,sys,time,urllib.request
from contextlib import closing
ROOT=pathlib.Path('/var/backups/learnloop/upgrade-20261205T191000Z')
STAGE=pathlib.Path('/home/sam/learnloop-upgrade-20261205T191000Z')
SOURCE='389491f28ad5dffe7373df4277602b50cc4c37cc'
OLD='2e639b5e85e6e36925e8f6f5710958395b36d8d6'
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
OLD_HELPER='ef286ca741042338668d460133b713f870e3de2248ae841e6e012909fdf54738'
NEW_HELPER='edff28908aa71d1417a598a4af34bd28ae1795116b80d2d074ad02ef6b55248e'
OLD_UNIT='46e59a0ca202ed0742d411a2687f98b1d6aeee1d65d8e2a098e30fd71d9dab27'
OLD_ADAPTER='fef346407856adffb7ea8ac56a3daa4f1f37835e6a9c81648357ba7279ce03be'
NEW_UNIT='3e56208ba90f9410e9741a5fdc5f0d24fc0ebe381318d4bd8323aec8910f352a'
NEW_ADAPTER='426dbe76b5860d3a8825135489e7cfb430cfb050fd97d8c6d49e666673926b2d'
SUMS='9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455'
SUPPLEMENT_SHA="1464c401c185cdda4527a090d53a5d6bf35ca3d68051b659c5237d3d3c914c06"
EXTRAS={'base-operator.py':'46f59aa0988683c933651126857a6bf72788821a784f62c617b780c35b335bcb','encrypt-recovery.mjs':'99efcdc7e4e1aabc475832dffb7d6e74a949ba213a64cb4628920d6aff53f451','recovery-public.pem':'24292a5c776c33e48ff6eddafb9a6dd0a2553e3174fa9e845cfe3bc5e5b485fe','hq-scheduled-backup.py':NEW_HELPER,'public-signup-migration.mjs':'a373280c6426d50e9a8d3024d865507a58a974c53f934d19e35ca44932e013a8'}
UNCHANGED={DROPIN:'c8af35d098193d0dfd62aa110b40790d495903ab3b1beb7f2e459f7ff0fc899e',CADDY:'703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b',NODE:'a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01'}
ENV_BASE='72429e67b9c453117872daffb5a8fd8dfb057ed8dfa3da8e8e57a4643e7e6c6c'
CATALOG_SHA='c8e166e662d376276bb41fcba6b8d9a1e55f47ebd6fb637df57903de4d4bbc60'
WORKER=pathlib.Path('/opt/learnloop/operators')/ROOT.name/'public-signup-migration.mjs'
ORIGINAL_OPERATOR_SHA='157a9707537fda15dd514e6442af9a774210f16b7258f7310ce0e171f943de08'
REPAIR_ENTRY=ROOT/'continue-worker-repair-v3.py'
PREVIOUS_REPAIR_ENTRY=ROOT/'continue-worker-repair-v2.py'
PREVIOUS_GUARD_SHA='d64c36525343eb2b32e3a58d051aff73827ff2b7fb2fa56ad40515724a3cb0f3'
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
 protected(ROOT);verified(ROOT/'prepare-public-signup.py','42defa7f4b312ad0a0f791c9fb672a350cc88783f9ee876ac1aff05b4e03af0d')
 verified(ROOT/'continue-upgrade.py',ORIGINAL_OPERATOR_SHA)
 staged=json.loads(protected(ROOT/'staging-result.json').read_text())
 if staged.get('sourceCommit')!=SOURCE or staged.get('status')!='protected-staging-verified-not-deployed' or staged.get('verifiedFiles')!=177:raise ValueError('Original protected staging differs')
 verified(ROOT/'continuation-manifest.json',SUPPLEMENT_SHA)
 if json.loads((ROOT/'continuation-manifest.json').read_text())!={'schema':'learnloop.upgrade-continuation/1','runId':ROOT.name,'sourceCommit':SOURCE,'files':EXTRAS}:raise ValueError('Original continuation scope differs')
 for name,digest in EXTRAS.items():verified(ROOT/name,digest)
 if not isinstance(globals().get('PINNED_OPERATOR_BYTES'),bytes):raise ValueError('Use the separately hash-pinned repair bootstrap')
 if REPAIR_ENTRY.exists() or PREVIOUS_REPAIR_ENTRY.exists() or (ROOT/'worker-repair-state.json').exists() or (ROOT/'worker-repair-v3-state.json').exists():raise ValueError('Repair already claimed; inspect instead of blind retry')

def baseline(new=False):
 for path,digest in UNCHANGED.items():verified(path,digest)
 verified(HELPER,NEW_HELPER if new else OLD_HELPER)
 verified(UNIT,NEW_UNIT if new else OLD_UNIT);verified(ADAPTER,NEW_ADAPTER if new else OLD_ADAPTER)
 expected=RELEASE if new else RELEASE.parent/OLD
 if not CURRENT.is_symlink() or CURRENT.resolve(strict=True)!=expected:raise ValueError('Navigation release differs')
 protected(CURRENT.parent);protected(ENV)
 if stat.S_IMODE(ENV.stat().st_mode)!=0o640:raise ValueError('Private configuration permissions differ')
 allowed={ENV_BASE}
 if (ROOT/'upgrade-state.json').exists():
  record=json.loads(protected(ROOT/'upgrade-state.json').read_text());allowed.update(record.get(k) for k in ['publicEnvSha256','disabledEnvSha256'] if record.get(k))
 if sha(ENV) not in allowed:raise ValueError('Unknown private configuration; preserve concurrent owner changes')

# Capture files are closed DELETE-journal SQLite candidates verified by the backup adapter.
def rows(path):
 with closing(sqlite3.connect(pathlib.Path(path).as_uri()+'?mode=ro&immutable=1',uri=True)) as db:
  if db.execute('PRAGMA user_version').fetchone()!=(2,) or db.execute('PRAGMA integrity_check').fetchall()!=[('ok',)] or db.execute('PRAGMA foreign_key_check').fetchall():raise ValueError('Invalid preservation checkpoint')
  names=[r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT GLOB 'sqlite_*' ORDER BY name")]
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
 if set(b)!=set(a)|{'public_course_catalog'} or 'public_course_catalog' in a:raise ValueError('Unexpected migration table scope')
 for name,old in a.items():
  expected={key:{**row,'access_kind':'invited','email':None} for key,row in old.items()} if name=='auth_identities' else old
  if expected!=b[name]:raise ValueError('Existing learner or identity evidence changed')
 catalog=list(b['public_course_catalog'].values())
 if len(catalog)!=1 or catalog[0]['id']!='ll-es-a1-first-conversations' or catalog[0]['version']!=2 or catalog[0]['active']!=1 or catalog[0]['auto_enroll']!=1 or hashlib.sha256(catalog[0]['definition_json'].encode()).hexdigest()!=CATALOG_SHA:raise ValueError('Public starter differs')
 fingerprint=hashlib.sha256(json.dumps({n:sorted(v.values(),key=lambda r:json.dumps(r,sort_keys=True)) for n,v in a.items()},sort_keys=True).encode()).hexdigest()
 return {'preservedBeforeFingerprint':fingerprint,'newItems':0,'owners':len(a['users']),'invitedIdentities':len(a['auth_identities']),'publicCatalogRows':1,'publicCatalogSha256':CATALOG_SHA}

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


def verify_worker_launch():
 verified(WORKER,EXTRAS['public-signup-migration.mjs']);account=pwd.getpwnam('learnloop')
 if account.pw_uid==0:raise ValueError('Worker owner must be unprivileged')
 script="import{readFileSync}from'node:fs';await import(process.argv[1]);const s=readFileSync('/proc/self/status','utf8');const cap=n=>s.split('\\n').find(l=>l.startsWith(n+':'))?.split(':')[1].trim();console.log(JSON.stringify({schema:'learnloop.worker-launch/1',uid:process.getuid(),gid:process.getgid(),groups:process.getgroups(),capEff:cap('CapEff'),capAmb:cap('CapAmb')}))"
 result=json.loads(run([NODE,'--input-type=module','-e',script,WORKER.as_uri()],env={'PATH':'/usr/bin:/bin','HOME':str(DATA.parent),'LC_ALL':'C.UTF-8'},user=account.pw_uid,group=account.pw_gid,cwd='/'))
 if result.get('schema')!='learnloop.worker-launch/1' or result.get('uid')!=account.pw_uid or result.get('gid')!=account.pw_gid or not isinstance(result.get('groups'),list) or set(result['groups'])-{account.pw_gid} or result.get('capEff')!='0000000000000000' or result.get('capAmb')!='0000000000000000':raise ValueError('Installed worker launch identity differs')
 return result

def install_worker():
 # Only newly created public-code directories receive explicit public modes.
 protected(WORKER.parent.parent.parent)
 if WORKER.parent.parent.exists():
  protected(WORKER.parent.parent)
  if stat.S_IMODE(WORKER.parent.parent.stat().st_mode)!=0o755:raise ValueError('Existing operators directory needs exact-state inspection')
 else:
  WORKER.parent.parent.mkdir(mode=0o755);WORKER.parent.parent.chmod(0o755);protected(WORKER.parent.parent)
 WORKER.parent.mkdir(mode=0o755);WORKER.parent.chmod(0o755);protected(WORKER.parent)
 with WORKER.open('xb') as f:f.write((ROOT/'public-signup-migration.mjs').read_bytes())
 WORKER.chmod(0o644);verified(WORKER,EXTRAS['public-signup-migration.mjs']);verify_worker_launch()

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
 if re.search(br'(?m)^\s*(?:export\s+)?LEARNLOOP_PUBLIC_(?:SIGNUP|USER_LIMIT)\s*=',raw):raise ValueError('Existing public controls need separate review')
 prefix=raw+(b'' if raw.endswith(b'\n') else b'\n')
 for name,value in [('public-enabled.env',b'true'),('public-disabled.env',b'false')]:
  content=prefix+b'LEARNLOOP_PUBLIC_SIGNUP="'+value+b'"\nLEARNLOOP_PUBLIC_USER_LIMIT="250"\n'
  with (ROOT/name).open('xb') as f:f.write(content)
  (ROOT/name).chmod(0o600)
 record['publicEnvSha256']=sha(ROOT/'public-enabled.env');record['disabledEnvSha256']=sha(ROOT/'public-disabled.env');write_json(ROOT/'upgrade-state.json',record)

def enable_public_environment(record):
 verified(ROOT/'public-enabled.env',record['publicEnvSha256']);verified(ENV,ENV_BASE)
 base['atomic_copy'](ROOT/'public-enabled.env',ENV,ENV_BASE,0o640)
 if sha(ENV)!=record['publicEnvSha256'] or ENV.stat().st_gid!=pwd.getpwnam('learnloop').pw_gid or stat.S_IMODE(ENV.stat().st_mode)!=0o640:raise ValueError('Private configuration install differs')
 record['envSha256']=record['publicEnvSha256'];write_json(ROOT/'upgrade-state.json',record)


def regular(path,mode,limit=65536):
 path=protected(path);fd=os.open(path,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
 try:
  info=os.fstat(fd)
  if not stat.S_ISREG(info.st_mode) or info.st_uid or info.st_gid or info.st_nlink!=1 or stat.S_IMODE(info.st_mode)!=mode or info.st_size>limit:raise ValueError('Unexpected protected file metadata')
  raw=os.read(fd,limit+1)
  if len(raw)!=info.st_size:raise ValueError('Protected file changed while reading')
  return raw
 finally:os.close(fd)

def data_fingerprint(path):
 value={name:sorted(table.values(),key=lambda row:json.dumps(row,sort_keys=True)) for name,table in rows(path).items()}
 return hashlib.sha256(json.dumps(value,sort_keys=True).encode()).hexdigest()

def captured_schema(path):
 if pathlib.Path(path)==DATA:raise ValueError('Never query live schema from root')
 with closing(sqlite3.connect(pathlib.Path(path).as_uri()+'?mode=ro&immutable=1',uri=True)) as db:
  return db.execute("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT GLOB 'sqlite_*' ORDER BY type,name").fetchall()

def unchanged_captured_data(before,candidate):
 # Root may query ONLY closed operator-owned copies, never the live WAL database.
 if pathlib.Path(before)==DATA or pathlib.Path(candidate)==DATA:raise ValueError('Never query the live database from root')
 if captured_schema(before)!=captured_schema(candidate):raise ValueError('Captured schema differs from the final pre-migration capture')
 a,b=rows(before),rows(candidate)
 if a!=b or 'public_course_catalog' in b or len(b['users'])!=2:raise ValueError('Captured data differs from the final pre-migration capture')
 with closing(sqlite3.connect(pathlib.Path(candidate).as_uri()+'?mode=ro&immutable=1',uri=True)) as db:
  if [r[1] for r in db.execute('PRAGMA table_info(auth_identities)')]!=['issuer','subject','user_id','invitation_hash','created_at']:raise ValueError('Migration already started or captured schema differs')
 return data_fingerprint(candidate)

def bounded_digest(fd,info,limit):
 if info.st_size>limit:raise ValueError('Data file exceeds reviewed capture limit')
 digest=hashlib.sha256();seen=0
 while True:
  block=os.read(fd,min(1024**2,limit+1-seen))
  if not block:break
  digest.update(block);seen+=len(block)
  if seen>limit:raise ValueError('Data file grew beyond capture limit')
 after=os.fstat(fd)
 if seen!=info.st_size or (after.st_dev,after.st_ino,after.st_size)!=(info.st_dev,info.st_ino,info.st_size):raise ValueError('File changed while hashing')
 return digest.hexdigest()

def live_files_state():
 account=pwd.getpwnam('learnloop')
 if not account.pw_uid:raise ValueError('Data owner must be unprivileged')
 protected(DATA.parent.parent)
 if DATA.parent.resolve(strict=True)!=DATA.parent:raise ValueError('Data directory redirected')
 parent=os.open(DATA.parent,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
 try:
  info=os.fstat(parent)
  if info.st_uid!=account.pw_uid or info.st_gid!=account.pw_gid or stat.S_IMODE(info.st_mode)!=0o700:raise ValueError('Private data directory ownership differs')
  result={}
  for suffix,limit in [('',256*1024**2),('-wal',256*1024**2),('-shm',16*1024**2)]:
   name=DATA.name+suffix;fd=os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=parent)
   try:
    s=os.fstat(fd)
    if not stat.S_ISREG(s.st_mode) or s.st_uid!=account.pw_uid or s.st_gid!=account.pw_gid or stat.S_IMODE(s.st_mode)!=0o600 or s.st_nlink!=1 or s.st_size>limit:raise ValueError('Private database/sidecar metadata differs')
    entry={'device':s.st_dev,'inode':s.st_ino,'uid':s.st_uid,'gid':s.st_gid,'mode':stat.S_IMODE(s.st_mode),'bytes':s.st_size}
    # SHM read marks may change during an ordinary read-only SQLite connection.
    if suffix!='-shm':entry['sha256']=bounded_digest(fd,s,limit)
    result[suffix or 'database']=entry
   finally:os.close(fd)
  if result['-wal']['bytes']<=32 or not result['-shm']['bytes']:raise ValueError('Expected retained nonempty WAL and shared-memory sidecar')
  return result
 finally:os.close(parent)

def no_live_handles():
 paths=[str(DATA),str(DATA)+'-wal',str(DATA)+'-shm']
 result=subprocess.run(['/usr/bin/fuser',*paths],stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=15,check=False)
 if result.returncode!=1 or result.stdout.strip() or result.stderr.strip():raise ValueError('Unexpected live database handles or handle-probe failure')

def captured_checkpoint(root):
 protected(root);protected(root/'checkpoint')
 manifest=json.loads(regular(root/'checkpoint/manifest.json',0o600))
 target=root/'checkpoint/learnloop.sqlite';fd=os.open(protected(target),os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
 try:
  info=os.fstat(fd)
  if not stat.S_ISREG(info.st_mode) or info.st_uid or info.st_gid or info.st_nlink!=1 or stat.S_IMODE(info.st_mode)!=0o600:raise ValueError('Closed capture custody differs')
  digest=bounded_digest(fd,info,256*1024**2)
 finally:os.close(fd)
 if manifest.get('schema')!='learnloop.data-checkpoint/1' or manifest.get('releaseSha')!=OLD or len(manifest.get('files',[]))!=1 or manifest['files'][0].get('name')!='learnloop.sqlite' or manifest['files'][0].get('sha256')!=digest:raise ValueError('WAL-aware capture provenance differs')
 if pathlib.Path(str(target)+'-wal').exists() or pathlib.Path(str(target)+'-shm').exists():raise ValueError('Operator capture is not closed')
 return target,digest

def consistent_owner_capture(label,before,expected_state):
 baseline(False);check_boot('disabled')
 if state('learnloop.service')!='inactive' or prop('learnloop.service','MainPID')!='0' or state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Capture needs stopped app and inactive shared backup')
 no_live_handles();initial=live_files_state()
 if initial!=expected_state:raise ValueError('Private data/sidecars changed after metadata inspection')
 destination=ROOT/label
 if destination.exists():raise ValueError('Preserve existing WAL capture; no blind retry')
 # Existing pinned adapter performs SQLite backup AS THE DATA OWNER, closes it,
 # then copies bounded nofollow files into root-private operator custody.
 backup_context()['capture'](destination)
 final=live_files_state();no_live_handles()
 if initial!=final:raise ValueError('Read-only capture changed database/WAL bytes or sidecar custody')
 target,digest=captured_checkpoint(destination);fingerprint=unchanged_captured_data(before,target)
 return {'capture':label,'sha256':digest,'fingerprint':fingerprint,'sourceFiles':final,'noLiveHandles':True,'dataOwnerUid':pwd.getpwnam('learnloop').pw_uid}

def reference_worker_fingerprint():
 # Use the SAME worker fingerprint format on a verified closed root-owned copy.
 # The root Node process is never given the live database or data directory.
 before,_=captured_checkpoint(ROOT/'before-upgrade');verified(WORKER,EXTRAS['public-signup-migration.mjs'])
 script="import{DatabaseSync}from'node:sqlite';const{rows,fingerprint}=await import(process.argv[1]);const db=new DatabaseSync(process.argv[2],{readOnly:true});try{process.stdout.write(fingerprint(rows(db)))}finally{db.close()}"
 result=run([NODE,'--input-type=module','-e',script,WORKER.as_uri(),str(before)],env={'PATH':'/usr/bin:/bin','HOME':str(ROOT),'LC_ALL':'C.UTF-8'},cwd='/').decode().strip()
 if not re.fullmatch('[a-f0-9]{64}',result):raise ValueError('Closed reference fingerprint is invalid')
 return result

def worker_path_metadata():
 result={}
 for path in [WORKER.parent.parent,WORKER.parent]:
  protected(path);info=path.lstat()
  if not stat.S_ISDIR(info.st_mode) or info.st_uid or info.st_gid or stat.S_IMODE(info.st_mode) not in (0o700,0o755):raise ValueError('Unexpected worker directory metadata')
  result[str(path)]={'mode':stat.S_IMODE(info.st_mode),'device':info.st_dev,'inode':info.st_ino}
 if {p.name for p in WORKER.parent.iterdir()}!={WORKER.name}:raise ValueError('Worker run directory has unknown contents')
 if result[str(WORKER.parent.parent)]['mode']==0o700 and {p.name for p in WORKER.parent.parent.iterdir()}!={WORKER.parent.name}:raise ValueError('Private operators parent has unrelated contents')
 if hashlib.sha256(regular(WORKER,0o644)).hexdigest()!=EXTRAS['public-signup-migration.mjs']:raise ValueError('Installed worker differs')
 if all(v['mode']==0o755 for v in result.values()):raise ValueError('No reproduced directory permission defect remains')
 return result

def validate_partial():
 baseline(False);check_boot('disabled');backup_context()
 if state('learnloop.service')!='inactive' or state('asl-hq-encrypted-backup.service')!='inactive' or state('asl-hq-encrypted-backup.timer')!='active':raise ValueError('Expected stopped app, clear backup and restored timer')
 record=json.loads(regular(ROOT/'upgrade-state.json',0o600))
 expected={'schema':'learnloop.upgrade-state/1','sourceCommit':SOURCE,'phase':'preview-public-signup-migration','appStopped':True,'bootDisabled':True,'dataApplied':False,'timerPaused':False,'envSha256':ENV_BASE,'originalUnitFileState':'enabled'}
 if any(record.get(k)!=v for k,v in expected.items()) or record.get('migrationStarted') not in (None,False) or any(k in record for k in ['migrationPreview','migrationApplied','preservation','repairBeforeBackup']):raise ValueError('Not the exact failed pre-migration preview state')
 if REPAIR_ENTRY.exists() or any((ROOT/name).exists() for name in ['continue-worker-repair-v2.py','worker-repair-state.json','operator-diagnostics-before-worker-repair.log','worker-repair-v3-state.json','operator-diagnostics-before-worker-repair-v3.log','before-worker-repair-v3','before-worker-migration-v3','after-migration-before-switch','deployment-result.json','recovery-export.enc','retrieved-from-b2']):raise ValueError('Unexpected later or repair artifacts; inspect')
 if not re.fullmatch('[a-f0-9]{64}',record.get('beforeBackup',{}).get('snapshot','')) or not re.fullmatch('[a-f0-9]{32}',record.get('beforeBackup',{}).get('invocation','')):raise ValueError('Missing successful before-upgrade backup receipt')
 for name,digest in [('service.before',OLD_UNIT),('adapter.before',OLD_ADAPTER),('shared-helper.before',OLD_HELPER),('environment.before',ENV_BASE)]:
  if hashlib.sha256(regular(ROOT/name,0o600)).hexdigest()!=digest:raise ValueError('Original protected preimage differs')
 prefix=regular(ROOT/'environment.before',0o600);prefix+=b'' if prefix.endswith(b'\n') else b'\n'
 for name,key,value in [('public-enabled.env','publicEnvSha256',b'true'),('public-disabled.env','disabledEnvSha256',b'false')]:
  raw=regular(ROOT/name,0o600)
  if raw!=prefix+b'LEARNLOOP_PUBLIC_SIGNUP="'+value+b'"\nLEARNLOOP_PUBLIC_USER_LIMIT="250"\n' or hashlib.sha256(raw).hexdigest()!=record.get(key):raise ValueError('Prepared private configuration differs')
 diagnostic=regular(ROOT/'operator-diagnostics.log',0o600)
 if not diagnostic.startswith(b'preview-public-signup-migration\n') or b'MODULE_NOT_FOUND' not in diagnostic or str(WORKER).encode() not in diagnostic:raise ValueError('Protected diagnostic does not match the installed-worker failure')
 verified(RELEASE/'SHA256SUMS',SUMS);entries=(RELEASE/'SHA256SUMS').read_text().splitlines()
 if len(entries)!=177:raise ValueError('Inactive release manifest differs')
 expected_files={'SHA256SUMS'}
 for line in entries:
  digest,name=line.split('  ',1);verified(RELEASE/name,digest);expected_files.add(name)
 if any(p.is_symlink() for p in RELEASE.rglob('*')) or {p.relative_to(RELEASE).as_posix() for p in RELEASE.rglob('*') if p.is_file()}!=expected_files:raise ValueError('Inactive release has unknown paths')
 before=ROOT/'before-upgrade/checkpoint/learnloop.sqlite';manifest=json.loads(regular(before.parent/'manifest.json',0o600))
 if manifest.get('schema')!='learnloop.data-checkpoint/1' or manifest.get('releaseSha')!=OLD or len(manifest.get('files',[]))!=1 or manifest['files'][0].get('name')!='learnloop.sqlite' or sha(before)!=manifest['files'][0].get('sha256'):raise ValueError('Final pre-migration capture differs')
 reference=rows(before)
 if 'public_course_catalog' in reference or len(reference['users'])!=2:raise ValueError('Final reference is not the unmigrated two-owner library')
 unchanged_captured_data(before,before);fingerprint=data_fingerprint(before);metadata=worker_path_metadata();no_live_handles();live=live_files_state()
 return record,before,fingerprint,metadata,diagnostic,live

def repair_directories(metadata):
 opened=[]
 try:
  # Open and revalidate BOTH known directories before changing either one.
  for path in [WORKER.parent.parent,WORKER.parent]:
   before=metadata[str(path)];fd=os.open(path,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW);opened.append((path,fd,before))
   info=os.fstat(fd)
   if (info.st_dev,info.st_ino)!=(before['device'],before['inode']) or info.st_uid or info.st_gid or stat.S_IMODE(info.st_mode)!=before['mode']:raise ValueError('Worker directory changed after inspection')
  for path,fd,before in opened:
   current=path.lstat();info=os.fstat(fd)
   if (current.st_dev,current.st_ino)!=(info.st_dev,info.st_ino):raise ValueError('Worker directory was replaced')
  for path,fd,before in opened:
   if before['mode']==0o700:os.fchmod(fd,0o755)
   if stat.S_IMODE(os.fstat(fd).st_mode)!=0o755:raise ValueError('Worker directory mode correction failed')
   current=path.lstat();info=os.fstat(fd)
   if (current.st_dev,current.st_ino)!=(info.st_dev,info.st_ino):raise ValueError('Worker directory was replaced')
 finally:
  for _,fd,_ in opened:os.close(fd)
 verified(WORKER,EXTRAS['public-signup-migration.mjs'])
 return verify_worker_launch()

def resume_worker():
 record,before,fingerprint,metadata,diagnostic,live=validate_partial()
 incoming=globals().get('PINNED_OPERATOR_BYTES')
 if not isinstance(incoming,bytes):raise ValueError('Missing reviewed repair bytes')
 with REPAIR_ENTRY.open('xb') as f:f.write(incoming);f.flush();os.fsync(f.fileno())
 REPAIR_ENTRY.chmod(0o600)
 with (ROOT/'operator-diagnostics-before-worker-repair-v3.log').open('xb') as f:f.write(diagnostic)
 (ROOT/'operator-diagnostics-before-worker-repair-v3.log').chmod(0o600)
 repair={'schema':'learnloop.worker-repair/1','sourceCommit':SOURCE,'operatorSha256':hashlib.sha256(incoming).hexdigest(),'originalOperatorSha256':ORIGINAL_OPERATOR_SHA,'previousGuardSha256':PREVIOUS_GUARD_SHA,'beforeFingerprint':fingerprint,'directories':metadata,'status':'claimed-not-repaired'}
 write_json(ROOT/'worker-repair-v3-state.json',repair,True)
 try:
  checkpoint(record,'pause-timer-for-wal-aware-data-owner-capture')
  record['timerPaused']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','asl-hq-encrypted-backup.timer'])
  if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup started before WAL-aware capture')
  checkpoint(record,'verify-wal-aware-final-data-owner-capture');repair['initialCapture']=consistent_owner_capture('before-worker-repair-v3',before,live)
  if repair['initialCapture']['fingerprint']!=fingerprint:raise ValueError('WAL-aware final reference differs')
  repair['status']='initial-wal-capture-matched';write_json(ROOT/'worker-repair-v3-state.json',repair)
  checkpoint(record,'verify-before-worker-repair-backup');record['repairBeforeBackup']=combined_backup();write_json(ROOT/'upgrade-state.json',record)
  checkpoint(record,'recheck-wal-aware-data-owner-capture');repair['recheckCapture']=consistent_owner_capture('before-worker-migration-v3',before,live)
  if repair['recheckCapture']['fingerprint']!=fingerprint:raise ValueError('Captured data changed before permission repair')
  write_json(ROOT/'worker-repair-v3-state.json',repair)
  checkpoint(record,'repair-only-verified-worker-directory-modes');repair['launch']=repair_directories(metadata);repair['status']='unprivileged-worker-launch-passed';write_json(ROOT/'worker-repair-v3-state.json',repair)
  checkpoint(record,'preview-public-signup-migration-after-worker-repair');repair['expectedWorkerFingerprint']=reference_worker_fingerprint();preview=migration('preview')
  if preview.get('preservedBeforeFingerprint')!=repair['expectedWorkerFingerprint']:raise ValueError('WAL-aware preview changed from the captured reference')
  no_live_handles()
  if live_files_state()!=live:raise ValueError('Live database/WAL state changed before migration')
  record['migrationPreview']=preview;record['migrationStarted']=True;write_json(ROOT/'upgrade-state.json',record)
  checkpoint(record,'migrate-only-auth-columns-and-public-starter-registry')
  applied=migration('apply',preview['preservedBeforeFingerprint'])
  record['dataApplied']=True;record['migrationApplied']=applied;write_json(ROOT/'upgrade-state.json',record)
  old_adapter=backup_context();old_adapter['capture'](ROOT/'after-migration-before-switch')
  after=ROOT/'after-migration-before-switch/checkpoint/learnloop.sqlite';proof=preserved(before,after)
  record['preservation']=proof;write_json(ROOT/'upgrade-state.json',record)
  checkpoint(record,'switch-unit-current-and-dedicated-backup-pins');switch_files()
  checkpoint(record,'enable-public-signup-in-protected-config');enable_public_environment(record)
  checkpoint(record,'verify-new-combined-cloud-backup');backup=combined_backup()
  checkpoint(record,'retrieve-and-verify-actual-cloud-snapshot')
  recovered=base['recover_from_cloud'](backup['snapshot'],{'runId':ROOT.name})
  retrieved=ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite'
  proof=preserved(before,retrieved);record['preservation']=proof
  manifest=json.loads((ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/manifest.json').read_text())
  if sha(retrieved)!=manifest['files'][0]['sha256']:raise ValueError('Retrieved checkpoint bytes differ')
  output={'status':'upgrade-private-and-cloud-retrieval-passed','sourceCommit':SOURCE,'counts':counts(retrieved),'requiresOffHostAcceptance':True,**recovered,'root':str(ROOT),'backupInvocation':backup['invocation'],'preservation':proof,'unitSha256':NEW_UNIT,'adapterSha256':NEW_ADAPTER,'helperSha256':sha(HELPER),'dropinSha256':sha(DROPIN),'caddySha256':sha(CADDY),'appStarted':False,'unitFileState':prop('learnloop.service','UnitFileState'),'envSha256':sha(ENV),'publicSignup':True,'publicUserLimit':250,'workerRepairSha256':repair['operatorSha256'],'workerLaunch':repair['launch'],'walAwareCapture':{'initialSha256':repair['initialCapture']['sha256'],'recheckSha256':repair['recheckCapture']['sha256'],'allLogicalRowsUnchanged':True,'sidecarOwnershipPreserved':True,'noLiveHandles':True}}
  write_json(ROOT/'deployment-result.json',output,True)
  base['share_file']({'runId':ROOT.name},'recovery-export.enc');base['share_file']({'runId':ROOT.name},'deployment-result.json')
  repair['status']='private-ready-awaiting-offhost-recovery';write_json(ROOT/'worker-repair-v3-state.json',repair)
  checkpoint(record,'private-ready-awaiting-independent-D-recovery');emit('upgrade-private-ready',**output)
 except BaseException:
  try:
   run(['systemctl','stop','learnloop.service'])
   if record.get('migrationStarted'):switch_files()
  except BaseException:emit('containment-needs-operator-reconciliation',appMustRemainStopped=True,backupPinsNeedInspection=True)
  raise
 finally:maintain_timer(record)

def main():
 global base
 parser=argparse.ArgumentParser();parser.add_argument('mode',choices=['resume-worker-wal']);args=parser.parse_args()
 claim();base=load(ROOT/'base-operator.py','reviewed_original_operator');base.update(ROOT=ROOT,SOURCE=SOURCE,RELEASE=RELEASE,CADDY_BASE=UNCHANGED[CADDY]);os.umask(0o077)
 try:resume_worker()
 except BaseException as error:
  emit('worker-repair-failed',phase=phase,category=type(error).__name__,protectedDiagnostics=str(ROOT/'operator-diagnostics.log'),requiresInspectionBeforeRetry=True,appMustRemainStopped=True)
  raise SystemExit(1)

if __name__=='__main__':main()
