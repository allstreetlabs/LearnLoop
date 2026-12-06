"""Real committed-WAL, actual data-owner backup custody and guarded resume.
Systemd/cloud metadata are simulated. No root SQLite connection to LIVE is allowed.
"""
import contextlib,hashlib,importlib.util,io,json,os,pathlib,pwd,select,shutil,sqlite3,stat,subprocess,types,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
def load(name,path):
 spec=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
prior=load('prior_worker_cases',REPO/'test/public-signup-worker-repair.test.py');PACKAGE=prior.PACKAGE;NODE=prior.NODE
class WalFixture:
 def __init__(self,reference=True):
  self.x=prior.FailedPreview();self.f=self.x.f;old=self.x.n;n=self.n=load('wal_worker_repair',REPO/'deploy/asl-hq/continue-public-signup-worker-v3.py')
  for key in ['ROOT','STAGE','RELEASE','CURRENT','DATA','NODE','UNIT','ADAPTER','HELPER','DROPIN','CADDY','ENV','BOOT_LINK','WORKER','UNCHANGED','ENV_BASE','OLD_UNIT','OLD_ADAPTER','OLD_HELPER','NEW_UNIT','NEW_ADAPTER','NEW_HELPER']:
   setattr(n,key,getattr(old,key))
  n.REPAIR_ENTRY=n.ROOT/'continue-worker-repair-v3.py';n.PREVIOUS_REPAIR_ENTRY=n.ROOT/'continue-worker-repair-v2.py';n.pwd=old.pwd;n.protected=old.protected;n.base=old.base;n.run=old.run;n.load=old.load;n.state=old.state;n.prop=lambda unit,key:'0' if key=='MainPID' else old.prop(unit,key);n.PINNED_OPERATOR_BYTES=(REPO/'deploy/asl-hq/continue-public-signup-worker-v3.py').read_bytes()
  self.captureCount=0;self.tamperCapture=False;admitted=n.backup_context
  def real_owner_context():
   ext=admitted();namespace=n.load(n.ADAPTER,'actual_owner_capture')
   namespace.update(DATA=n.DATA,NODE=n.NODE,ENV=n.ENV,UNIT=n.UNIT,BACKUP_DROPIN=n.DROPIN,CURRENT=n.CURRENT,RELEASES=n.RELEASE.parent)
   namespace['release_context']=ext['release_context'];namespace['learner_account']=lambda:pwd.getpwuid(65534)
   def source_identity():
    p=n.DATA;s=p.lstat();parent=p.parent.stat()
    if p.resolve()!=p or not stat.S_ISREG(s.st_mode) or s.st_uid!=65534 or s.st_gid!=65534 or s.st_nlink!=1 or stat.S_IMODE(s.st_mode)!=0o600 or parent.st_uid!=65534 or stat.S_IMODE(parent.st_mode)!=0o700:raise ValueError('Synthetic data-owner identity drift')
    return s.st_dev,s.st_ino
   def trusted(path,mode=None):
    p=n.protected(path)
    if p.is_symlink() or not p.is_file() or mode is not None and stat.S_IMODE(p.stat().st_mode)!=mode:raise ValueError('Synthetic protected configuration drift')
    return p
   namespace['source_identity']=source_identity;namespace['trusted_file']=trusted
   capture=namespace['capture']
   def owner_capture(root):
    self.captureCount+=1;capture(root)
    for suffix in ['-wal','-shm']:
     p=pathlib.Path(str(n.DATA)+suffix)
     if p.exists():assert (p.stat().st_uid,p.stat().st_gid)==(65534,65534)
    if self.tamperCapture and root.name.startswith('before-worker-'):
     with (root/'checkpoint/learnloop.sqlite').open('ab') as f:f.write(b'fictional-capture-tamper')
   ext['capture']=owner_capture;return ext
  n.backup_context=real_owner_context
  def cloud(snapshot,manifest):
   root=n.ROOT/'synthetic-cloud-owner-capture';real_owner_context()['capture'](root)
   target=n.ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint';target.mkdir(parents=True)
   for name in ['learnloop.sqlite','manifest.json']:shutil.copyfile(root/'checkpoint'/name,target/name)
   (n.ROOT/'recovery-export.enc').write_bytes(b'SYNTHETIC encrypted export fixture')
   return {'snapshot':snapshot,'checkpointSha256':n.sha(target/'learnloop.sqlite'),'encryptedExportSha256':n.sha(n.ROOT/'recovery-export.enc'),'combinedVerification':'passed'}
  n.base['recover_from_cloud']=cloud
  self.wal_write('committed WAL learner')
  self.initial=n.live_files_state();assert self.initial['-wal']['bytes']>32
  if reference:
   root=n.ROOT/'fixture-final-wal-reference';real_owner_context()['capture'](root)
   target=n.ROOT/'before-upgrade/checkpoint'
   for name in ['learnloop.sqlite','manifest.json']:shutil.copyfile(root/'checkpoint'/name,target/name);(target/name).chmod(0o600)
  self.reference=n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite'
 def wal_write(self,name):
  script="import os,sqlite3,sys;db=sqlite3.connect(sys.argv[1]);db.execute('PRAGMA journal_mode=WAL');db.execute('PRAGMA wal_autocheckpoint=0');db.execute('UPDATE users SET display_name=? WHERE id=?',(sys.argv[2],'local-owner'));db.commit();os._exit(0)"
  r=subprocess.run(['/usr/bin/python3','-I','-B','-c',script,str(self.n.DATA),name],user=65534,group=65534,extra_groups=[],capture_output=True,timeout=20)
  assert r.returncode==0,r.stderr
 def close(self):self.x.close()
 @contextlib.contextmanager
 def no_root_live_sqlite(self):
  original=sqlite3.connect;target=str(self.n.DATA.resolve())
  def guarded(path,*args,**kwargs):
   raw=os.fspath(path);raw=raw[5:].split('?',1)[0] if raw.startswith('file:') else raw
   if os.geteuid()==0 and str(pathlib.Path(raw).resolve())==target:raise AssertionError('ROOT attempted a live SQLite open')
   return original(path,*args,**kwargs)
  run=subprocess.run
  def no_root_node_live(argv,*args,**kwargs):
   values=list(map(str,argv))
   if values and values[0]==str(NODE) and kwargs.get('user') in (None,0) and (str(self.n.DATA) in values or str(self.n.DATA.parent) in values):raise AssertionError('ROOT Node attempted live database/data-directory access')
   return run(argv,*args,**kwargs)
  with patch.object(sqlite3,'connect',guarded),patch.object(subprocess,'run',no_root_node_live):yield
 def resume(self):
  with self.no_root_live_sqlite(),patch.object(self.n.socket,'gethostname',lambda:'asl-hq'),contextlib.redirect_stdout(io.StringIO()):
   self.n.claim();umask=os.umask(0o077)
   try:return self.n.resume_worker()
   finally:os.umask(umask)
 def main_entry(self):
  n=self.n;base_load=n.load;fixture_base=n.base;actual_resume=n.resume_worker;output=io.StringIO()
  def loader(path,name):return fixture_base if path==n.ROOT/'base-operator.py' else base_load(path,name)
  def observed_resume():
   current=os.umask(0o077);os.umask(current);self.mainUmask=current
   if current!=0o077:raise AssertionError('Actual main did not set restrictive umask')
   return actual_resume()
  n.load=loader;n.resume_worker=observed_resume
  import sys
  with self.no_root_live_sqlite(),patch.object(n.socket,'gethostname',lambda:'asl-hq'),patch.object(sys,'argv',['same-byte-worker-v3','resume-worker-wal']),contextlib.redirect_stdout(output):
   prior=os.umask(0o022)
   try:n.main()
   finally:os.umask(prior)
  return output.getvalue()
