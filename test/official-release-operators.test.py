"""Local Linux root/UID/umask rehearsal; systemd/cloud are simulated, admission is real."""
import contextlib,hashlib,importlib.util,io,json,os,pathlib,pwd,shutil,sqlite3,stat,subprocess,sys,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
BASE=pathlib.Path('/mnt/d/Codex/LearnLoop')
APP=BASE/'releases/official-private-20261208-0af01e3/app'
MATERIAL=BASE/'tests/official-release-20261208/operator-fixture-multi/upgrade-materials'
OLD=BASE/'releases/public-google-a1-b1-20261205-389491f'
NODE=BASE/'tests/runtime-v24.22.3/node-v24.22.3-linux-x64/bin/node'
def load(name,path):
 spec=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
legacy=load('official_scaffolding',REPO/'test/continue-structure.test.py')
class Package:
 def __truediv__(self,name):
  path=pathlib.PurePosixPath(name)
  if path.parts[0]=='app':return APP.joinpath(*path.parts[1:])
  if path.parts[0]=='upgrade-materials':return MATERIAL.joinpath(*path.parts[1:])
  raise ValueError('Unexpected fixture package path')
legacy.PACKAGE=Package();legacy.OLD_PACKAGE=OLD;legacy.module=lambda:load('official_operator',MATERIAL/'continue-official.py')
def source_fixture():
 for p in sorted((BASE/'tests/official-release-20261208').glob('rehearsal-*/learnloop.sqlite')):
  with contextlib.closing(sqlite3.connect(p.as_uri()+'?mode=ro&immutable=1',uri=True)) as db:
   if not db.execute("SELECT 1 FROM sqlite_master WHERE name='curated_course_drafts'").fetchone() and db.execute('SELECT count(*) FROM users').fetchone()==(3,) and {r[0] for r in db.execute('SELECT id FROM subject_registry')}=={'language','industry','technology','other'} and [r[1] for r in db.execute('PRAGMA table_info(sessions)')]==['token','expires','user_id']:return p
 raise ValueError('Run synthetic migration fixture first')
