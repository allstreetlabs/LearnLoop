"""Local Linux root cases: actual installed worker, UID drop and migration.
Systemd/cloud are synthetic only in protocol cases; no VPS action.
"""
import contextlib,hashlib,importlib.util,io,json,os,pathlib,pwd,shutil,sqlite3,stat,subprocess,tempfile,types,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
PACKAGE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f')
NODE=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/runtime-v24.22.3/node-v24.22.3-linux-x64/bin/node')
def load(name,path):
 spec=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
helpers=load('existing_protocol_helpers',REPO/'test/public-signup-operators.test.py')
def repaired():return load('new_worker_repair',REPO/'deploy/asl-hq/continue-public-signup-worker-v2.py')
def write(path,raw,mode=0o600):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(raw);path.chmod(mode)
def drop_run(m,argv,**kwargs):
 options={}
 if kwargs.get('user') is not None:options.update(user=kwargs['user'],group=kwargs['group'],extra_groups=[])
 r=subprocess.run(list(map(str,argv)),env=kwargs.get('env'),cwd=kwargs.get('cwd','/'),capture_output=True,timeout=45,**options)
 if r.returncode:
  with (m.ROOT/'operator-diagnostics.log').open('ab') as f:f.write((m.base.get('step','local')+'\n').encode()+r.stdout+r.stderr+b'\n')
  raise RuntimeError('Synthetic worker process refused; diagnostics retained in fixture')
 return r.stdout
class ExactOwner:
 def __init__(self):
  self.temp=tempfile.TemporaryDirectory(prefix='learnloop-worker-fixed-',dir='/dev/shm');self.home=pathlib.Path(self.temp.name);self.home.chmod(0o755);m=self.m=repaired()
  m.ROOT=self.home/'protected';m.ROOT.mkdir(mode=0o700);write(m.ROOT/'public-signup-migration.mjs',(PACKAGE/'upgrade-materials/public-signup-migration.mjs').read_bytes())
  app=self.home/'opt/learnloop';app.mkdir(parents=True);app.parent.chmod(0o755);app.chmod(0o755);m.WORKER=app/'operators'/'upgrade-20261205T191000Z'/'public-signup-migration.mjs'
  m.DATA=self.home/'data/learnloop.sqlite';helpers.legacy.copy_db(helpers.old_fixture(),m.DATA);m.DATA.parent.chmod(0o700);m.DATA.chmod(0o600);os.chown(m.DATA.parent,65534,65534);os.chown(m.DATA,65534,65534)
  m.RELEASE=PACKAGE/'app';m.NODE=NODE;m.ENV=m.ROOT/'fictional.env'
  env={'NODE_ENV':'production','LEARNLOOP_AUTH_MODE':'google','LEARNLOOP_PUBLIC_ORIGIN':'https://learn.allstreetlabs.com','LEARNLOOP_PORT':'8830','LEARNLOOP_DATA_DIR':str(m.DATA.parent),'GOOGLE_REDIRECT_URI':'https://learn.allstreetlabs.com/auth/google/callback','GOOGLE_CLIENT_ID':'fixture.apps.googleusercontent.com','GOOGLE_CLIENT_SECRET':'FICTIONAL_NOT_A_CREDENTIAL','LEARNLOOP_GOOGLE_ACCOUNTS':json.dumps([{'sub':'pilot-one','ownerId':'local-owner'},{'sub':'pilot-two','ownerId':'fixture-two'}])}
  write(m.ENV,''.join(k+'='+json.dumps(v)+'\n' for k,v in env.items()).encode(),0o640)
  def protected(path):
   path=pathlib.Path(path);assert path.is_relative_to(self.home)
   for p in (path,*path.parents):
    s=p.stat();assert p.resolve(strict=True)==p and s.st_uid==0 and not s.st_mode&0o022
    if p==self.home:break
   return path
  m.protected=protected;m.pwd=types.SimpleNamespace(getpwnam=lambda name:pwd.getpwuid(65534));m.base={'step':'local-owner-rehearsal'};m.run=lambda argv,**kwargs:drop_run(m,argv,**kwargs)
 def close(self):self.temp.cleanup()
