import hashlib,importlib.util,pathlib,unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('render_helper',ROOT/'deploy/asl-hq/render-backup-admission-repin.py');n=importlib.util.module_from_spec(spec);spec.loader.exec_module(n)
SOURCE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/pilot-20261128/backup-addition-reviewed/hq-scheduled-backup.py')
class HelperRenderChecks(unittest.TestCase):
 def test_exact_source_changes_one_admission_literal_only(self):
  source=SOURCE.read_bytes();candidate=n.render(source)
  self.assertEqual(hashlib.sha256(candidate).hexdigest(),n.NEW_HELPER)
  self.assertEqual(candidate.replace(n.NEW_ADAPTER,n.OLD_ADAPTER),source)
 def test_concurrent_owner_change_is_refused(self):
  with self.assertRaisesRegex(ValueError,'preserve owner changes'):n.render(SOURCE.read_bytes()+b'\n# Different owner revision\n')
if __name__=='__main__':unittest.main()
