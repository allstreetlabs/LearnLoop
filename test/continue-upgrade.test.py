"""Linux/D fixture rehearsal. Systemd/cloud/UID boundaries are mocked; real catalog CLI/SQLite/file switches run."""
import contextlib,hashlib,importlib.util,io,json,os,pathlib,pwd,shutil,sqlite3,subprocess,tempfile,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
PACKAGE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/pilot-b1-20261203-df4759762c80')
FIXTURE=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/upgrade-continuation-20261203/before.sqlite')
NODE=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/runtime-v24.22.3/node-v24.22.3-linux-x64/bin/node')
def module():
 spec=importlib.util.spec_from_file_location('reviewed_upgrade',REPO/'deploy/asl-hq/continue-upgrade.py');n=importlib.util.module_from_spec(spec);spec.loader.exec_module(n);return n

def copy_db(source,target):
 target.parent.mkdir(parents=True,exist_ok=True)
 a=sqlite3.connect(source);b=sqlite3.connect(target);a.backup(b);b.execute('PRAGMA journal_mode=DELETE');b.close();a.close()

class Rehearsal:
 def __init__(self):
  self.temp=tempfile.TemporaryDirectory(prefix='learnloop-upgrade-rehearsal-');self.home=pathlib.Path(self.temp.name);self.n=module();n=self.n
  n.ROOT=self.home/'operator';n.ROOT.mkdir();n.STAGE=self.home/'sam-stage';n.STAGE.mkdir();n.RELEASE=self.home/'releases'/n.SOURCE;n.RELEASE.parent.mkdir();(n.RELEASE.parent/n.OLD).mkdir()
  n.CURRENT=self.home/'current';n.CURRENT.symlink_to(n.RELEASE.parent/n.OLD,target_is_directory=True)
  for key in ['UNIT','ADAPTER','HELPER','DROPIN','CADDY','ENV']:setattr(n,key,self.home/key.lower())
  n.NODE=NODE;n.DATA=self.home/'data/learnloop.sqlite';copy_db(FIXTURE,n.DATA)
  n.UNIT.write_bytes((PACKAGE/'upgrade-materials/learnloop.service.before').read_bytes());n.ADAPTER.write_bytes((REPO/'deploy/asl-hq/backup/learnloop-backup.py').read_bytes());n.OLD_ADAPTER=n.sha(n.ADAPTER)
  for p in [n.HELPER,n.DROPIN,n.CADDY,n.ENV]:p.write_bytes(b'SYNTHETIC local fixture configuration')
  n.ENV.chmod(0o640)
  n.UNCHANGED={p:n.sha(p) for p in [n.HELPER,n.DROPIN,n.CADDY,NODE]}
  shutil.copytree(PACKAGE/'app',n.ROOT/'candidate-app')
  for name in ['learnloop.service','learnloop-backup.py']:shutil.copyfile(PACKAGE/'upgrade-materials'/name,n.ROOT/name)
  for name in ['base-operator.py','encrypt-recovery.mjs','recovery-public.pem']:shutil.copyfile(PACKAGE/'upgrade-materials'/name,n.ROOT/name)
  original={'__name__':'fixture_original','__file__':str(REPO/'deploy/asl-hq/install-pilot.py')};exec(compile((REPO/'deploy/asl-hq/install-pilot.py').read_bytes(),original['__file__'],'exec'),original);original['ROOT']=n.ROOT;n.base=original
  self.services={'learnloop.service':'active','asl-hq-encrypted-backup.service':'inactive','asl-hq-encrypted-backup.timer':'active'};self.backup=0;self.calls=[];self.healthChecks=0;self.failBeforeApply=False;self.concurrentAdapter=False
  def protected(path):
   path=pathlib.Path(path)
   if path!=NODE and not path.resolve().is_relative_to(self.home):raise AssertionError('Fixture tried to escape isolated paths')
   return path
  self.real_load=n.load;n.protected=protected
  def context():
   new=n.CURRENT.resolve()==n.RELEASE
   if n.sha(n.UNIT)!=(n.NEW_UNIT if new else n.OLD_UNIT) or n.sha(n.ADAPTER)!=(n.NEW_ADAPTER if new else n.OLD_ADAPTER):raise ValueError('Fixture rejects mixed release/backup context')
   return n.CURRENT.resolve()
  def capture(root):
   context();copy_db(n.DATA,root/'checkpoint/learnloop.sqlite')
  def load(path,name):
   if path==n.ADAPTER:return {'release_context':context,'capture':capture}
   return self.real_load(path,name)
  n.load=load;n.run=self.run;n.state=lambda unit:self.services[unit];n.prop=self.prop
  n.pwd=type('FixturePwd',(),{'getpwnam':staticmethod(lambda name:pwd.getpwuid(os.getuid()))})
  original['run']=self.run;original['share_file']=self.share;original['recover_from_cloud']=self.retrieve;original['health']=self.health;original['verify_private_unit']=lambda:context()
 def close(self):self.temp.cleanup()
 def prop(self,unit,key):
  if key=='InvocationID':return '%032x'%self.backup
  if key=='Result':return 'success'
  if key=='ExecMainStatus':return '0'
  raise AssertionError('Unexpected mocked property')
 def run(self,argv,**kwargs):
  n=self.n;argv=list(map(str,argv));self.calls.append(argv)
  if argv[0]==str(NODE):
   if '--apply' in argv and self.failBeforeApply:raise RuntimeError('SYNTHETIC failure before import')
   r=subprocess.run(argv,env=kwargs.get('env'),capture_output=True,timeout=45)
   if r.returncode:raise RuntimeError('Actual synthetic CLI failed: '+r.stderr.decode())
   if '--apply' in argv and self.concurrentAdapter:n.ADAPTER.write_bytes(b'UNRECOGNIZED concurrent writer')
   return r.stdout
  if argv[0]=='journalctl':return (json.dumps({'status':'backup_complete','snapshot':'%064x'%self.backup})+'\n').encode()
  if argv[0]=='systemctl':
   if argv[1]=='daemon-reload':return b''
   action,unit=argv[1:3]
   if unit=='asl-hq-encrypted-backup.service':self.backup+=1;return b''
   self.services[unit]='inactive' if action=='stop' else 'active';return b''
  raise AssertionError('Unexpected external command: '+repr(argv))
 def retrieve(self,snapshot,manifest):
  n=self.n;dest=n.ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite';copy_db(n.DATA,dest);digest=n.sha(dest)
  (dest.parent/'manifest.json').write_text(json.dumps({'files':[{'name':'learnloop.sqlite','sha256':digest}]}));(n.ROOT/'recovery-export.enc').write_bytes(b'SYNTHETIC mocked cloud envelope')
  return {'snapshot':snapshot,'checkpointSha256':digest,'encryptedExportSha256':n.sha(n.ROOT/'recovery-export.enc'),'combinedVerification':'passed'}
 def share(self,manifest,name):shutil.copyfile(self.n.ROOT/name,self.n.STAGE/name)
 def health(self):self.healthChecks+=1
 def apply(self):
  with contextlib.redirect_stdout(io.StringIO()):self.n.apply_upgrade()