class InstalledWorkerCases(unittest.TestCase):
 def setUp(self):self.assertEqual(os.geteuid(),0,'Run local permission cases as Linux root');self.f=ExactOwner();self.addCleanup(self.f.close)
 def exercise(self):
  m=self.f.m;self.assertEqual(stat.S_IMODE(m.WORKER.parent.parent.stat().st_mode),0o755);self.assertEqual(stat.S_IMODE(m.WORKER.parent.stat().st_mode),0o755);self.assertEqual(stat.S_IMODE(m.WORKER.stat().st_mode),0o644)
  self.assertEqual(stat.S_IMODE(m.ROOT.stat().st_mode),0o700);self.assertEqual(stat.S_IMODE(m.DATA.parent.stat().st_mode),0o700)
  before=m.rows(m.DATA);proof=m.verify_worker_launch();self.assertEqual(proof['uid'],65534);self.assertFalse(set(proof['groups'])-{65534});self.assertEqual(proof['capEff'],'0000000000000000')
  preview=m.migration('preview');self.assertEqual(preview['counts']['items'],224);self.assertEqual(m.rows(m.DATA),before)
  applied=m.migration('apply',preview['preservedBeforeFingerprint']);self.assertEqual(applied['newItems'],0);self.assertEqual(applied['publicCatalogRows'],1)
  after=m.rows(m.DATA);self.assertEqual(set(after),set(before)|{'public_course_catalog'})
  for name,table in before.items():
   expected={key:{**row,'access_kind':'invited','email':None} for key,row in table.items()} if name=='auth_identities' else table
   self.assertEqual(after[name],expected)

  for path in m.DATA.parent.glob('learnloop.sqlite*'):self.assertEqual(path.stat().st_uid,65534)
 def test_new_install_under_exact_0077_umask_then_real_uid_preview_and_apply(self):
  prior=os.umask(0o077)
  try:self.f.m.install_worker();self.exercise()
  finally:os.umask(prior)
 def test_existing_public_parent_and_new_leaf_under_0077(self):
  m=self.f.m;m.WORKER.parent.parent.mkdir(mode=0o755);m.WORKER.parent.parent.chmod(0o755);prior=os.umask(0o077)
  try:m.install_worker();self.exercise()
  finally:os.umask(prior)
 def broken_worker(self):
  m=self.f.m;prior=os.umask(0o077)
  try:m.WORKER.parent.mkdir(parents=True,mode=0o755);write(m.WORKER,(m.ROOT/'public-signup-migration.mjs').read_bytes(),0o644)
  finally:os.umask(prior)
  return m
 def test_exact_broken_path_repaired_then_real_uid_preview_and_apply(self):
  m=self.broken_worker();self.assertNotEqual(subprocess.run(['/usr/bin/test','-r',str(m.WORKER)],user=65534,group=65534,extra_groups=[]).returncode,0)
  prior=os.umask(0o077)
  try:m.repair_directories(m.worker_path_metadata());self.exercise()
  finally:os.umask(prior)
 def test_unknown_contents_and_directory_replacement_refuse_before_any_chmod(self):
  m=self.broken_worker();write(m.WORKER.parent/'unknown',b'fictional');self.assertRaisesRegex(ValueError,'unknown contents',m.worker_path_metadata);(m.WORKER.parent/'unknown').unlink();meta=m.worker_path_metadata();old=m.WORKER.parent.with_name('saved');m.WORKER.parent.rename(old);m.WORKER.parent.mkdir(mode=0o700);write(m.WORKER,(m.ROOT/'public-signup-migration.mjs').read_bytes(),0o644)
  self.assertRaisesRegex(ValueError,'changed after inspection',m.repair_directories,meta);self.assertEqual(stat.S_IMODE(m.WORKER.parent.parent.stat().st_mode),0o700);self.assertEqual(stat.S_IMODE(m.WORKER.parent.stat().st_mode),0o700)
 def test_worker_symlink_and_hardlink_refuse_without_widening(self):
  m=self.broken_worker();m.WORKER.unlink();m.WORKER.symlink_to(m.ROOT/'public-signup-migration.mjs');self.assertRaises((ValueError,AssertionError,OSError),m.worker_path_metadata);m.WORKER.unlink();write(m.WORKER,(m.ROOT/'public-signup-migration.mjs').read_bytes(),0o644);os.link(m.WORKER,m.ROOT/'extra-link');self.assertRaisesRegex(ValueError,'metadata',m.worker_path_metadata);self.assertEqual(stat.S_IMODE(m.WORKER.parent.stat().st_mode),0o700)
 def test_fresh_installer_does_not_widen_an_existing_private_parent(self):
  m=self.f.m;m.WORKER.parent.parent.mkdir(mode=0o700);self.assertRaisesRegex(ValueError,'inspection',m.install_worker);self.assertFalse(m.WORKER.exists());self.assertEqual(stat.S_IMODE(m.WORKER.parent.parent.stat().st_mode),0o700)