class WalCases(unittest.TestCase):
 def setUp(self):self.assertEqual(os.geteuid(),0,'Run local WAL custody tests as Linux root')
 def fixture(self,reference=True):f=WalFixture(reference);self.addCleanup(f.close);return f
 def test_committed_wal_capture_includes_frames_and_preserves_live_bytes_and_owners(self):
  f=self.fixture();n=f.n
  with f.no_root_live_sqlite():
   n.no_live_handles();before=n.live_files_state();proof=n.consistent_owner_capture('standalone-owner-capture',f.reference,before);after=n.live_files_state()
  self.assertEqual(before,after);self.assertEqual(proof['dataOwnerUid'],65534);self.assertTrue(proof['noLiveHandles']);self.assertEqual(proof['fingerprint'],n.data_fingerprint(f.reference));self.assertEqual(before['-wal']['uid'],65534);self.assertEqual(stat.S_IMODE(n.ROOT.stat().st_mode),0o700)
  # The closed reference contains a committed WAL-only value absent from main DB.
  with contextlib.closing(sqlite3.connect(f.reference)) as db:self.assertEqual(db.execute("SELECT display_name FROM users WHERE id='local-owner'").fetchone()[0],'committed WAL learner')
  self.assertFalse(any(p.name.endswith('.dpapi') for p in n.ROOT.iterdir()))
 def test_actual_main_entry_sets077_and_wal_resume_stays_off_with_all_rows(self):
  f=self.fixture();n=f.n;events=f.main_entry();self.assertEqual(f.mainUmask,0o077);self.assertIn('upgrade-private-ready',events);self.assertNotIn('worker-repair-failed',events);result=json.loads((n.ROOT/'deployment-result.json').read_text());closed=n.ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite';n.preserved(f.reference,closed)
  self.assertTrue(result['walAwareCapture']['allLogicalRowsUnchanged']);self.assertTrue(result['walAwareCapture']['sidecarOwnershipPreserved']);self.assertEqual(result['workerLaunch']['uid'],65534);self.assertEqual(result['workerLaunch']['capEff'],'0000000000000000');self.assertFalse(result['appStarted']);self.assertEqual(f.f.enabled,'disabled');self.assertEqual(n.state('learnloop.service'),'inactive');self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active');self.assertGreaterEqual(f.captureCount,5);self.assertEqual(n.sha(n.ROOT/'continue-upgrade.py'),n.ORIGINAL_OPERATOR_SHA)
  for suffix in ['','-wal','-shm']:
   p=pathlib.Path(str(n.DATA)+suffix)
   if p.exists():self.assertEqual((p.stat().st_uid,p.stat().st_gid),(65534,65534))
  self.assertFalse(any(call[:3]==['systemctl','start','learnloop.service'] for call in f.f.calls));self.assertRaises(ValueError,f.resume)
 def test_changed_committed_wal_row_refuses_before_permission_or_migration(self):
  f=self.fixture(reference=False);n=f.n;before=n.live_files_state();self.assertRaisesRegex(ValueError,'Captured data differs',f.resume);self.assertEqual(n.live_files_state(),before);self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700);self.assertFalse(json.loads((n.ROOT/'upgrade-state.json').read_text()).get('migrationStarted'));self.assertEqual(n.sha(n.HELPER),n.OLD_HELPER);self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
 def test_committed_wal_schema_only_change_refuses_before_permission(self):
  for index in ['fictional_added_index','sqliteXprivacy']:
   with self.subTest(index=index):
    f=self.fixture();n=f.n;script="import os,sqlite3,sys;db=sqlite3.connect(sys.argv[1]);db.execute('PRAGMA wal_autocheckpoint=0');db.execute('CREATE INDEX '+sys.argv[2]+' ON users(display_name)');db.commit();os._exit(0)"
    result=subprocess.run(['/usr/bin/python3','-I','-B','-c',script,str(n.DATA),index],user=65534,group=65534,extra_groups=[],capture_output=True,timeout=20);self.assertEqual(result.returncode,0)
    before=n.live_files_state();self.assertRaisesRegex(ValueError,'Captured schema differs',f.resume);self.assertEqual(n.live_files_state(),before);self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700);self.assertFalse(json.loads((n.ROOT/'upgrade-state.json').read_text()).get('migrationStarted'))
 def test_literal_reserved_prefix_keeps_sqliteX_user_schema_and_rows(self):
  f=self.fixture();n=f.n;closed=n.ROOT/'closed-user-schema.sqlite';shutil.copyfile(f.reference,closed)
  with contextlib.closing(sqlite3.connect(closed)) as db:
   db.execute('CREATE TABLE sqliteXfacts(id TEXT PRIMARY KEY,payload TEXT NOT NULL)');db.execute("INSERT INTO sqliteXfacts VALUES('one','fictional fact')");db.execute('CREATE INDEX sqliteXprivacy ON sqliteXfacts(payload)');db.commit()
  names={row[1] for row in n.captured_schema(closed)};self.assertIn('sqliteXfacts',names);self.assertIn('sqliteXprivacy',names);self.assertFalse(any(name.startswith('sqlite_') for name in names));self.assertEqual(list(n.rows(closed)['sqliteXfacts'].values()),[{'id':'one','payload':'fictional fact'}])
 def test_changed_wal_after_first_capture_refuses_before_permission(self):
  f=self.fixture();n=f.n;backup=n.combined_backup
  def changed():
   result=backup();f.wal_write('changed after matching first capture');return result
  n.combined_backup=changed;self.assertRaisesRegex(ValueError,'changed after metadata',f.resume);self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700);self.assertFalse(json.loads((n.ROOT/'upgrade-state.json').read_text()).get('migrationStarted'));self.assertEqual(n.state('learnloop.service'),'inactive')
 def test_changed_wal_after_final_capture_refuses_preview_before_migration(self):
  f=self.fixture();n=f.n;actual=n.migration
  def changed(mode,fingerprint=None):
   if mode=='preview':f.wal_write('concurrent WAL commit after final capture')
   return actual(mode,fingerprint)
  n.migration=changed;self.assertRaisesRegex(ValueError,'preview changed',f.resume);self.assertFalse(json.loads((n.ROOT/'upgrade-state.json').read_text()).get('migrationStarted'));self.assertEqual(n.sha(n.HELPER),n.OLD_HELPER);self.assertEqual(n.state('learnloop.service'),'inactive')
 def test_active_reader_refuses_before_claim(self):
  f=self.fixture();n=f.n;script="import sqlite3,sys;db=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True);db.execute('SELECT count(*) FROM users').fetchone();print('ready',flush=True);sys.stdin.readline();db.close()"
  reader=subprocess.Popen(['/usr/bin/python3','-I','-B','-c',script,str(n.DATA)],user=65534,group=65534,extra_groups=[],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
  try:
   self.assertTrue(select.select([reader.stdout],[],[],10)[0]);self.assertEqual(reader.stdout.readline().strip(),'ready');self.assertRaisesRegex(ValueError,'handles',f.resume);self.assertFalse(n.REPAIR_ENTRY.exists());self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700)
  finally:reader.communicate('\n',timeout=10)
 def test_bad_sidecar_owner_or_capture_hash_refuses(self):
  f=self.fixture();n=f.n;wal=pathlib.Path(str(n.DATA)+'-wal');os.chown(wal,0,0);self.assertRaisesRegex(ValueError,'metadata',f.resume);self.assertFalse(n.REPAIR_ENTRY.exists());os.chown(wal,65534,65534);f.tamperCapture=True;self.assertRaisesRegex(ValueError,'provenance',f.resume);self.assertEqual(stat.S_IMODE(n.WORKER.parent.stat().st_mode),0o700)
 def test_actual_committed_migration_lost_receipt_keeps_data_and_compatible_off_context(self):
  f=self.fixture();n=f.n;actual=n.migration
  def lost(mode,fingerprint=None):
   result=actual(mode,fingerprint)
   if mode=='apply':raise RuntimeError('fictional lost receipt after actual commit')
   return result
  n.migration=lost;self.assertRaisesRegex(RuntimeError,'lost receipt',f.resume);self.assertEqual(n.CURRENT.resolve(),n.RELEASE);self.assertEqual(n.sha(n.HELPER),n.NEW_HELPER);self.assertEqual(n.state('learnloop.service'),'inactive');self.assertEqual(f.f.enabled,'disabled')
  root=n.ROOT/'after-lost-receipt-owner-proof'
  with f.no_root_live_sqlite():n.backup_context()['capture'](root)
  n.preserved(f.reference,root/'checkpoint/learnloop.sqlite');self.assertFalse((n.ROOT/'deployment-result.json').exists())
if __name__=='__main__':unittest.main()