"""Local rehearsal: real packaged migration/helper admission; host/cloud metadata mocked."""
import contextlib,hashlib,importlib.util,io,json,os,pathlib,shutil,sqlite3,subprocess,unittest
REPO=pathlib.Path(__file__).resolve().parents[1]
PACKAGE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f')
OLD_PACKAGE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/structure-20261203-2e639b5')
def load_file(name,path):
 spec=importlib.util.spec_from_file_location(name,path);result=importlib.util.module_from_spec(spec);spec.loader.exec_module(result);return result
def module():return load_file('public_signup_operator',REPO/'deploy/asl-hq/continue-public-signup.py')
legacy=load_file('rehearsal_scaffolding',REPO/'test/continue-structure.test.py')
def old_fixture():
 for p in sorted(pathlib.Path('/mnt/d/Codex/LearnLoop/tests/public-signup-release').glob('migration-*/learnloop.sqlite')):
  with contextlib.closing(sqlite3.connect(p.as_uri()+'?mode=ro&immutable=1',uri=True)) as db:
   columns=[r[1] for r in db.execute('PRAGMA table_info(auth_identities)')]
   if len(columns)==5 and db.execute('SELECT count(*) FROM items').fetchone()==(224,) and {r[0] for r in db.execute('SELECT subject FROM auth_identities')}=={'pilot-one','pilot-two'}:return p
 raise ValueError('Run the synthetic packaged migration tests first; no learner path is used.')
legacy.PACKAGE=PACKAGE;legacy.OLD_PACKAGE=OLD_PACKAGE;legacy.FIXTURE=old_fixture();legacy.module=module
def fixture():
 f=legacy.Rehearsal();n=f.n;n.WORKER=f.home/'operators'/n.ROOT.name/'public-signup-migration.mjs'
 shutil.copyfile(PACKAGE/'upgrade-materials/public-signup-migration.mjs',n.ROOT/'public-signup-migration.mjs')
 env={'NODE_ENV':'production','LEARNLOOP_AUTH_MODE':'google','LEARNLOOP_PUBLIC_ORIGIN':'https://learn.allstreetlabs.com','LEARNLOOP_PORT':'8830','LEARNLOOP_DATA_DIR':str(n.DATA.parent),'GOOGLE_REDIRECT_URI':'https://learn.allstreetlabs.com/auth/google/callback','GOOGLE_CLIENT_ID':'fixture.apps.googleusercontent.com','GOOGLE_CLIENT_SECRET':'FICTIONAL_NOT_A_CREDENTIAL','LEARNLOOP_GOOGLE_ACCOUNTS':json.dumps([{'sub':'pilot-one','ownerId':'local-owner'},{'sub':'pilot-two','ownerId':'fixture-two'}])}
 n.ENV.write_text(''.join(k+'='+json.dumps(v)+'\n' for k,v in env.items()));n.ENV_BASE=n.sha(n.ENV)
 real_load=f.real_load
 def context(extension=None):
  new=n.CURRENT.resolve()==n.RELEASE
  if n.sha(n.UNIT)!=(n.NEW_UNIT if new else n.OLD_UNIT) or n.sha(n.ADAPTER)!=(n.NEW_ADAPTER if new else n.OLD_ADAPTER):raise ValueError('Mixed unit/adapter/release')
  if extension is not None:
   release=n.CURRENT.resolve();entries=(release/'SHA256SUMS').read_text().splitlines()
   if release.name!=extension['SOURCE_COMMIT'] or n.sha(release/'SHA256SUMS')!=extension['SUMS_SHA256'] or len(entries)!=(177 if new else 147):raise ValueError('Actual admitted package differs')
   for line in entries:
    digest,name=line.split('  ',1)
    if n.sha(release/name)!=digest:raise ValueError('Actual immutable bytes differ')
  return n.CURRENT.resolve()
 def capture(root):context();legacy.copy_db(n.DATA,root/'checkpoint/learnloop.sqlite')
 def load(path,name):
  if path==n.HELPER:
   helper=f.raw_helper();admit=helper['learnloop_extension']
   def admitted():
    f.admissions+=1;extension=admit();extension['release_context']=lambda:context(extension);extension['capture']=capture;return extension
   helper['learnloop_extension']=admitted;return helper
  return real_load(path,name)
 def signup_mode(expected):
  if (n.configured_environment().get('LEARNLOOP_PUBLIC_SIGNUP')=='true')!=expected:raise ValueError('Effective synthetic signup mode differs')
 n.load=load;n.base['verify_private_unit']=lambda:context();n.verify_signup_mode=signup_mode
 return f
