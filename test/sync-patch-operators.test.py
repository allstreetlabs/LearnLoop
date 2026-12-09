"""Synthetic Linux apply and reverse. Local files and admission are real."""
import contextlib
import importlib.util
import io
import json
import os
import pathlib
import sqlite3
import unittest
from unittest.mock import patch

BASE=pathlib.Path('/mnt/d/Codex/LearnLoop')
TEST_ROOT=BASE/'tests/lesson-sync-20261208'
MATERIAL=pathlib.Path(os.environ['LEARNLOOP_SYNC_TEST_MATERIALS']).resolve()
NEW=BASE/'releases/lesson-sync-20261208-cf0bd8c'
OLD=BASE/'releases/official-private-20261208-0af01e3'
assert MATERIAL.is_relative_to(TEST_ROOT)


def load(name,path):
 spec=importlib.util.spec_from_file_location(name,path)
 module=importlib.util.module_from_spec(spec)
 spec.loader.exec_module(module)
 return module


legacy=load('operator_scaffolding',pathlib.Path(__file__).with_name('continue-structure.test.py'))
legacy.OLD_PACKAGE=OLD
legacy.module=lambda:load('sync_operator',MATERIAL/'continue-sync.py')


class Package:
 def __truediv__(self,name):
  parts=pathlib.PurePosixPath(name).parts
  if parts[0]=='app':return NEW.joinpath(*parts)
  if parts[-1]=='learnloop.service.before':return OLD/'upgrade-materials/learnloop.service'
  return MATERIAL.joinpath(*parts[1:])


legacy.PACKAGE=Package()
for filename in sorted((BASE/'tests/official-release-20261208').glob('rehearsal-*/learnloop.sqlite')):
 with contextlib.closing(sqlite3.connect(filename.as_uri()+'?mode=ro',uri=True)) as db:
  if db.execute("SELECT 1 FROM sqlite_master WHERE name='curated_course_revisions'").fetchone():
   legacy.FIXTURE=filename
   break
else:raise RuntimeError('Reviewed fictional catalog fixture unavailable')


