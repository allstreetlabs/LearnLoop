"""Linux/D fixture rehearsal. Systemd/cloud/UID metadata are mocked; actual pinned helper admission, packaged openStore/SQLite and file switches run."""
import contextlib,hashlib,importlib.util,io,json,os,pathlib,pwd,shutil,sqlite3,subprocess,tempfile,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
PACKAGE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/structure-20261203-2e639b5')
OLD_PACKAGE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/pilot-b1-20261203-df4759762c80')
FIXTURE=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/upgrade-continuation-20261203/before.sqlite')
NODE=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/runtime-v24.22.3/node-v24.22.3-linux-x64/bin/node')
def module():
 spec=importlib.util.spec_from_file_location('reviewed_upgrade',REPO/'deploy/asl-hq/continue-structure.py');n=importlib.util.module_from_spec(spec);spec.loader.exec_module(n);return n

def copy_db(source,target):
 target.parent.mkdir(parents=True,exist_ok=True)
 a=sqlite3.connect(source);b=sqlite3.connect(target);a.backup(b);b.execute('PRAGMA journal_mode=DELETE');b.close();a.close()

class Rehearsal:
 def __init__(self):
  self.temp=tempfile.TemporaryDirectory(prefix='learnloop-upgrade-rehearsal-');self.home=pathlib.Path(self.temp.name);self.n=module();n=self.n
  n.ROOT=self.home/'operator';n.ROOT.mkdir();n.STAGE=self.home/'sam-stage';n.STAGE.mkdir();n.RELEASE=self.home/'releases'/n.SOURCE;n.RELEASE.parent.mkdir();shutil.copytree(OLD_PACKAGE/'app',n.RELEASE.parent/n.OLD)
  n.CURRENT=self.home/'current';n.CURRENT.symlink_to(n.RELEASE.parent/n.OLD,target_is_directory=True)
  for key in ['UNIT','ADAPTER','HELPER','DROPIN','CADDY','ENV']:setattr(n,key,self.home/key.lower())
  n.NODE=NODE;n.DATA=self.home/'data/learnloop.sqlite';copy_db(FIXTURE,n.DATA)
  n.UNIT.write_bytes((PACKAGE/'upgrade-materials/learnloop.service.before').read_bytes());n.ADAPTER.write_bytes((OLD_PACKAGE/'upgrade-materials/learnloop-backup.py').read_bytes());n.OLD_ADAPTER=n.sha(n.ADAPTER)
  for p in [n.DROPIN,n.CADDY,n.ENV]:p.write_bytes(b'SYNTHETIC local fixture configuration')
  n.HELPER.write_bytes((OLD_PACKAGE/'upgrade-materials/hq-scheduled-backup.py').read_bytes());n.HELPER.chmod(0o600);n.ADAPTER.chmod(0o644)
  n.BOOT_LINK=self.home/'wants/learnloop.service';n.BOOT_LINK.parent.mkdir();n.BOOT_LINK.symlink_to(n.UNIT);self.enabled='enabled'
  n.ENV.chmod(0o640)
  n.UNCHANGED={p:n.sha(p) for p in [n.DROPIN,n.CADDY,NODE]}
  shutil.copytree(PACKAGE/'app',n.ROOT/'candidate-app')
  for name in ['learnloop.service','learnloop-backup.py']:shutil.copyfile(PACKAGE/'upgrade-materials'/name,n.ROOT/name)
  for name in ['base-operator.py','encrypt-recovery.mjs','recovery-public.pem','hq-scheduled-backup.py']:shutil.copyfile(PACKAGE/'upgrade-materials'/name,n.ROOT/name)
  original={'__name__':'fixture_original','__file__':str(REPO/'deploy/asl-hq/install-pilot.py')};exec(compile((REPO/'deploy/asl-hq/install-pilot.py').read_bytes(),original['__file__'],'exec'),original);original['ROOT']=n.ROOT;n.base=original
  self.services={'learnloop.service':'active','asl-hq-encrypted-backup.service':'inactive','asl-hq-encrypted-backup.timer':'active'};self.backup=0;self.calls=[];self.healthChecks=0;self.failBeforeApply=False;self.concurrentAdapter=False
  def protected(path):
   path=pathlib.Path(path)
   if path!=NODE and not path.resolve().is_relative_to(self.home):raise AssertionError('Fixture tried to escape isolated paths')
   return path
  self.real_load=n.load;n.protected=protected
  def context(extension=None):
   new=n.CURRENT.resolve()==n.RELEASE
   if n.sha(n.UNIT)!=(n.NEW_UNIT if new else n.OLD_UNIT) or n.sha(n.ADAPTER)!=(n.NEW_ADAPTER if new else n.OLD_ADAPTER):raise ValueError('Fixture rejects mixed release/backup context')
   if extension is not None:
    release=n.CURRENT.resolve();sums=release/'SHA256SUMS'
    if release.name!=extension['SOURCE_COMMIT'] or n.sha(sums)!=extension['SUMS_SHA256']:raise ValueError('Actual admitted adapter does not match release')
    entries=sums.read_text().splitlines()
    if len(entries)!=(147 if new else 138):raise ValueError('Actual admitted release count differs')
    for line in entries:
     digest,name=line.split('  ',1)
     if n.sha(release/name)!=digest:raise ValueError('Actual admitted release bytes differ')
   return n.CURRENT.resolve()
  def capture(root):
   context();copy_db(n.DATA,root/'checkpoint/learnloop.sqlite')
  self.admissions=0
  def shared_helper():
   helper=self.real_load(n.HELPER,'actual_pinned_shared_helper');original_path=helper['Path'];helper['Path']=lambda value:n.ADAPTER if str(value)=='/usr/local/libexec/learnloop-backup.py' else original_path(value)
   # Only UID/ancestor metadata are fixture substitutes. The installed admission function/read_file/hash/compile remain real.
   def file_metadata(path,mode):
    if path!=n.ADAPTER or not path.is_file() or path.is_symlink() or path.stat().st_mode&0o777!=mode:raise ValueError('Invalid fixture adapter metadata')
   helper['protected']=file_metadata
   return helper
  self.raw_helper=shared_helper
  def load(path,name):
   if path==n.HELPER:
    helper=shared_helper();real_admission=helper['learnloop_extension']
    def admitted():
     self.admissions+=1;extension=real_admission() # Exact old/new helper admission executes here, never mocked successful.
     extension['release_context']=lambda:context(extension);extension['capture']=capture
     return extension
    helper['learnloop_extension']=admitted
    return helper
   return self.real_load(path,name)
  n.load=load;n.run=self.run;n.state=lambda unit:self.services[unit];n.prop=self.prop
  n.pwd=type('FixturePwd',(),{'getpwnam':staticmethod(lambda name:pwd.getpwuid(os.getuid()))})
  original['run']=self.run;original['share_file']=self.share;original['recover_from_cloud']=self.retrieve;original['health']=self.health;original['verify_private_unit']=lambda:context()
 def close(self):self.temp.cleanup()
 def prop(self,unit,key):
  if key=='UnitFileState':return self.enabled
  if key=='InvocationID':return '%032x'%self.backup
  if key=='Result':return 'success'
  if key=='ExecMainStatus':return '0'
  raise AssertionError('Unexpected mocked property')
 def run(self,argv,**kwargs):
  n=self.n;argv=list(map(str,argv));self.calls.append(argv)
  if argv[0]==str(NODE):
   if '--input-type=module' in argv and self.failBeforeApply:raise RuntimeError('SYNTHETIC failure before import')
   r=subprocess.run(argv,env=kwargs.get('env'),capture_output=True,timeout=45)
   if r.returncode:raise RuntimeError('Actual synthetic CLI failed: '+r.stderr.decode())
   if '--input-type=module' in argv and self.concurrentAdapter:n.ADAPTER.write_bytes(b'UNRECOGNIZED concurrent writer')
   return r.stdout
  if argv[0]=='journalctl':return (json.dumps({'status':'backup_complete','snapshot':'%064x'%self.backup})+'\n').encode()
  if argv[0]=='systemctl':
   if argv[1]=='daemon-reload':return b''
   action,unit=argv[1:3]
   if action in ('enable','disable'):
    if unit!='learnloop.service':raise AssertionError('Only own boot service may change')
    self.enabled='enabled' if action=='enable' else 'disabled'
    if action=='enable':self.n.BOOT_LINK.symlink_to(self.n.UNIT)
    else:self.n.BOOT_LINK.unlink()
    return b''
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
  self.assertEqual(result['counts']['items'],len(n.rows(FIXTURE)['items']));self.assertEqual(result['counts']['users'],2);self.assertEqual(result['preservation']['newItems'],0);self.assertEqual(result['preservation']['subjectRows'],4)
  before=n.rows(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite');after=n.rows(n.DATA)
  self.assertEqual(set(after),set(before)|{'subject_registry'})
  for name,values in before.items():self.assertEqual(after[name],values)
  self.assertFalse(result['appStarted']);self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertEqual(f.backup,2);self.assertEqual(f.enabled,'disabled');self.assertFalse(n.BOOT_LINK.exists());self.assertGreater(f.admissions,3)
  self.assertEqual(n.CURRENT.resolve(),n.RELEASE);self.assertEqual(n.sha(n.UNIT),n.NEW_UNIT);self.assertEqual(n.sha(n.ADAPTER),n.NEW_ADAPTER)
  self.assertEqual(n.rows(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite')['hosted_sessions'],n.rows(n.DATA)['hosted_sessions']);self.assertEqual(n.rows(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite')['accepted_actions'],n.rows(n.DATA)['accepted_actions'])
  with self.assertRaisesRegex(ValueError,'attestation differs'):n.publish('0'*64,result['checkpointSha256'])
  self.assertEqual(f.services['learnloop.service'],'inactive')
  with contextlib.redirect_stdout(io.StringIO()):n.publish(result['snapshot'],result['checkpointSha256'])
  self.assertEqual(f.services['learnloop.service'],'active');self.assertGreater(f.healthChecks,0);self.assertEqual(f.enabled,'enabled');self.assertEqual(n.BOOT_LINK.resolve(),n.UNIT)
  self.assertTrue(all('caddy' not in ' '.join(call) for call in f.calls));self.assertEqual(json.loads((n.ROOT/'publication-result.json').read_text())['status'],'published-awaiting-live-acceptance')
 def test_import_failure_preserves_old_state_and_restores_timer_without_publication(self):
  f=self.fixture();n=f.n;prior=n.rows(n.DATA);f.failBeforeApply=True
  with self.assertRaisesRegex(RuntimeError,'failure before import'):f.apply()
  self.assertEqual(n.rows(n.DATA),prior);self.assertEqual(n.CURRENT.resolve(),n.RELEASE.parent/n.OLD);self.assertEqual(n.sha(n.UNIT),n.OLD_UNIT);self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertEqual(f.services['learnloop.service'],'inactive')
 def test_concurrent_adapter_is_not_overwritten_and_data_is_retained(self):
  f=self.fixture();n=f.n;f.concurrentAdapter=True
  with self.assertRaises(ValueError):f.apply()
  self.assertEqual(n.ADAPTER.read_bytes(),b'UNRECOGNIZED concurrent writer');self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(len(n.rows(n.DATA)['items']),len(n.rows(FIXTURE)['items']));self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'inactive')
 def test_loss_or_change_of_existing_progress_is_rejected(self):
  f=self.fixture();n=f.n;f.apply();before=n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite';after=n.ROOT/'after-migration-before-switch/checkpoint/learnloop.sqlite'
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
 def test_active_app_or_unpaused_timer_blocks_all_release_pin_writes(self):
  f=self.fixture();n=f.n;f.apply();prior=[n.UNIT.read_bytes(),n.ADAPTER.read_bytes(),n.HELPER.read_bytes(),n.CURRENT.resolve()]
  with self.assertRaisesRegex(ValueError,'stopped app and paused timer'):n.switch_files()
  f.services['asl-hq-encrypted-backup.timer']='inactive';f.services['learnloop.service']='active'
  with self.assertRaisesRegex(ValueError,'stopped app and paused timer'):n.switch_files()
  self.assertEqual([n.UNIT.read_bytes(),n.ADAPTER.read_bytes(),n.HELPER.read_bytes(),n.CURRENT.resolve()],prior)
 def test_shared_baseline_drift_is_refused_before_release_pin_writes(self):
  f=self.fixture();n=f.n;f.apply();f.services['asl-hq-encrypted-backup.timer']='inactive';n.CADDY.write_bytes(b'SYNTHETIC other owner updated Caddy');prior=[n.UNIT.read_bytes(),n.ADAPTER.read_bytes(),n.HELPER.read_bytes(),n.CURRENT.resolve()]
  with self.assertRaises(ValueError):n.switch_files()
  self.assertEqual([n.UNIT.read_bytes(),n.ADAPTER.read_bytes(),n.HELPER.read_bytes(),n.CURRENT.resolve()],prior)
 def test_actual_pinned_helper_admission_accepts_only_old_old_or_new_new(self):
  f=self.fixture();n=f.n
  old=n.ADAPTER.read_bytes();new=(n.ROOT/'learnloop-backup.py').read_bytes();helper_old=n.HELPER.read_bytes();helper_new=(n.ROOT/'hq-scheduled-backup.py').read_bytes()
  self.assertEqual(n.sha(n.HELPER),n.OLD_HELPER)
  self.assertEqual(helper_new.replace(n.NEW_ADAPTER.encode(),n.OLD_ADAPTER.encode()),helper_old)
  for helper,adapter,allowed,source in [(helper_old,old,True,n.OLD),(helper_old,new,False,None),(helper_new,old,False,None),(helper_new,new,True,n.SOURCE)]:
   n.HELPER.write_bytes(helper);n.ADAPTER.write_bytes(adapter)
   actual=f.raw_helper()['learnloop_extension']
   if allowed:self.assertEqual(actual()['SOURCE_COMMIT'],source)
   else:
    with self.assertRaisesRegex(ValueError,'extension changed'):actual()
 def test_real_helper_admission_failure_prevents_timer_restoration(self):
  f=self.fixture();n=f.n;f.apply();n.HELPER.write_bytes((OLD_PACKAGE/'upgrade-materials/hq-scheduled-backup.py').read_bytes());f.services['asl-hq-encrypted-backup.timer']='inactive'
  with self.assertRaisesRegex(ValueError,'extension changed'):f.raw_helper()['learnloop_extension']()
  record=json.loads((n.ROOT/'upgrade-state.json').read_text());record['timerPaused']=True
  with self.assertRaises(ValueError):n.maintain_timer(record)
  self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'inactive')
 def test_unknown_shared_helper_bytes_are_never_overwritten(self):
  f=self.fixture();n=f.n;f.apply();f.services['asl-hq-encrypted-backup.timer']='inactive';n.HELPER.write_bytes(b'UNKNOWN concurrent shared-helper owner edit');prior=n.HELPER.read_bytes()
  with self.assertRaises(ValueError):n.switch_files()
  self.assertEqual(n.HELPER.read_bytes(),prior)
 def test_private_ready_is_boot_disabled_even_across_a_simulated_reboot(self):
  f=self.fixture();n=f.n;f.apply();self.assertEqual(f.enabled,'disabled');self.assertFalse(n.BOOT_LINK.exists())
  f.services['learnloop.service']='active' if f.enabled=='enabled' else 'inactive'
  self.assertEqual(f.services['learnloop.service'],'inactive');result=json.loads((n.ROOT/'deployment-result.json').read_text())
  with self.assertRaises(ValueError):n.publish('0'*64,result['checkpointSha256'])
  self.assertEqual(f.enabled,'disabled')
 def test_original_disabled_boot_state_is_preserved_at_publish(self):
  f=self.fixture();n=f.n;f.enabled='disabled';n.BOOT_LINK.unlink();f.apply();result=json.loads((n.ROOT/'deployment-result.json').read_text())
  with contextlib.redirect_stdout(io.StringIO()):n.publish(result['snapshot'],result['checkpointSha256'])
  self.assertEqual(f.enabled,'disabled');self.assertFalse(n.BOOT_LINK.exists());self.assertEqual(f.services['learnloop.service'],'active')
 def test_boot_restore_failure_stops_and_disables_only_own_service(self):
  f=self.fixture();n=f.n;f.apply();result=json.loads((n.ROOT/'deployment-result.json').read_text());original_run=f.run
  def failed_enable(argv,**kwargs):
   output=original_run(argv,**kwargs)
   if list(map(str,argv))==['systemctl','enable','learnloop.service']:raise RuntimeError('SYNTHETIC failure after enable')
   return output
  n.run=failed_enable
  with self.assertRaisesRegex(RuntimeError,'after enable'):
   with contextlib.redirect_stdout(io.StringIO()):n.publish(result['snapshot'],result['checkpointSha256'])
  self.assertEqual(f.enabled,'disabled');self.assertEqual(f.services['learnloop.service'],'inactive');self.assertFalse(n.BOOT_LINK.exists())
 def test_publish_startup_failure_keeps_latest_data_and_stops_only_learnloop(self):
  f=self.fixture();n=f.n;f.apply();prior=n.rows(n.DATA);result=json.loads((n.ROOT/'deployment-result.json').read_text());n.time=type('FastClock',(),{'sleep':staticmethod(lambda seconds:None)})
  def fail():raise RuntimeError('SYNTHETIC startup rejection')
  n.base['health']=fail
  with self.assertRaisesRegex(RuntimeError,'startup rejection'):
   with contextlib.redirect_stdout(io.StringIO()):n.publish(result['snapshot'],result['checkpointSha256'])
  self.assertEqual(f.services['learnloop.service'],'inactive');self.assertEqual(f.services['asl-hq-encrypted-backup.timer'],'active');self.assertEqual(n.rows(n.DATA),prior);self.assertEqual(f.enabled,'disabled')
 def test_packaged_store_can_open_as_an_actual_unprivileged_uid_without_changing_old_rows(self):
  if os.geteuid()!=0:self.skipTest('Requires isolated Linux root to test an actual UID drop')
  f=self.fixture();n=f.n;f.apply();prior=n.rows(n.DATA)
  f.home.chmod(0o755);n.DATA.parent.chmod(0o700);os.chown(n.DATA.parent,65534,65534);n.DATA.chmod(0o600);os.chown(n.DATA,65534,65534)
  script="const{openStore}=await import(process.argv[1]);const s=await openStore(process.argv[2]);s.close();console.log(JSON.stringify({uid:process.getuid(),gid:process.getgid(),groups:process.getgroups()}))"
  r=subprocess.run([NODE,'--input-type=module','-e',script,(n.RELEASE/'lib/storage.mjs').as_uri(),str(n.DATA.parent)],user=65534,group=65534,extra_groups=[],capture_output=True,text=True,timeout=45)
  self.assertEqual(r.returncode,0,r.stderr);self.assertEqual(json.loads(r.stdout),{'uid':65534,'gid':65534,'groups':[65534]});self.assertEqual(n.rows(n.DATA),prior)
if __name__=='__main__':unittest.main()
