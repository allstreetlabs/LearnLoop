#!/usr/bin/env python3
"""Attended protected staging only: never starts/stops services or edits learner state."""
import ast,hashlib,io,json,os,pathlib,re,stat,subprocess,sys,tarfile
SOURCE='df4759762c8044dd978a0545106fc603003e23c7'
OLD='1ff42455a178164cc72eca59a561df735f583bbf'
EXPECTED={
 '/etc/systemd/system/learnloop.service':'7c1eb5458c11eb960f43343a8bfc0f9db1830d54d7522b8df11f16959352fd25',
 '/usr/local/libexec/learnloop-backup.py':'a839c97e69a6e1f8439191e9040b2238c63502ddb3543e7328dc2dea6e614f29',
 '/usr/local/libexec/asl-hq-scheduled-backup.py':'fec942595cca9588a240ed31782f7463ce4d39b494b51a039dca9b6dba9544f6',
 '/etc/systemd/system/asl-hq-encrypted-backup.service.d/learnloop.conf':'c8af35d098193d0dfd62aa110b40790d495903ab3b1beb7f2e459f7ff0fc899e',
 '/etc/caddy/Caddyfile':'703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b',
 '/opt/learnloop/runtime/node24/bin/node':'a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01'}
FILES={'learnloop-app.tar.gz':'03467cbf15e54448cee68863006fa15305d88d2251c0d4f9b20e9efbe3db6112',
 'learnloop.service':'acc85cc99e58cbf71c48497039f9ed509e21ef395f23506edae69d2b6cb2e1b6',
 'learnloop-backup.py':'85cab9f00fd687a4d0523e8d602db5df0481338f75c936d8c58234694cd798a1'}
SUMS='65996bf20cefd866be15bd68b4a1c6d1db3e73ca41313d2b891f0d13eb9f08d8'

def sha(data):return hashlib.sha256(data).hexdigest()
def protected(path):
 path=pathlib.Path(path)
 for p in (path,*path.parents):
  info=p.stat()
  if p.resolve(strict=True)!=p or info.st_uid!=0 or info.st_mode&0o022:raise ValueError('Untrusted protected path')
 return path

def read_pinned(directory,name,limit):
 fd=os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=directory)
 with os.fdopen(fd,'rb',buffering=0) as f:
  before=os.fstat(f.fileno())
  if not stat.S_ISREG(before.st_mode) or before.st_nlink!=1 or before.st_size>limit:raise ValueError('Unexpected staged file type/size')
  data=f.read(limit+1);after=os.fstat(f.fileno());named=os.stat(name,dir_fd=directory,follow_symlinks=False)
  identity=lambda s:(s.st_dev,s.st_ino,s.st_size,s.st_mtime_ns)
  if len(data)!=before.st_size or len(data)>limit or identity(before)!=identity(after) or identity(after)!=identity(named):raise ValueError('Staged bytes changed')
  return data

def unpack(archive,dest):
 dest.mkdir(mode=0o700)
 with tarfile.open(archive,'r:gz') as tar:
  members=tar.getmembers()
  if len(members)>2000 or sum(m.size for m in members)>128*1024**2:raise ValueError('Oversized app archive')
  names=set()
  for m in members:
   path=pathlib.PurePosixPath(m.name)
   if path.is_absolute() or '..' in path.parts or '\\' in m.name or not(m.isdir() or m.isfile()) or (path.as_posix() in names):raise ValueError('Unsafe app member')
   names.add(path.as_posix())
  tar.extractall(dest,members=members,filter='data')
 actual={p.relative_to(dest).as_posix() for p in dest.rglob('*') if p.is_file()}
 sums=(dest/'SHA256SUMS').read_bytes()
 if sha(sums)!=SUMS:raise ValueError('Release sums differ')
 entries={}
 for line in sums.decode().splitlines():
  digest,name=line.split('  ',1);p=pathlib.PurePosixPath(name)
  if not re.fullmatch('[a-f0-9]{64}',digest) or p.is_absolute() or '..' in p.parts or name in entries:raise ValueError('Unsafe release manifest')
  entries[name]=digest
 if len(entries)!=138 or actual!=set(entries)|{'SHA256SUMS'}:raise ValueError('Unexpected release file set')
 for name,digest in entries.items():
  p=dest/name
  if p.is_symlink() or sha(p.read_bytes())!=digest:raise ValueError('Release bytes differ')
 if json.loads((dest/'release.json').read_text()).get('sourceCommit')!=SOURCE:raise ValueError('Release provenance differs')
 return len(entries)