class SyncPatch(unittest.TestCase):
 def setUp(self):
  self.fixture=legacy.Rehearsal()
  self.addCleanup(self.fixture.close)
  f=self.fixture
  n=self.n=f.n
  n.ENV_BASE=n.sha(n.ENV)
  self.env=n.ENV.read_bytes()
  self.start=n.capture_snapshot(n.DATA)
  n.verify_signup_mode=lambda expected:self.assertTrue(expected)
  n.assert_no_data_handles=lambda:None
  def load_admitted(path,name):
   if path!=n.HELPER:return f.real_load(path,name)
   helper=f.raw_helper()
   admit=helper['learnloop_extension']
   def extension():
    result=admit()
    target=n.CURRENT.resolve()
    expected_new=target==n.RELEASE
    self.assertEqual(n.sha(n.UNIT),n.NEW_UNIT if expected_new else n.OLD_UNIT)
    self.assertEqual(result['SOURCE_COMMIT'],target.name)
    self.assertEqual(result['SUMS_SHA256'],n.sha(target/'SHA256SUMS'))
    for entry in (target/'SHA256SUMS').read_text().splitlines():
     digest,file=entry.split('  ',1)
     self.assertEqual(n.sha(target/file),digest)
    result['release_context']=lambda:target
    result['capture']=lambda root:legacy.copy_db(n.DATA,root/'checkpoint/learnloop.sqlite')
    return result
   helper['learnloop_extension']=extension
   return helper
  n.load=load_admitted
  n.base['verify_private_unit']=lambda:None
  def retrieve(snapshot,manifest):
   with patch.object(n,'ROOT',n.base['ROOT']):
    return f.retrieve(snapshot,manifest)
  n.base['recover_from_cloud']=retrieve

 def invoke(self,callback,*args):
  mask=os.umask(0o077)
  try:
   with contextlib.redirect_stdout(io.StringIO()):callback(*args)
  finally:os.umask(mask)

 def test_apply_publish_reverse_and_old_restart_require_attestation(self):
  n=self.n
  self.invoke(n.apply_upgrade)
  self.assertEqual(n.capture_snapshot(n.DATA),self.start)
  self.assertEqual(n.ENV.read_bytes(),self.env)
  n.check_boot('disabled')
  self.assertEqual(n.state('learnloop.service'),'inactive')
  receipt=json.loads((n.ROOT/'deployment-result.json').read_text())
  with self.assertRaisesRegex(ValueError,'attestation'):n.publish('bad',receipt['checkpointSha256'])
  self.invoke(n.publish,receipt['snapshot'],receipt['checkpointSha256'])
  n.check_boot('enabled')
  with contextlib.closing(sqlite3.connect(n.DATA)) as db:
   db.execute("UPDATE users SET display_name='Progress after publish' WHERE id='local-owner'")
   db.commit()
  after=n.capture_snapshot(n.DATA)
  self.invoke(n.rollback_private)
  self.assertEqual(n.capture_snapshot(n.DATA),after)
  self.assertEqual(n.ENV.read_bytes(),self.env)
  self.assertEqual(n.CURRENT.resolve().name,n.OLD)
  n.check_boot('disabled')
  receipt=json.loads((n.ROOT/'rollback-deployment-result.json').read_text())
  with self.assertRaisesRegex(ValueError,'attestation'):n.publish_old_release('bad',receipt['checkpointSha256'])
  self.invoke(n.publish_old_release,receipt['snapshot'],receipt['checkpointSha256'])
  n.check_boot('enabled')
  self.assertEqual(n.state('learnloop.service'),'active')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
  self.assertEqual(n.capture_snapshot(n.DATA),after)

 def test_env_drift_refuses_before_any_service_action(self):
  n=self.n
  n.ENV.write_bytes(b'fictional intervening edit')
  with self.assertRaisesRegex(ValueError,'configuration changed'):self.invoke(n.apply_upgrade)
  self.assertEqual(self.fixture.calls,[])
  self.assertEqual(n.state('learnloop.service'),'active')

 def test_incomplete_backup_with_successful_switch_keeps_app_off(self):
  n=self.n
  def unavailable(*args):raise RuntimeError('fictional retrieval failure')
  n.base['recover_from_cloud']=unavailable
  with self.assertRaisesRegex(RuntimeError,'retrieval failure'):self.invoke(n.apply_upgrade)
  n.check_boot('disabled')
  self.assertEqual(n.state('learnloop.service'),'inactive')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
  self.assertEqual(n.backup_context()['SOURCE_COMMIT'],n.SOURCE)
  self.assertEqual(n.capture_snapshot(n.DATA),self.start)
  self.assertEqual(json.loads((n.ROOT/'upgrade-state.json').read_text())['phase'],'apply-failed-contained-new')

 def test_backup_race_aborts_before_disabling_running_service(self):
  n=self.n
  original=n.run
  def raced(argv,**kwargs):
   result=original(argv,**kwargs)
   if argv==['systemctl','stop','asl-hq-encrypted-backup.timer']:
    self.fixture.services['asl-hq-encrypted-backup.service']='active'
   return result
  n.run=raced
  with self.assertRaisesRegex(ValueError,'Backup started'):self.invoke(n.apply_upgrade)
  n.check_boot('enabled')
  self.assertEqual(n.state('learnloop.service'),'active')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')

 def test_interrupted_boot_disable_or_stop_preserves_still_running_old_service(self):
  for operation in ('disable','stop'):
   with self.subTest(operation=operation):
    n=self.n
    if (n.ROOT/'upgrade-state.json').exists():self.setUp();n=self.n
    original=n.run
    def interrupted(argv,**kwargs):
     if argv==['systemctl',operation,'learnloop.service']:
      if operation=='disable':original(argv,**kwargs)
      raise RuntimeError('fictional interruption')
     return original(argv,**kwargs)
    n.run=interrupted
    with self.assertRaisesRegex(RuntimeError,'interruption'):self.invoke(n.apply_upgrade)
    n.check_boot('enabled')
    self.assertEqual(n.state('learnloop.service'),'active')
    self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
    self.assertEqual(n.CURRENT.resolve().name,n.OLD)

 def test_failed_rollback_pre_backup_preserves_running_new_release(self):
  n=self.n
  self.invoke(n.apply_upgrade)
  receipt=json.loads((n.ROOT/'deployment-result.json').read_text())
  self.invoke(n.publish,receipt['snapshot'],receipt['checkpointSha256'])
  def unavailable():raise RuntimeError('fictional pre-reversal backup failure')
  n.combined_backup=unavailable
  claim=list(self.fixture.calls)
  with self.assertRaisesRegex(RuntimeError,'backup failure'):self.invoke(n.rollback_private)
  self.assertEqual(self.fixture.calls,claim)
  self.assertEqual(n.CURRENT.resolve(),n.RELEASE)
  self.assertEqual(n.state('learnloop.service'),'active')
  n.check_boot('enabled')

 def test_exact_staging_unpack_accepts_verified_archive(self):
  operator=load('sync_prepare',MATERIAL/'prepare-sync.py')
  self.assertEqual(operator.unpack(MATERIAL/'learnloop-app.tar.gz',self.fixture.home/'unpack-check'),183)


if __name__=='__main__':unittest.main()
