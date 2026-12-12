"""Rehearse the exact stranded switch and guarded continuation without host operations."""
import contextlib
import importlib.util
import io
import json
import os
import pathlib
import shutil
import sqlite3
import types
import unittest

BASE=pathlib.Path(os.environ['LEARNLOOP_TRACKS_TEST_ROOT'])
RUN='upgrade-20261212T210354Z'
original=BASE/('production-'+RUN)
corrected=BASE/('corrected-admission-'+RUN)
repo=pathlib.Path(__file__).resolve().parents[1]
def load(name,file):
 spec=importlib.util.spec_from_file_location(name,file)
 module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
 return module

tracks=load('tracks_tests',repo/'test/personal-tracks-operators.test.py')
tracks.harness.MATERIAL=original


class Repair(unittest.TestCase):
 def setUp(self):
  self.fixture=tracks.Tracks('test_exact_staging_unpack_accepts_verified_archive')
  self.fixture.setUp();self.addCleanup(self.fixture.doCleanups)
  n=self.n=self.fixture.n
  self.repair=load('repair',repo/'deploy/asl-hq/repair-tracks-admission.py')
  module=self.repair
  module.ROOT=n.ROOT;module.STAGE=n.STAGE;module.REPAIR=n.ROOT/'backup-admission-repair'
  module.STATE=n.ROOT/'upgrade-state.json'
  for name,source in [('learnloop-adapter-198.py','learnloop-backup.py'),('hq-helper-198.py','hq-scheduled-backup.py')]:
   shutil.copyfile(corrected/source,n.STAGE/name)
  n.STAGE.chmod(0o700)
  module.pwd=types.SimpleNamespace(getpwnam=lambda name:types.SimpleNamespace(pw_uid=os.getuid()))
  guard=n.protected
  def protected(path,mode=None):
   guard(path)
   if mode is not None and path.stat().st_mode&0o777!=mode:
    raise ValueError('Unexpected fixture protected mode')
   return path
  module.protected=protected
  prop=n.prop
  n.prop=lambda unit,key:'0' if key=='MainPID' else 'enabled' if unit.endswith('.timer') and key=='UnitFileState' else prop(unit,key)
  admit=n.backup_context
  def admission():
   if n.CURRENT.resolve()==n.RELEASE and n.sha(n.ADAPTER)==module.ORIGINAL_ADAPTER:
    raise ValueError('Incomplete reviewed release')
   return admit()
  n.backup_context=admission
  # This fixture exercises the production continuation against a failed apply;
  # the precise adapter reason is separately exercised on a root-owned tree.
  with self.assertRaisesRegex(ValueError,'Incomplete reviewed release'):
   self.fixture.invoke(n.apply_upgrade)
  n.ROOT.joinpath('learnloop-backup.py').chmod(0o600)
  n.ROOT.joinpath('hq-scheduled-backup.py').chmod(0o600)
  before=n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite'
  meta={'schema':'learnloop.data-checkpoint/1','releaseSha':n.OLD,'files':[{'name':'learnloop.sqlite','sha256':n.sha(before)}]}
  n.write_json(before.parent/'manifest.json',meta,True)
  before.chmod(0o600)
  module.BEFORE_MANIFEST=n.sha(before.parent/'manifest.json')
  module.BEFORE_DATABASE=n.sha(before)
  self.prep=tracks.harness.load('prepare_fixture',original/'prepare-sync.py').__dict__
  self.start=n.capture_snapshot(before)
  self.assertEqual(n.capture_snapshot(n.DATA),self.start)

 def attempt(self):
  with contextlib.redirect_stdout(io.StringIO()):
   self.repair.repair(self.n.__dict__,self.prep,b'fictional same-byte root bootstrap')

 def test_exact_failure_resumes_to_independent_recovery_without_starting(self):
  n=self.n
  self.attempt()
  result=json.loads((n.ROOT/'deployment-result.json').read_text())
  self.assertEqual(result['adapterSha256'],self.repair.FIXED_ADAPTER)
  self.assertEqual(result['helperSha256'],self.repair.FIXED_HELPER)
  self.assertTrue(result['requiresOffHostAcceptance'])
  self.assertEqual(result['preservation']['inviteRows'],0)
  self.assertEqual(n.state('learnloop.service'),'inactive')
  n.check_boot('disabled')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
  with self.assertRaisesRegex(ValueError,'attestation'):
   n.publish('bad',result['checkpointSha256'])
  prior=n.capture_snapshot(n.DATA)
  with self.assertRaisesRegex(ValueError,'Repair already claimed'):
   self.attempt()
  self.assertEqual(n.capture_snapshot(n.DATA),prior)

 def test_unexpected_pin_refuses_before_changed_files_or_data(self):
  n=self.n
  n.HELPER.write_bytes(b'unrelated fixture change')
  with self.assertRaises(ValueError):self.attempt()
  self.assertFalse(self.repair.REPAIR.exists())
  self.assertEqual(n.sha(n.ADAPTER),self.repair.ORIGINAL_ADAPTER)
  self.assertEqual(n.capture_snapshot(n.DATA),self.start)
  self.assertEqual(n.state('learnloop.service'),'inactive')

 def test_row_drift_refuses_before_ddl_with_service_and_timer_stopped(self):
  n=self.n
  with contextlib.closing(sqlite3.connect(n.DATA)) as db:
   db.execute("UPDATE users SET display_name='Fictional late write' WHERE id='local-owner'")
   db.commit()
  live_before=n.capture_snapshot(n.DATA)
  with self.assertRaisesRegex(ValueError,'Stopped source changed'):
   self.attempt()
  self.assertEqual(n.capture_snapshot(n.DATA),live_before)
  self.assertNotIn('private_course_invites',live_before['rows'])
  self.assertFalse((n.ROOT/'deployment-result.json').exists())
  self.assertEqual(n.state('learnloop.service'),'inactive')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'inactive')

 def test_partial_pin_failure_leaves_boot_and_timer_off_and_refuses_replay(self):
  n=self.n
  atomic=n.base['atomic_copy']
  def partial(source,target,expected,mode):
   if target==n.HELPER:raise RuntimeError('Fictional interruption during second CAS')
   atomic(source,target,expected,mode)
  n.base['atomic_copy']=partial
  with self.assertRaisesRegex(RuntimeError,'second CAS'):self.attempt()
  self.assertEqual(n.sha(n.ADAPTER),self.repair.FIXED_ADAPTER)
  self.assertEqual(n.sha(n.HELPER),self.repair.ORIGINAL_HELPER)
  self.assertEqual(n.capture_snapshot(n.DATA),self.start)
  self.assertEqual(n.state('learnloop.service'),'inactive')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'inactive')
  n.check_boot('disabled')
  with self.assertRaisesRegex(ValueError,'Repair already claimed'):self.attempt()

 def test_new_backup_failure_keeps_service_and_timer_off(self):
  n=self.n
  command=n.run
  def fail_backup(args,**kwargs):
   if args==['systemctl','start','asl-hq-encrypted-backup.service']:
    raise RuntimeError('Fictional corrected backup failed')
   return command(args,**kwargs)
  n.run=fail_backup
  with self.assertRaisesRegex(RuntimeError,'corrected backup failed'):self.attempt()
  self.assertEqual(n.state('learnloop.service'),'inactive')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'inactive')
  n.check_boot('disabled')
  self.assertFalse((n.ROOT/'deployment-result.json').exists())

if __name__=='__main__':unittest.main()