class UpgradeChecks(unittest.TestCase):
 def fixture(self):
  f=Rehearsal();self.addCleanup(f.close);return f
 def test_full_stopped_app_import_switch_retrieval_and_publication_attestation(self):
  f=self.fixture();n=f.n;f.apply();result=json.loads((n.ROOT/'deployment-result.json').read_text())
  self.assertEqual(result['counts']['items'],154);self.assertEqual(result['counts']['users'],2);self.assertEqual(result['preservation']['newItems'],104)
  self.assertFalse(result['appStarted']);self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertEqual(f.backup,2)
  self.assertEqual(n.CURRENT.resolve(),n.RELEASE);self.assertEqual(n.sha(n.UNIT),n.NEW_UNIT);self.assertEqual(n.sha(n.ADAPTER),n.NEW_ADAPTER)
  self.assertEqual(n.rows(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite')['hosted_sessions'],n.rows(n.DATA)['hosted_sessions']);self.assertEqual(n.rows(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite')['accepted_actions'],n.rows(n.DATA)['accepted_actions'])
  with self.assertRaisesRegex(ValueError,'attestation differs'):n.publish('0'*64,result['checkpointSha256'])
  self.assertEqual(f.services['learnloop.service'],'inactive')
  with contextlib.redirect_stdout(io.StringIO()):n.publish(result['snapshot'],result['checkpointSha256'])
  self.assertEqual(f.services['learnloop.service'],'active');self.assertGreater(f.healthChecks,0)
  self.assertTrue(all('caddy' not in ' '.join(call) for call in f.calls));self.assertEqual(json.loads((n.ROOT/'publication-result.json').read_text())['status'],'published-awaiting-live-acceptance')
 def test_import_failure_preserves_old_state_and_restores_timer_without_publication(self):
  f=self.fixture();n=f.n;prior=n.rows(n.DATA);f.failBeforeApply=True
  with self.assertRaisesRegex(RuntimeError,'failure before import'):f.apply()
  self.assertEqual(n.rows(n.DATA),prior);self.assertEqual(n.CURRENT.resolve(),n.RELEASE.parent/n.OLD);self.assertEqual(n.sha(n.UNIT),n.OLD_UNIT);self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertEqual(f.services['learnloop.service'],'inactive')
 def test_concurrent_adapter_is_not_overwritten_and_data_is_retained(self):
  f=self.fixture();n=f.n;f.concurrentAdapter=True
  with self.assertRaises(ValueError):f.apply()
  self.assertEqual(n.ADAPTER.read_bytes(),b'UNRECOGNIZED concurrent writer');self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(len(n.rows(n.DATA)['items']),154);self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'inactive')
 def test_loss_or_change_of_existing_progress_is_rejected(self):
  f=self.fixture();n=f.n;f.apply();before=n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite';after=n.ROOT/'after-import-before-switch/checkpoint/learnloop.sqlite'
  db=sqlite3.connect(after);owner,item,raw=db.execute('SELECT owner_id,item_id,json FROM progress LIMIT 1').fetchone();value=json.loads(raw);value['stage']='recall';db.execute('UPDATE progress SET json=? WHERE owner_id=? AND item_id=?',(json.dumps(value),owner,item));db.commit();db.close()
  with self.assertRaisesRegex(ValueError,'evidence changed'):n.preserved(before,after)
 def test_blind_replay_refuses_without_switch_or_additional_import(self):
  f=self.fixture();n=f.n;f.apply();prior=n.rows(n.DATA);calls=len(f.calls)
  with self.assertRaises(ValueError):f.apply()
  self.assertEqual(n.rows(n.DATA),prior);self.assertEqual(len(f.calls),calls)
 def test_active_backup_blocks_all_release_pin_writes(self):
  f=self.fixture();n=f.n;f.apply();prior=[n.UNIT.read_bytes(),n.ADAPTER.read_bytes(),n.CURRENT.resolve()];f.services['asl-hq-encrypted-backup.service']='active'
  with self.assertRaisesRegex(ValueError,'Backup is active'):n.switch_files()
  self.assertEqual([n.UNIT.read_bytes(),n.ADAPTER.read_bytes(),n.CURRENT.resolve()],prior)
 def test_backup_requires_new_invocation_and_unique_snapshot(self):
  f=self.fixture();n=f.n;n.prop=lambda unit,key:'1'*32 if key=='InvocationID' else 'success' if key=='Result' else '0'
  with self.assertRaisesRegex(ValueError,'invocation'):n.combined_backup()
 def test_runtime_configuration_or_shared_hash_drift_blocks_start(self):
  f=self.fixture();n=f.n;f.apply();result=json.loads((n.ROOT/'deployment-result.json').read_text());n.ENV.write_bytes(b'CHANGED SYNTHETIC private configuration')
  with self.assertRaisesRegex(ValueError,'readiness'):n.publish(result['snapshot'],result['checkpointSha256'])
  self.assertEqual(f.services['learnloop.service'],'inactive')
 def test_publish_startup_failure_keeps_latest_data_and_stops_only_learnloop(self):
  f=self.fixture();n=f.n;f.apply();prior=n.rows(n.DATA);result=json.loads((n.ROOT/'deployment-result.json').read_text());n.time=type('FastClock',(),{'sleep':staticmethod(lambda seconds:None)})
  def fail():raise RuntimeError('SYNTHETIC startup rejection')
  n.base['health']=fail
  with self.assertRaisesRegex(RuntimeError,'startup rejection'):
   with contextlib.redirect_stdout(io.StringIO()):n.publish(result['snapshot'],result['checkpointSha256'])
  self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertEqual(n.rows(n.DATA),prior)
if __name__=='__main__':unittest.main()
