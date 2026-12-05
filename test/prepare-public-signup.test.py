"""Reuse bounded archive/file probes; exercise exact new protected stage without host access."""
import contextlib,hashlib,importlib.util,io,json,os,pathlib,shutil,tempfile,types,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
PACKAGE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f')
OLD=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/structure-20261203-2e639b5/upgrade-materials')
def load(name,path):
 spec=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
legacy=load('bounded_stage_probes',REPO/'test/prepare-structure.test.py');stage=load('public_stage',REPO/'deploy/asl-hq/prepare-public-signup.py')
legacy.stage=stage;legacy.ARCHIVE=PACKAGE/'learnloop-389491f28ad5-linux-x64.tar.gz'
class StageChecks(legacy.StageChecks):
 def test_full_protected_staging_keeps_old_release_and_hands_off_exact_operator_name(self):
  materials=PACKAGE/'upgrade-materials'
  with tempfile.TemporaryDirectory() as directory:
   home=pathlib.Path(directory);sam=home/'sam';sam.mkdir();protected=home/'protected';protected.mkdir();releases=home/'releases';releases.mkdir();(releases/stage.OLD).mkdir();current=home/'current';current.symlink_to(releases/stage.OLD,target_is_directory=True)
   manifest=json.loads((materials/'upgrade-manifest.json').read_text());staged=sam/('learnloop-'+manifest['runId']);staged.mkdir()
   for name in ['upgrade-manifest.json',*stage.FILES]:shutil.copyfile(materials/name,staged/name)
   expected=dict(stage.EXPECTED);mapping={'/home/sam':sam,'/var/backups/learnloop':protected,'/opt/learnloop/current':current,'/opt/learnloop/releases':releases}
   for index,name in enumerate(expected):
    target=home/('baseline-'+str(index));mapping[name]=target
    prior={'learnloop.service':'learnloop.service','learnloop-backup.py':'learnloop-backup.py','asl-hq-scheduled-backup.py':'hq-scheduled-backup.py'}.get(pathlib.Path(name).name)
    if prior:target.write_bytes((OLD/prior).read_bytes())
    else:target.write_bytes(b'FICTIONAL unchanged noncredential baseline');expected[name]=hashlib.sha256(target.read_bytes()).hexdigest()
   before={name:path.read_bytes() for name,path in mapping.items() if path.is_file() and not path.is_symlink()}
   def fake_path(value):
    raw=str(value)
    for prefix,dest in sorted(mapping.items(),key=lambda x:-len(x[0])):
     if raw==prefix or raw.startswith(prefix+'/'):return dest/pathlib.PurePosixPath(raw).relative_to(prefix)
    return pathlib.Path(value)
   def run(argv,**kwargs):return types.SimpleNamespace(stdout='asl-hq\n' if argv[0]=='hostname' else ('inactive\n' if argv[-1]=='asl-hq-encrypted-backup.service' else 'active\n'))
   operator=(REPO/'deploy/asl-hq/prepare-public-signup.py').read_bytes()
   with patch.object(stage,'pathlib',types.SimpleNamespace(Path=fake_path,PurePosixPath=pathlib.PurePosixPath)),patch.object(stage,'protected',lambda path:fake_path(path)),patch.object(stage,'EXPECTED',expected),patch.object(stage.os,'geteuid',lambda:0),patch.object(stage.subprocess,'run',run),patch.object(stage.sys,'argv',['stage',str(staged),hashlib.sha256((staged/'upgrade-manifest.json').read_bytes()).hexdigest()]),patch.dict(stage.__dict__,{'PINNED_OPERATOR_BYTES':operator}):
    with contextlib.redirect_stdout(io.StringIO()):stage.main()
   result=protected/manifest['runId'];self.assertEqual((result/'prepare-public-signup.py').read_bytes(),operator);self.assertFalse((result/'prepare-structure.py').exists());self.assertEqual(json.loads((result/'staging-result.json').read_text())['verifiedFiles'],177);self.assertEqual(current.resolve(),releases/stage.OLD)
   for name,raw in before.items():self.assertEqual(mapping[name].read_bytes(),raw)
 def test_exact_reviewed_archive(self):
  parent=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/public-signup-release');parent.mkdir(exist_ok=True)
  root=pathlib.Path(tempfile.mkdtemp(prefix='staging-archive-',dir=parent));self.assertEqual(stage.unpack(legacy.ARCHIVE,root/'app'),177)
if __name__=='__main__':unittest.main()