def main():
 stage=pathlib.Path(sys.argv[1]);expected=sys.argv[2]
 if os.geteuid()!=0 or not re.fullmatch('[a-f0-9]{64}',expected) or stage.parent!=pathlib.Path('/home/sam') or not re.fullmatch('learnloop-upgrade-[0-9]{8}T[0-9]{6}Z',stage.name):raise ValueError('Expected attended root and exact staging identity')
 if subprocess.run(['hostname','-s'],capture_output=True,text=True,check=True).stdout.strip()!='asl-hq':raise ValueError('Expected HQ host')
 for name,digest in EXPECTED.items():
  path=protected(name)
  if sha(path.read_bytes())!=digest:raise ValueError('Protected baseline changed; preserve concurrent work')
 if pathlib.Path('/opt/learnloop/current').resolve(strict=True)!=pathlib.Path('/opt/learnloop/releases')/OLD:raise ValueError('Existing current release differs')
 for unit,expected_state in [('learnloop.service','active'),('asl-hq-encrypted-backup.service','inactive'),('asl-hq-encrypted-backup.timer','active')]:
  state=subprocess.run(['systemctl','is-active',unit],capture_output=True,text=True,timeout=10).stdout.strip()
  if state!=expected_state:raise ValueError('Service/backup window differs')
 directory=os.open(stage,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
 try:
  raw=read_pinned(directory,'upgrade-manifest.json',65536)
  if sha(raw)!=expected:raise ValueError('Upgrade manifest differs')
  manifest=json.loads(raw)
  if manifest!={'schema':'learnloop.upgrade-stage/1','sourceCommit':SOURCE,'runId':stage.name.removeprefix('learnloop-'),'files':FILES}:raise ValueError('Upgrade scope differs')
  payload={name:read_pinned(directory,name,128*1024**2) for name in FILES}
  if any(sha(payload[name])!=digest for name,digest in FILES.items()):raise ValueError('Staged payload differs')
 finally:os.close(directory)
 oldunit=pathlib.Path('/etc/systemd/system/learnloop.service').read_bytes()
 if oldunit.count(OLD.encode())!=3 or oldunit.replace(OLD.encode(),SOURCE.encode())!=payload['learnloop.service']:raise ValueError('Unit would change existing isolation')
 adapter=payload['learnloop-backup.py'].decode()
 normalized=adapter.replace(SOURCE,OLD).replace(SUMS,'3ffbfd714fcfab928b21fd5dd680d8fc032ba180fed95987d3b2edec4f86ca48').replace('len(entries) != 138','len(entries) != 119')
 actual_adapter=pathlib.Path('/usr/local/libexec/learnloop-backup.py').read_text()
 if ast.dump(ast.parse(normalized))!=ast.dump(ast.parse(actual_adapter)):raise ValueError('Backup logic differs beyond reviewed pins')
 parent=protected('/var/backups/learnloop');root=parent/manifest['runId'];os.umask(0o077);root.mkdir(mode=0o700)
 for name,data in {**payload,'upgrade-manifest.json':raw}.items():
  with (root/name).open('xb') as f:f.write(data)
  (root/name).chmod(0o600)
 # Bootstrap supplies the exact hash-verified in-memory operator bytes; never reopen mutable home code.
 if not isinstance(globals().get('PINNED_OPERATOR_BYTES'),bytes):raise ValueError('Use the reviewed hash-pinned bootstrap')
 with (root/'prepare-upgrade.py').open('xb') as f:f.write(PINNED_OPERATOR_BYTES)
 count=unpack(root/'learnloop-app.tar.gz',root/'candidate-app')
 receipt={'schema':'learnloop.upgrade-stage-result/1','status':'protected-staging-verified-not-deployed','sourceCommit':SOURCE,'root':str(root),'verifiedFiles':count,'manifestSha256':expected,'activeReleaseUnchanged':str(pathlib.Path('/opt/learnloop/current').resolve())}
 with (root/'staging-result.json').open('x') as f:json.dump(receipt,f,indent=2)
 print(json.dumps(receipt),flush=True)

if __name__=='__main__':main()