legacy.FIXTURE=source_fixture()
class Fixture:
 def __init__(self):
  self.f=legacy.Rehearsal();f=self.f;n=self.n=f.n
  self.home=f.home;self.home.chmod(0o755);n.RELEASE.parent.chmod(0o755);n.DATA.parent.chmod(0o700)
  os.chown(n.DATA.parent,65534,65534);os.chown(n.DATA,65534,65534);n.DATA.chmod(0o600)
  n.WORKER=self.home/'operators'/n.ROOT.name/'official-catalog-migration.mjs'
  shutil.copyfile(MATERIAL/'official-catalog-migration.mjs',n.ROOT/'official-catalog-migration.mjs')
  env={'NODE_ENV':'production','LEARNLOOP_AUTH_MODE':'google','LEARNLOOP_PUBLIC_ORIGIN':'https://learn.allstreetlabs.com','LEARNLOOP_PORT':'8830','LEARNLOOP_DATA_DIR':str(n.DATA.parent),'GOOGLE_REDIRECT_URI':'https://learn.allstreetlabs.com/auth/google/callback','GOOGLE_CLIENT_ID':'fictional.apps.googleusercontent.com','GOOGLE_CLIENT_SECRET':'FICTIONAL_NOT_A_CREDENTIAL','LEARNLOOP_GOOGLE_ACCOUNTS':json.dumps([{'sub':'original-fictional','ownerId':'local-owner'},{'sub':'second-fictional','ownerId':'second-owner'}]),'LEARNLOOP_PUBLIC_SIGNUP':'true','LEARNLOOP_PUBLIC_USER_LIMIT':'250'}
  n.ENV.write_text(''.join(k+'='+json.dumps(v)+'\n' for k,v in env.items()));n.ENV_BASE=n.sha(n.ENV);os.chown(n.ENV,0,65534)
  n.pwd=type('DataOwner',(),{'getpwnam':staticmethod(lambda name:pwd.getpwuid(65534))})
  original_run=f.run
  def run(argv,**kw):
   if str(argv[0])==str(NODE):
    r=subprocess.run(list(map(str,argv)),env=kw.get('env'),user=kw.get('user'),group=kw.get('group'),extra_groups=[],cwd=kw.get('cwd'),capture_output=True,timeout=60)
    if r.returncode:raise RuntimeError('Synthetic UID CLI failed: '+r.stderr.decode())
    return r.stdout
   return original_run(argv,**kw)
  n.run=run;n.base['run']=run
  def context(ext=None):
   new=n.CURRENT.resolve()==n.RELEASE;target=n.CURRENT.resolve()
   if n.sha(n.UNIT)!=(n.NEW_UNIT if new else n.OLD_UNIT) or n.sha(n.ADAPTER)!=(n.NEW_ADAPTER if new else n.OLD_ADAPTER):raise ValueError('Mixed unit/adapter/release')
   if ext:
    if target.name!=ext['SOURCE_COMMIT'] or n.sha(target/'SHA256SUMS')!=ext['SUMS_SHA256'] or len((target/'SHA256SUMS').read_text().splitlines())!=(183 if new else 177):raise ValueError('Pinned release differs')
    for line in (target/'SHA256SUMS').read_text().splitlines():
     digest,name=line.split('  ',1)
     if n.sha(target/name)!=digest:raise ValueError('Packaged bytes differ')
   return target
  original_load=f.real_load
  def capture(extension,root):
   adapter=original_load(n.ADAPTER,'real_owner_adapter')
   adapter.update(DATA=n.DATA,NODE=NODE,ENV=n.ENV,UNIT=n.UNIT,BACKUP_DROPIN=n.DROPIN,CURRENT=n.CURRENT,RELEASES=n.RELEASE.parent)
   adapter['release_context']=lambda:context(extension);adapter['learner_account']=lambda:pwd.getpwuid(65534)
   def trusted(p,mode=None):
    p=n.protected(p)
    if p.is_symlink() or not p.is_file() or mode is not None and stat.S_IMODE(p.stat().st_mode)!=mode:raise ValueError('Synthetic protected file differs')
    return p
   adapter['trusted_file']=trusted
   def identity():
    s=n.DATA.lstat()
    if not stat.S_ISREG(s.st_mode) or (s.st_uid,s.st_gid,stat.S_IMODE(s.st_mode),s.st_nlink)!=(65534,65534,0o600,1):raise ValueError('Source metadata differs')
    return s.st_dev,s.st_ino
   adapter['source_identity']=identity;adapter['capture'](root)
   for suffix in ['-wal','-shm']:
    p=pathlib.Path(str(n.DATA)+suffix)
    if p.exists():assert (p.stat().st_uid,p.stat().st_gid)==(65534,65534)
  def load_checked(path,name):
   if path==n.HELPER:
    helper=f.raw_helper();admit=helper['learnloop_extension']
    def admitted():
     f.admissions+=1;ext=admit();ext['release_context']=lambda:context(ext);ext['capture']=lambda root:capture(ext,root);return ext
    helper['learnloop_extension']=admitted;return helper
   return original_load(path,name)
  n.load=load_checked;n.base['verify_private_unit']=lambda:context();n.verify_signup_mode=lambda enabled:None
  # Scope substitution only for the fixed fuser executable; its real process result is retained.
  original_protected=n.protected
  n.protected=lambda p:pathlib.Path(p) if pathlib.Path(p)==pathlib.Path('/usr/bin/fuser') else original_protected(p)
  def cloud(snapshot,manifest):
   target=n.ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop'
   target.parent.mkdir(parents=True)
   n.backup_context()['capture'](target);db=target/'checkpoint/learnloop.sqlite'
   (n.ROOT/'recovery-export.enc').write_bytes(b'FICTIONAL cloud envelope')
   return {'snapshot':snapshot,'checkpointSha256':n.sha(db),'encryptedExportSha256':n.sha(n.ROOT/'recovery-export.enc'),'combinedVerification':'passed'}
  n.base['recover_from_cloud']=cloud
 def close(self):self.f.close()
 def apply(self):
  before=os.umask(0o077)
  try:
   with contextlib.redirect_stdout(io.StringIO()):self.n.apply_upgrade()
  finally:os.umask(before)
