#!/usr/bin/env python3
"""Attended protected staging only: never starts/stops services or edits learner state."""
import ast,hashlib,io,json,os,pathlib,re,stat,subprocess,sys,tarfile
SOURCE='389491f28ad5dffe7373df4277602b50cc4c37cc'
OLD='2e639b5e85e6e36925e8f6f5710958395b36d8d6'
EXPECTED={
 '/etc/learnloop/learnloop.env':'72429e67b9c453117872daffb5a8fd8dfb057ed8dfa3da8e8e57a4643e7e6c6c',
 '/etc/systemd/system/learnloop.service':'46e59a0ca202ed0742d411a2687f98b1d6aeee1d65d8e2a098e30fd71d9dab27',
 '/usr/local/libexec/learnloop-backup.py':'fef346407856adffb7ea8ac56a3daa4f1f37835e6a9c81648357ba7279ce03be',
 '/usr/local/libexec/asl-hq-scheduled-backup.py':'ef286ca741042338668d460133b713f870e3de2248ae841e6e012909fdf54738',
 '/etc/systemd/system/asl-hq-encrypted-backup.service.d/learnloop.conf':'c8af35d098193d0dfd62aa110b40790d495903ab3b1beb7f2e459f7ff0fc899e',
 '/etc/caddy/Caddyfile':'703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b',
 '/opt/learnloop/runtime/node24/bin/node':'a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01'}
FILES={'learnloop-app.tar.gz':'10e00312c464e8d5f6ff3f99d360ab78ac63e888b91b297b5fad502c656bca48',
 'learnloop.service':'3e56208ba90f9410e9741a5fdc5f0d24fc0ebe381318d4bd8323aec8910f352a',
 'learnloop-backup.py':'426dbe76b5860d3a8825135489e7cfb430cfb050fd97d8c6d49e666673926b2d'}
SUMS='9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455'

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
 if len(entries)!=177 or actual!=set(entries)|{'SHA256SUMS'}:raise ValueError('Unexpected release file set')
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
 normalized=adapter.replace(SOURCE,OLD).replace(SUMS,"fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d").replace('len(entries) != 177','len(entries) != 147')
 actual_adapter=pathlib.Path('/usr/local/libexec/learnloop-backup.py').read_text()
 if ast.dump(ast.parse(normalized))!=ast.dump(ast.parse(actual_adapter)):raise ValueError('Backup logic differs beyond reviewed pins')
 parent=protected('/var/backups/learnloop');root=parent/manifest['runId'];os.umask(0o077);root.mkdir(mode=0o700)
 for name,data in {**payload,'upgrade-manifest.json':raw}.items():
  with (root/name).open('xb') as f:f.write(data)
  (root/name).chmod(0o600)
 # Bootstrap supplies the exact hash-verified in-memory operator bytes; never reopen mutable home code.
 if not isinstance(globals().get('PINNED_OPERATOR_BYTES'),bytes):raise ValueError('Use the reviewed hash-pinned bootstrap')
 with (root/'prepare-public-signup.py').open('xb') as f:f.write(PINNED_OPERATOR_BYTES)
 count=unpack(root/'learnloop-app.tar.gz',root/'candidate-app')
 receipt={'schema':'learnloop.upgrade-stage-result/1','status':'protected-staging-verified-not-deployed','sourceCommit':SOURCE,'root':str(root),'verifiedFiles':count,'manifestSha256':expected,'activeReleaseUnchanged':str(pathlib.Path('/opt/learnloop/current').resolve())}
 with (root/'staging-result.json').open('x') as f:json.dump(receipt,f,indent=2)
 print(json.dumps(receipt),flush=True)

if __name__=='__main__':main()