class PublicSignupChecks(unittest.TestCase):
 def fixture(self):f=fixture();self.addCleanup(f.close);return f
 def apply(self,f):
  with contextlib.redirect_stdout(io.StringIO()):f.n.apply_upgrade()
 def publish(self,f):
  n=f.n;result=json.loads((n.ROOT/'deployment-result.json').read_text())
  with contextlib.redirect_stdout(io.StringIO()):n.publish(result['snapshot'],result['checkpointSha256'])
 def test_private_migration_publication_and_public_disable_preserve_all_learning(self):
  f=self.fixture();n=f.n;before=n.rows(n.DATA);self.apply(f);result=json.loads((n.ROOT/'deployment-result.json').read_text())
  self.assertEqual(result['counts']['items'],224);self.assertEqual(result['preservation']['newItems'],0);self.assertEqual(result['preservation']['publicCatalogRows'],1);self.assertFalse(result['appStarted']);self.assertTrue(result['publicSignup']);self.assertEqual(f.enabled,'disabled');self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertGreater(f.admissions,3)
  self.assertEqual(n.sha(n.ENV),result['envSha256']);self.assertTrue(n.ENV.read_bytes().startswith((n.ROOT/'environment.before').read_bytes()));n.preserved(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite',n.DATA)
  with self.assertRaisesRegex(ValueError,'attestation'):n.publish('0'*64,result['checkpointSha256'])
  self.publish(f);self.assertEqual(f.services['learnloop.service'],'active');self.assertEqual(f.enabled,'enabled');current=n.rows(n.DATA)
  with contextlib.redirect_stdout(io.StringIO()):n.disable_public()
  self.assertEqual(n.rows(n.DATA),current);self.assertIn(b'LEARNLOOP_PUBLIC_SIGNUP="false"',n.ENV.read_bytes());self.assertEqual(f.services['learnloop.service'],'active');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertEqual(f.enabled,'enabled');self.assertTrue(json.loads((n.ROOT/'public-disabled-result.json').read_text())['allPublicSessionsDenied'])
  with self.assertRaises(ValueError):n.disable_public()
 def test_real_helper_admission_rejects_both_mixed_pairs_and_unknown_bytes(self):
  f=self.fixture();n=f.n;old_adapter=n.ADAPTER.read_bytes();new_adapter=(n.ROOT/'learnloop-backup.py').read_bytes();old_helper=n.HELPER.read_bytes();new_helper=(n.ROOT/'hq-scheduled-backup.py').read_bytes()
  self.assertEqual(new_helper.replace(n.NEW_ADAPTER.encode(),n.OLD_ADAPTER.encode()),old_helper)
  for helper,adapter,allowed in [(old_helper,old_adapter,True),(new_helper,new_adapter,True),(old_helper,new_adapter,False),(new_helper,old_adapter,False),(new_helper,b'unknown',False)]:
   n.HELPER.write_bytes(helper);n.ADAPTER.write_bytes(adapter)
   if allowed:self.assertIn(f.raw_helper()['learnloop_extension']()['SOURCE_COMMIT'],[n.OLD,n.SOURCE])
   else:
    with self.assertRaises(ValueError):f.raw_helper()['learnloop_extension']()
 def test_shared_or_config_drift_refuses_before_any_apply(self):
  for target in ['HELPER','ENV','CADDY']:
   f=self.fixture();n=f.n;getattr(n,target).write_bytes(b'UNRECOGNIZED concurrent owner change');prior=n.rows(n.DATA)
   with self.assertRaises(ValueError):self.apply(f)
   self.assertEqual(n.rows(n.DATA),prior);self.assertEqual(f.services['learnloop.service'],'active');self.assertEqual(f.enabled,'enabled')
 def test_active_backup_prevents_any_upgrade(self):
  f=self.fixture();n=f.n;f.services['asl-hq-encrypted-backup.service']='active'
  with self.assertRaises(ValueError):self.apply(f)
  self.assertFalse((n.ROOT/'upgrade-state.json').exists());self.assertEqual(n.CURRENT.resolve(),n.RELEASE.parent/n.OLD)
 def test_migration_failure_after_launch_keeps_new_compatible_context_stopped_and_disabled(self):
  f=self.fixture();n=f.n;run=n.run;before=n.rows(n.DATA)
  def failed(argv,**kwargs):
   if 'apply' in list(map(str,argv)) and str(n.WORKER) in list(map(str,argv)):raise RuntimeError('Fictional migration launch failure')
   return run(argv,**kwargs)
  n.run=failed
  with self.assertRaisesRegex(RuntimeError,'launch failure'):self.apply(f)
  self.assertEqual(n.rows(n.DATA),before);self.assertEqual(n.CURRENT.resolve(),n.RELEASE);self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.enabled,'disabled');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active')
 def test_unknown_partial_helper_prevents_timer_restore(self):
  f=self.fixture();n=f.n;self.apply(f);f.services['asl-hq-encrypted-backup.timer']='inactive';n.HELPER.write_bytes(b'UNKNOWN owner edit');record=json.loads((n.ROOT/'upgrade-state.json').read_text());record['timerPaused']=True
  with self.assertRaises(ValueError):n.maintain_timer(record)
  self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'inactive')
 def test_failed_public_startup_never_restores_boot_or_rolls_back_data(self):
  f=self.fixture();n=f.n;self.apply(f);before=n.rows(n.DATA);n.time=type('FastClock',(),{'sleep':staticmethod(lambda seconds:None)})
  def fail():raise RuntimeError('Fictional startup failed')
  n.base['health']=fail
  with self.assertRaises(RuntimeError):self.publish(f)
  self.assertEqual(n.rows(n.DATA),before);self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.enabled,'disabled')
 def test_containment_config_drift_is_preserved_and_never_overwritten(self):
  f=self.fixture();n=f.n;self.apply(f);self.publish(f);n.ENV.write_bytes(b'UNRECOGNIZED later config')
  with self.assertRaises(ValueError):n.disable_public()
  self.assertEqual(n.ENV.read_bytes(),b'UNRECOGNIZED later config');self.assertEqual(f.services['learnloop.service'],'active')
 def test_private_environment_parser_preserves_json_and_refuses_duplicates_or_extra_keys(self):
  f=self.fixture();n=f.n;original=n.ENV.read_bytes();parsed=n.configured_environment();self.assertEqual(len(json.loads(parsed['LEARNLOOP_GOOGLE_ACCOUNTS'])),2);self.assertEqual(parsed['GOOGLE_CLIENT_SECRET'],'FICTIONAL_NOT_A_CREDENTIAL')
  for suffix in [b'NODE_OPTIONS="--inspect"\n',b'GOOGLE_CLIENT_SECRET="duplicate"\n',b'WRONG-KEY="x"\n',b'LEARNLOOP_PUBLIC_SIGNUP=true\n']:
   n.ENV.write_bytes(original+suffix)
   with self.assertRaises(ValueError):n.configured_environment()
 def test_committed_migration_with_lost_child_receipt_never_reverts_data_or_resumes_old_code(self):
  f=self.fixture();n=f.n;run=n.run
  def lost_receipt(argv,**kwargs):
   result=run(argv,**kwargs)
   if 'apply' in list(map(str,argv)) and str(n.WORKER) in list(map(str,argv)):raise RuntimeError('Fictional receipt lost after commit')
   return result
  n.run=lost_receipt
  with self.assertRaisesRegex(RuntimeError,'after commit'):self.apply(f)
  self.assertEqual(len(n.rows(n.DATA)['public_course_catalog']),1);self.assertEqual(n.CURRENT.resolve(),n.RELEASE);self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.enabled,'disabled');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active')
 def test_concurrent_helper_after_migration_is_not_overwritten_or_timer_admitted(self):
  f=self.fixture();n=f.n;run=n.run
  def changed_helper(argv,**kwargs):
   result=run(argv,**kwargs)
   if 'apply' in list(map(str,argv)) and str(n.WORKER) in list(map(str,argv)):n.HELPER.write_bytes(b'UNRECOGNIZED concurrent helper')
   return result
  n.run=changed_helper
  with self.assertRaises(ValueError):self.apply(f)
  self.assertEqual(n.HELPER.read_bytes(),b'UNRECOGNIZED concurrent helper');self.assertEqual(len(n.rows(n.DATA)['items']),224);self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'inactive');self.assertEqual(f.enabled,'disabled');self.assertEqual(f.services['learnloop.service'],'inactive')
 def test_post_migration_cloud_failure_keeps_app_disabled_with_valid_new_backup_context(self):
  f=self.fixture();n=f.n;run=n.run
  def failed_cloud(argv,**kwargs):
   if list(map(str,argv))==['systemctl','start','asl-hq-encrypted-backup.service'] and f.backup==1:raise RuntimeError('Fictional second cloud backup failed')
   return run(argv,**kwargs)
  n.run=failed_cloud
  with self.assertRaisesRegex(RuntimeError,'cloud backup failed'):self.apply(f)
  self.assertEqual(n.CURRENT.resolve(),n.RELEASE);n.backup_context();self.assertEqual(f.enabled,'disabled');self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertFalse((n.ROOT/'deployment-result.json').exists());self.assertEqual(len(n.rows(n.DATA)['items']),224)
if __name__=='__main__':unittest.main()