class FailedPreview:
 def __init__(self):
  self.f=helpers.fixture();f=self.f;old=f.n;f.home.chmod(0o755)
  root=f.home/'upgrade-20261205T191000Z';old.ROOT.rename(root);old.ROOT=root;root.chmod(0o700);old.base['ROOT']=root
  app=f.home/'opt/learnloop';app.mkdir(parents=True);app.parent.chmod(0o755);app.chmod(0o755);old.WORKER=app/'operators'/root.name/'public-signup-migration.mjs'
  old.pwd=types.SimpleNamespace(getpwnam=lambda name:pwd.getpwuid(65534));os.chown(old.DATA.parent,65534,65534);old.DATA.parent.chmod(0o700);os.chown(old.DATA,65534,65534);old.DATA.chmod(0o600);os.chown(old.ENV,0,65534)
  fallback=f.run
  def run(argv,**kwargs):
   if str(argv[0])==str(NODE):f.calls.append(list(map(str,argv)));return drop_run(old,argv,**kwargs)
   return fallback(argv,**kwargs)
  old.run=run;old.base['run']=run
  prior=os.umask(0o077)
  try:
   try:
    with contextlib.redirect_stdout(io.StringIO()):old.apply_upgrade()
   except RuntimeError:pass
   else:raise AssertionError('Original failed preview did not reproduce')
  finally:os.umask(prior)
  assert json.loads((root/'upgrade-state.json').read_text())['phase']=='preview-public-signup-migration'
  before=root/'before-upgrade/checkpoint/learnloop.sqlite'
  write(before.parent/'manifest.json',json.dumps({'schema':'learnloop.data-checkpoint/1','releaseSha':old.OLD,'files':[{'name':'learnloop.sqlite','sha256':old.sha(before)}]}).encode())
  for name in ['prepare-public-signup.py','continue-public-signup.py','continuation-manifest-public.json']:
   dest={'continue-public-signup.py':'continue-upgrade.py','continuation-manifest-public.json':'continuation-manifest.json'}.get(name,name);write(root/dest,(PACKAGE/'upgrade-materials'/name).read_bytes())
  write(root/'staging-result.json',json.dumps({'sourceCommit':old.SOURCE,'status':'protected-staging-verified-not-deployed','verifiedFiles':177}).encode())
  n=self.n=repaired()
  for key in ['ROOT','STAGE','RELEASE','CURRENT','DATA','NODE','UNIT','ADAPTER','HELPER','DROPIN','CADDY','ENV','BOOT_LINK','WORKER','UNCHANGED','ENV_BASE','OLD_UNIT','OLD_ADAPTER','OLD_HELPER','NEW_UNIT','NEW_ADAPTER','NEW_HELPER']:
   setattr(n,key,getattr(old,key))
  n.REPAIR_ENTRY=root/'continue-worker-repair-v2.py';n.pwd=old.pwd;n.protected=old.protected;n.base=old.base;n.run=run;n.load=old.load;n.state=old.state;n.prop=old.prop;n.PINNED_OPERATOR_BYTES=(REPO/'deploy/asl-hq/continue-public-signup-worker-v2.py').read_bytes()
 def close(self):self.f.close()
 def resume(self):
  with patch.object(self.n.socket,'gethostname',lambda:'asl-hq'),contextlib.redirect_stdout(io.StringIO()):
   self.n.claim();prior=os.umask(0o077)
   try:return self.n.resume_worker()
   finally:os.umask(prior)
