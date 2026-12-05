"""Diagnostic for frozen157a9707; no VPS action. Requires isolated Linux root.
Only the trusted-ancestor boundary is substituted for /dev/shm scratch.
Actual install_worker, umask and an unprivileged Node import are exercised.
"""
import hashlib,importlib.util,json,os,pathlib,shutil,stat,subprocess,tempfile
base=pathlib.Path('/mnt/d/Codex/LearnLoop')
operator=base/'releases/public-google-a1-b1-20261205-389491f/upgrade-materials/continue-public-signup.py'
worker_source=base/'releases/public-google-a1-b1-20261205-389491f/upgrade-materials/public-signup-migration.mjs'
node=str(base/'tests/runtime-v24.22.3/node-v24.22.3-linux-x64/bin/node')
assert hashlib.sha256(operator.read_bytes()).hexdigest()=='157a9707537fda15dd514e6442af9a774210f16b7258f7310ce0e171f943de08','Frozen operator differs'
assert hashlib.sha256(worker_source.read_bytes()).hexdigest()=='a373280c6426d50e9a8d3024d865507a58a974c53f934d19e35ca44932e013a8','Frozen worker differs'
assert os.geteuid()==0,'Run only this diagnostic as local Linux root'
reports=[]
for existing_parent in [False,True]:
 with tempfile.TemporaryDirectory(prefix='learnloop-worker-mode-',dir='/dev/shm') as dirname:
  home=pathlib.Path(dirname);home.chmod(0o755)
  spec=importlib.util.spec_from_file_location('exact_frozen_worker_install',operator);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
  m.ROOT=home/'protected';m.ROOT.mkdir(mode=0o700);shutil.copyfile(worker_source,m.ROOT/'public-signup-migration.mjs')
  opt=home/'opt';opt.mkdir(mode=0o755);opt.chmod(0o755);app=opt/'learnloop';app.mkdir(mode=0o755);app.chmod(0o755)
  m.WORKER=app/'operators'/'upgrade-20261205T191000Z'/'public-signup-migration.mjs'
  if existing_parent:m.WORKER.parent.parent.mkdir(mode=0o755);m.WORKER.parent.parent.chmod(0o755)
  def protected_fixture(path):
   path=pathlib.Path(path);assert path.is_relative_to(home)
   for p in (path,*path.parents):
    s=p.stat();assert p.resolve(strict=True)==p and s.st_uid==0 and not s.st_mode&0o022
    if p==home:break
   return path
  m.protected=protected_fixture
  prior=os.umask(0o077)
  try:m.install_worker()
  finally:os.umask(prior)
  def access():
   result=subprocess.run(['/usr/bin/test','-r',str(m.WORKER)],user=65534,group=65534,extra_groups=[],capture_output=True)
   launch=subprocess.run([node,'--input-type=module','-e','await import(process.argv[1]);console.log("worker-import-passed")',m.WORKER.as_uri()],user=65534,group=65534,extra_groups=[],capture_output=True,text=True,timeout=20,cwd='/')
   return {'readableAsUid65534':result.returncode==0,'nodeExit':launch.returncode,'nodeModuleNotFound':'ERR_MODULE_NOT_FOUND' in launch.stderr,'nodeAccessDenied':'EACCES' in launch.stderr,'importPassed':launch.stdout.strip()=='worker-import-passed'}
  before={'operatorsMode':oct(stat.S_IMODE(m.WORKER.parent.parent.stat().st_mode)),'runMode':oct(stat.S_IMODE(m.WORKER.parent.stat().st_mode)),'workerMode':oct(stat.S_IMODE(m.WORKER.stat().st_mode)),**access()}
  assert not before['readableAsUid65534'] and before['nodeExit']!=0
  m.WORKER.parent.parent.chmod(0o755);m.WORKER.parent.chmod(0o755)
  after=access();assert after['readableAsUid65534'] and after['nodeExit']==0 and after['importPassed']
  reports.append({'existingOperatorsParent':existing_parent,'umask':'0o077','exactFrozenInstallBefore':before,'localOnlyExplicitDirectoryModeDemonstration':after})
print(json.dumps({'schema':'learnloop.worker-permissions-repro/1','status':'reproduced-locally','trustedAncestorFixtureSubstitution':True,'realUnprivilegedLaunch':True,'reports':reports,'hostWrites':False,'temporaryFixtureRemoved':True},indent=2))