class Checks(unittest.TestCase):
 def fixture(self):x=Fixture();self.addCleanup(x.close);return x
 def test_uid077_exact_installed_worker_admission_cloud_and_publish_gate(self):
  x=self.fixture();n=x.n;x.apply();r=json.loads((n.ROOT/'deployment-result.json').read_text())
  self.assertEqual(r['counts']['users'],3);self.assertEqual(r['preservation']['newItems'],0);self.assertEqual(x.f.enabled,'disabled');self.assertEqual(x.f.services['learnloop.service'],'inactive');self.assertEqual(x.f.services['asl-hq-encrypted-backup.timer'],'active')
  self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o755);self.assertEqual(n.verify_worker_launch()['uid'],65534);self.assertGreater(x.f.admissions,3)
  with self.assertRaisesRegex(ValueError,'attestation'):n.publish('0'*64,r['checkpointSha256'])
  with contextlib.redirect_stdout(io.StringIO()):n.publish(r['snapshot'],r['checkpointSha256'])
  self.assertEqual(x.f.enabled,'enabled');self.assertEqual(x.f.services['learnloop.service'],'active')
 def test_real_main_cli_claim_077_and_uid_worker(self):
  x=self.fixture();n=x.n
  run_id=json.loads((MATERIAL/'operator-receipt.json').read_text())['runId'];oldroot=n.ROOT;newroot=x.home/run_id;oldroot.rename(newroot);n.ROOT=newroot;n.base['ROOT']=newroot;n.WORKER=x.home/'operators'/run_id/'official-catalog-migration.mjs'
  for name in n.EXTRAS:
   (n.ROOT/name).unlink();shutil.copyfile(MATERIAL/name,n.STAGE/name)
  shutil.copyfile(MATERIAL/'continuation-manifest-official.json',n.STAGE/'continuation-manifest-official.json')
  shutil.copyfile(MATERIAL/'prepare-official.py',n.ROOT/'prepare-official.py')
  (n.ROOT/'staging-result.json').write_text(json.dumps({'sourceCommit':n.SOURCE,'status':'protected-staging-verified-not-deployed','verifiedFiles':183}))
  n.PINNED_OPERATOR_BYTES=(MATERIAL/'continue-official.py').read_bytes();original_load=n.load;fixture_base=n.base
  n.load=lambda path,name:fixture_base if path==n.ROOT/'base-operator.py' else original_load(path,name)
  before=os.umask(0o077)
  try:
   with patch.object(n.socket,'gethostname',lambda:'asl-hq'),patch.object(sys,'argv',['continue-official.py','apply']),contextlib.redirect_stdout(io.StringIO()):n.main()
  finally:os.umask(before)
  self.assertEqual((n.ROOT/'continue-upgrade.py').read_bytes(),n.PINNED_OPERATOR_BYTES);self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o755);self.assertEqual(n.verify_worker_launch()['uid'],65534);self.assertEqual(x.f.services['learnloop.service'],'inactive');self.assertEqual(x.f.enabled,'disabled')
 def test_real_helper_rejects_mixed_or_unknown_pairs(self):
  x=self.fixture();n=x.n
  for helper,adapter,ok in [(n.HELPER.read_bytes(),n.ADAPTER.read_bytes(),True),((n.ROOT/'hq-scheduled-backup.py').read_bytes(),(n.ROOT/'learnloop-backup.py').read_bytes(),True),(n.HELPER.read_bytes(),(n.ROOT/'learnloop-backup.py').read_bytes(),False),((n.ROOT/'hq-scheduled-backup.py').read_bytes(),n.ADAPTER.read_bytes(),False)]:
   n.HELPER.write_bytes(helper);n.ADAPTER.write_bytes(adapter)
   if ok:x.f.raw_helper()['learnloop_extension']()
   else:
    with self.assertRaises(ValueError):x.f.raw_helper()['learnloop_extension']()
 def test_drift_or_occupied_backup_refuses_before_app_stop(self):
  for target in ['ENV','HELPER','CADDY','backup']:
   x=self.fixture();n=x.n
   if target=='backup':x.f.services['asl-hq-encrypted-backup.service']='active'
   else:getattr(n,target).write_bytes(b'FICTIONAL concurrent owner edit')
   with self.assertRaises(ValueError):x.apply()
   self.assertEqual(x.f.services['learnloop.service'],'active');self.assertEqual(x.f.enabled,'enabled')
 def test_cloud_failure_keeps_app_stopped_boot_disabled_with_compatible_timer(self):
  x=self.fixture();n=x.n
  def fail(*args):raise RuntimeError('FICTIONAL cloud failure')
  n.base['recover_from_cloud']=fail
  with self.assertRaisesRegex(RuntimeError,'cloud failure'):x.apply()
  self.assertEqual(x.f.services['learnloop.service'],'inactive');self.assertEqual(x.f.enabled,'disabled');self.assertEqual(x.f.services['asl-hq-encrypted-backup.timer'],'active');n.backup_context()
 def test_committed_wal_owner_capture_without_root_live_sqlite(self):
  x=self.fixture();n=x.n
  code="import{DatabaseSync}from'node:sqlite';let d=new DatabaseSync(process.argv[1]);d.exec(\"PRAGMA journal_mode=WAL;PRAGMA wal_autocheckpoint=0;UPDATE users SET display_name='Committed fictional WAL' WHERE id='local-owner'\");console.log('ready');setInterval(()=>{},1000);"
  child=subprocess.Popen([str(NODE),'--input-type=module','-e',code,str(n.DATA)],stdout=subprocess.PIPE,stderr=subprocess.PIPE,user=65534,group=65534,extra_groups=[],cwd='/')
  try:self.assertEqual(child.stdout.readline().strip(),b'ready')
  finally:child.kill();child.wait(timeout=10);child.stdout.close();child.stderr.close()
  wal=pathlib.Path(str(n.DATA)+'-wal');self.assertGreater(wal.stat().st_size,32);self.assertEqual((wal.stat().st_uid,wal.stat().st_gid),(65534,65534))
  connect=sqlite3.connect
  def closed_only(path,*args,**kw):
   if str(path).split('?',1)[0] in (str(n.DATA),n.DATA.as_uri()):raise AssertionError('Root must not open live SQLite')
   return connect(path,*args,**kw)
  with patch.object(sqlite3,'connect',closed_only):x.apply()
  before=n.capture_snapshot(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite');self.assertEqual(next(r for r in before['rows']['users'] if r['id']=='local-owner')['display_name'],'Committed fictional WAL');self.assertEqual(x.f.services['learnloop.service'],'inactive')
 def test_write_after_preview_refuses_before_migration_and_keeps_old_context(self):
  x=self.fixture();n=x.n;original=n.migration
  def changed(mode,fingerprint=None):
   result=original(mode,fingerprint)
   if mode=='preview':
    code="import{DatabaseSync}from'node:sqlite';let d=new DatabaseSync(process.argv[1]);d.exec(\"UPDATE users SET display_name='Late fictional commit' WHERE id='local-owner'\");d.close();"
    subprocess.run([str(NODE),'--input-type=module','-e',code,str(n.DATA)],user=65534,group=65534,extra_groups=[],cwd='/',capture_output=True,check=True)
   return result
  n.migration=changed
  with self.assertRaisesRegex(ValueError,'Stopped source changed'):x.apply()
  self.assertEqual(n.CURRENT.resolve(),n.RELEASE.parent/n.OLD);self.assertEqual(x.f.services['learnloop.service'],'inactive');self.assertEqual(x.f.enabled,'disabled');self.assertFalse(json.loads((n.ROOT/'upgrade-state.json').read_text()).get('migrationStarted'))
 def test_handle_probe_error_refuses(self):
  x=self.fixture();n=x.n
  with patch.object(n.subprocess,'run',return_value=type('FailedProbe',(),{'returncode':1,'stdout':b'','stderr':b'FICTIONAL permission error'})()):
   with self.assertRaisesRegex(ValueError,'handle probe failure'):n.assert_no_data_handles()
 def test_code_rollback_cas_restores_coupled_old_context_keeps_data_and_app_off(self):
  x=self.fixture();n=x.n;x.apply()
  with contextlib.redirect_stdout(io.StringIO()):n.rollback_private()
  self.assertEqual(n.CURRENT.resolve(),n.RELEASE.parent/n.OLD);self.assertEqual(n.sha(n.UNIT),n.OLD_UNIT);self.assertEqual(n.sha(n.ADAPTER),n.OLD_ADAPTER);self.assertEqual(n.sha(n.HELPER),n.OLD_HELPER);self.assertEqual(n.sha(n.ENV),n.ENV_BASE)
  n.unchanged_capture(n.ROOT/'before-code-rollback/checkpoint/learnloop.sqlite',n.ROOT/'after-code-rollback/checkpoint/learnloop.sqlite');n.backup_context()
  self.assertEqual(x.f.services['learnloop.service'],'inactive');self.assertEqual(x.f.enabled,'disabled');self.assertEqual(x.f.services['asl-hq-encrypted-backup.timer'],'active')
  self.assertTrue(json.loads((n.ROOT/'rollback-state.json').read_text())['requiresOffHostAcceptance'])
  with self.assertRaises(ValueError):n.rollback_private()
 def test_partial_reverse_drift_keeps_timer_off_without_overwriting_other_bytes(self):
  x=self.fixture();n=x.n;x.apply();atomic=n.base['atomic_copy']
  def changed(source,target,expected,mode):
   atomic(source,target,expected,mode)
   if target==n.UNIT:n.ADAPTER.write_bytes(b'FICTIONAL concurrent adapter edit')
  n.base['atomic_copy']=changed
  with self.assertRaises(ValueError):n.rollback_private()
  self.assertEqual(n.ADAPTER.read_bytes(),b'FICTIONAL concurrent adapter edit');self.assertEqual(x.f.services['learnloop.service'],'inactive');self.assertEqual(x.f.enabled,'disabled');self.assertEqual(x.f.services['asl-hq-encrypted-backup.timer'],'inactive')
 def test_verified_failed_publication_can_enter_private_code_containment(self):
  x=self.fixture();n=x.n;x.apply();r=json.loads((n.ROOT/'deployment-result.json').read_text())
  n.time=type('NoWait',(),{'sleep':staticmethod(lambda _:None)})
  def failed_health():raise RuntimeError('FICTIONAL failed startup')
  n.base['health']=failed_health
  with self.assertRaises(RuntimeError):n.publish(r['snapshot'],r['checkpointSha256'])
  self.assertEqual(json.loads((n.ROOT/'upgrade-state.json').read_text())['phase'],'publication-failed-contained')
  with contextlib.redirect_stdout(io.StringIO()):n.rollback_private()
  self.assertEqual(x.f.services['learnloop.service'],'inactive');self.assertEqual(x.f.enabled,'disabled');self.assertEqual(n.CURRENT.resolve(),n.RELEASE.parent/n.OLD)
if __name__=='__main__':unittest.main()