class GuardedResumeCases(unittest.TestCase):
 def setUp(self):self.assertEqual(os.geteuid(),0);self.x=FailedPreview();self.addCleanup(self.x.close)
 def test_exact_failed_preview_real_installed_uid_resume_preserves_data_and_stays_off(self):
  n=self.x.n;before=n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite';old_diagnostic=(n.ROOT/'operator-diagnostics.log').read_bytes();self.x.resume();r=json.loads((n.ROOT/'deployment-result.json').read_text());n.preserved(before,n.DATA)
  self.assertEqual(r['workerLaunch']['uid'],65534);self.assertEqual(r['workerLaunch']['capEff'],'0000000000000000');self.assertEqual(r['counts']['items'],224);self.assertFalse(r['appStarted']);self.assertEqual(self.x.f.enabled,'disabled');self.assertEqual(n.state('learnloop.service'),'inactive');self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active');self.assertEqual(n.sha(n.HELPER),n.NEW_HELPER);self.assertEqual((n.ROOT/'operator-diagnostics-before-worker-repair.log').read_bytes(),old_diagnostic);self.assertEqual(n.sha(n.ROOT/'continue-upgrade.py'),n.ORIGINAL_OPERATOR_SHA)
  self.assertFalse(any(call[:3]==['systemctl','start','learnloop.service'] for call in self.x.f.calls));self.assertRaisesRegex(ValueError,'already claimed',self.x.resume)
 def test_changed_data_refuses_before_repair_or_claim(self):
  n=self.x.n
  with contextlib.closing(sqlite3.connect(n.DATA)) as db:db.execute("UPDATE users SET display_name='fictional changed after capture' WHERE id='local-owner'");db.commit()
  self.assertRaisesRegex(ValueError,'Data differs',self.x.resume);self.assertFalse(n.REPAIR_ENTRY.exists());self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700)
 def test_migration_flag_refuses_before_any_chmod(self):
  n=self.x.n;p=n.ROOT/'upgrade-state.json';r=json.loads(p.read_text());r['migrationStarted']=True;write(p,json.dumps(r).encode());self.assertRaisesRegex(ValueError,'exact failed',self.x.resume);self.assertFalse(n.REPAIR_ENTRY.exists());self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700)
 def test_boot_enablement_drift_refuses_before_repair(self):
  n=self.x.n;self.x.f.enabled='enabled';n.BOOT_LINK.symlink_to(n.UNIT);self.assertRaisesRegex(ValueError,'boot enablement',self.x.resume);self.assertFalse(n.REPAIR_ENTRY.exists());self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700);self.assertEqual(n.state('learnloop.service'),'inactive')
 def test_unknown_worker_contents_or_shared_pin_are_preserved(self):
  n=self.x.n;write(n.WORKER.parent/'unknown',b'unknown private state');self.assertRaisesRegex(ValueError,'unknown contents',self.x.resume);self.assertFalse(n.REPAIR_ENTRY.exists());(n.WORKER.parent/'unknown').unlink();n.HELPER.write_bytes(b'unknown shared helper');self.assertRaises(ValueError,self.x.resume);self.assertEqual(n.HELPER.read_bytes(),b'unknown shared helper');self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700)
 def test_lost_receipt_after_actual_commit_keeps_new_context_off_without_data_rollback(self):
  n=self.x.n;actual=n.migration
  def migrate(mode,fingerprint=None):
   result=actual(mode,fingerprint)
   if mode=='apply':raise RuntimeError('fictional receipt lost after actual commit')
   return result
  n.migration=migrate;self.assertRaisesRegex(RuntimeError,'receipt lost',self.x.resume);n.preserved(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite',n.DATA);self.assertEqual(n.CURRENT.resolve(),n.RELEASE);self.assertEqual(n.sha(n.HELPER),n.NEW_HELPER);self.assertEqual(n.state('learnloop.service'),'inactive');self.assertEqual(self.x.f.enabled,'disabled');self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active');self.assertFalse((n.ROOT/'deployment-result.json').exists())
if __name__=='__main__':unittest.main()