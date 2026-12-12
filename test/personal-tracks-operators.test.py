"""Exercise guarded personal-tracks release/rollback using real SQLite and pin admission.
Service control and cloud transport run only against the inherited synthetic fixture.
"""
import contextlib
import importlib.util
import json
import os
import pathlib
import shutil
import sqlite3
import subprocess
import unittest

ROOT=pathlib.Path(os.environ['LEARNLOOP_TRACKS_TEST_ROOT']).resolve()
TESTS=pathlib.Path('/mnt/d/Codex/LearnLoop/tests')
assert ROOT.parent==TESTS and ROOT.name.startswith('personal-tracks-release-')
MATERIAL=ROOT/'ops-fixture-attested-rows'
OLD=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/official-private-20261208-0af01e3')
os.environ['LEARNLOOP_SYNC_TEST_MATERIALS']=str(TESTS/'lesson-sync-20261208/ops-fixture-v4/upgrade-materials')
spec=importlib.util.spec_from_file_location('sync_harness',pathlib.Path(__file__).with_name('sync-patch-operators.test.py'))
harness=importlib.util.module_from_spec(spec)
spec.loader.exec_module(harness)
harness.MATERIAL=MATERIAL
harness.NEW=ROOT/'verified-package'
harness.OLD=OLD
harness.legacy.NODE=ROOT/'runtime/bin/node'


class Subprocess:
 def run(self,args,**kwargs):
  if args[:2]==[str(ROOT/'runtime/bin/node'),'--input-type=module']:
   for key in ('user','group','extra_groups'):
    kwargs.pop(key)
  return subprocess.run(args,**kwargs)


class Tracks(harness.SyncPatch):
 def setUp(self):
  super().setUp()
  shutil.copyfile(MATERIAL/'personal-tracks-migration.mjs',self.n.ROOT/'personal-tracks-migration.mjs')
  self.n.subprocess=Subprocess()

 def migrated(self):
  n=self.n
  self.assertEqual(n.preserved(n.ROOT/'before-upgrade/checkpoint/learnloop.sqlite',n.DATA)['inviteRows'],0)
  rows=n.capture_snapshot(n.DATA)['rows']
  self.assertEqual(len(rows['subject_browse_groups']),3)
  for key,before in self.start['rows'].items():
   if key!='subject_registry':self.assertEqual(rows[key],before,key)

 def test_apply_publish_reverse_and_old_restart_require_attestation(self):
  n=self.n
  self.invoke(n.apply_upgrade)
  self.migrated()
  self.assertEqual(n.ENV.read_bytes(),self.env)
  n.check_boot('disabled')
  self.assertEqual(n.state('learnloop.service'),'inactive')
  forward=json.loads((n.ROOT/'deployment-result.json').read_text())
  with self.assertRaisesRegex(ValueError,'attestation'):n.publish('bad',forward['checkpointSha256'])
  self.invoke(n.publish,forward['snapshot'],forward['checkpointSha256'])
  n.check_boot('enabled')
  with contextlib.closing(sqlite3.connect(n.DATA)) as db:
   db.execute("UPDATE users SET display_name='Fictional progress after publish' WHERE id='local-owner'")
   db.commit()
  after=n.capture_snapshot(n.DATA)
  self.invoke(n.rollback_private)
  self.assertEqual(n.capture_snapshot(n.DATA),after)
  self.assertEqual(n.CURRENT.resolve().name,n.OLD)
  n.check_boot('disabled')
  reverse=json.loads((n.ROOT/'rollback-deployment-result.json').read_text())
  self.assertNotEqual(reverse['snapshot'],forward['snapshot'])
  with self.assertRaisesRegex(ValueError,'attestation'):n.publish_old_release(forward['snapshot'],forward['checkpointSha256'])
  self.invoke(n.publish_old_release,reverse['snapshot'],reverse['checkpointSha256'])
  n.check_boot('enabled')
  self.assertEqual(n.state('learnloop.service'),'active')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
  self.assertEqual(n.capture_snapshot(n.DATA),after)

 def test_incomplete_backup_with_successful_switch_keeps_app_off(self):
  n=self.n
  def unavailable(*args):raise RuntimeError('fictional retrieval failure')
  n.base['recover_from_cloud']=unavailable
  with self.assertRaisesRegex(RuntimeError,'retrieval failure'):self.invoke(n.apply_upgrade)
  n.check_boot('disabled')
  self.assertEqual(n.state('learnloop.service'),'inactive')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
  self.assertEqual(n.backup_context()['SOURCE_COMMIT'],n.SOURCE)
  self.migrated()
  self.assertEqual(json.loads((n.ROOT/'upgrade-state.json').read_text())['phase'],'apply-failed-contained-new')

 def test_exact_staging_unpack_accepts_verified_archive(self):
  operator=harness.load('tracks_prepare',MATERIAL/'prepare-sync.py')
  self.assertEqual(operator.unpack(MATERIAL/'learnloop-app.tar.gz',self.fixture.home/'unpack-check'),198)

 def test_late_data_change_refuses_apply_without_publication(self):
  n=self.n
  switch=n.switch_files
  def drift():
   switch()
   with contextlib.closing(sqlite3.connect(n.DATA)) as db:
    db.execute("UPDATE users SET display_name='Fictional late writer' WHERE id='local-owner'")
    db.commit()
  n.switch_files=drift
  with self.assertRaisesRegex(RuntimeError,'schema worker refused'):self.invoke(n.apply_upgrade)
  self.assertNotIn('private_course_invites',n.capture_snapshot(n.DATA)['rows'])
  self.assertEqual(n.state('learnloop.service'),'inactive')
  n.check_boot('disabled')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')


 def test_changed_rows_after_forward_attestation_refuse_start(self):
  n=self.n
  self.invoke(n.apply_upgrade)
  receipt=json.loads((n.ROOT/'deployment-result.json').read_text())
  with contextlib.closing(sqlite3.connect(n.DATA)) as db:
   db.execute("UPDATE users SET display_name='Fictional late row' WHERE id='local-owner'")
   db.commit()
  with self.assertRaisesRegex(ValueError,'Stopped source changed'):self.invoke(n.publish,receipt['snapshot'],receipt['checkpointSha256'])
  self.assertEqual(n.state('learnloop.service'),'inactive')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
  n.check_boot('disabled')

 def test_changed_schema_after_reverse_attestation_refuses_start(self):
  n=self.n
  self.invoke(n.apply_upgrade)
  self.invoke(n.rollback_private)
  receipt=json.loads((n.ROOT/'rollback-deployment-result.json').read_text())
  with contextlib.closing(sqlite3.connect(n.DATA)) as db:
   db.execute('CREATE TABLE fictional_late_change(id INTEGER PRIMARY KEY)')
   db.commit()
  with self.assertRaisesRegex(ValueError,'Stopped source changed'):self.invoke(n.publish_old_release,receipt['snapshot'],receipt['checkpointSha256'])
  self.assertEqual(n.state('learnloop.service'),'inactive')
  self.assertEqual(n.state('asl-hq-encrypted-backup.timer'),'active')
  n.check_boot('disabled')


if __name__=='__main__':unittest.main()
