import importlib.util,io,os,pathlib,tarfile,tempfile,unittest,json,hashlib,shutil,types,contextlib
from unittest.mock import patch
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('upgrade_stage',ROOT/'deploy/asl-hq/prepare-structure.py');stage=importlib.util.module_from_spec(spec);spec.loader.exec_module(stage)
ARCHIVE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/structure-20261203-2e639b5/learnloop-2e639b5e85e6-linux-x64.tar.gz')
class StageChecks(unittest.TestCase):
 def test_full_protected_staging_keeps_old_release_and_hands_off_exact_operator_name(self):
  # Only host/root/ancestor metadata and absolute paths are substitutes. The
  # actual pinned payload readers, unit/AST admission, unpack and receipts run.
  materials=ARCHIVE.parent/'upgrade-materials';old=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/pilot-b1-20261203-df4759762c80/upgrade-materials')
  with tempfile.TemporaryDirectory() as directory:
   home=pathlib.Path(directory);sam=home/'sam';sam.mkdir();protected=home/'protected';protected.mkdir();releases=home/'releases';releases.mkdir();(releases/stage.OLD).mkdir();current=home/'current';current.symlink_to(releases/stage.OLD,target_is_directory=True)
   manifest=json.loads((materials/'upgrade-manifest.json').read_text());staged=sam/('learnloop-'+manifest['runId']);staged.mkdir()
   for name in ['upgrade-manifest.json',*stage.FILES]:shutil.copyfile(materials/name,staged/name)
   expected=dict(stage.EXPECTED);mapping={'/home/sam':sam,'/var/backups/learnloop':protected,'/opt/learnloop/current':current,'/opt/learnloop/releases':releases}
   for index,name in enumerate(expected):
    target=home/('baseline-'+str(index));mapping[name]=target
    if name.endswith('/learnloop.service'):target.write_bytes((old/'learnloop.service').read_bytes())
    elif name.endswith('/learnloop-backup.py'):target.write_bytes((old/'learnloop-backup.py').read_bytes())
    elif name.endswith('/asl-hq-scheduled-backup.py'):target.write_bytes((old/'hq-scheduled-backup.py').read_bytes())
    else:target.write_bytes(b'Fictional nonsecret unchanged baseline');expected[name]=hashlib.sha256(target.read_bytes()).hexdigest()
   before={name:path.read_bytes() for name,path in mapping.items() if path.is_file() and not path.is_symlink()}
   def fake_path(value):
    raw=str(value)
    for prefix,dest in sorted(mapping.items(),key=lambda x:-len(x[0])):
     if raw==prefix or raw.startswith(prefix+'/'):return dest/pathlib.PurePosixPath(raw).relative_to(prefix)
    return pathlib.Path(value)
   def run(argv,**kwargs):return types.SimpleNamespace(stdout='asl-hq\n' if argv[0]=='hostname' else ('inactive\n' if argv[-1]=='asl-hq-encrypted-backup.service' else 'active\n'))
   operator=(ROOT/'deploy/asl-hq/prepare-structure.py').read_bytes()
   with patch.object(stage,'pathlib',types.SimpleNamespace(Path=fake_path,PurePosixPath=pathlib.PurePosixPath)),patch.object(stage,'protected',lambda path:fake_path(path)),patch.object(stage,'EXPECTED',expected),patch.object(stage.os,'geteuid',lambda:0),patch.object(stage.subprocess,'run',run),patch.object(stage.sys,'argv',['stage',str(staged),hashlib.sha256((staged/'upgrade-manifest.json').read_bytes()).hexdigest()]),patch.dict(stage.__dict__,{'PINNED_OPERATOR_BYTES':operator}):
    with contextlib.redirect_stdout(io.StringIO()):stage.main()
   result=protected/manifest['runId'];self.assertEqual((result/'prepare-structure.py').read_bytes(),operator);self.assertFalse((result/'prepare-upgrade.py').exists());self.assertEqual(json.loads((result/'staging-result.json').read_text())['verifiedFiles'],147);self.assertEqual(current.resolve(),releases/stage.OLD)
   for name,raw in before.items():self.assertEqual(mapping[name].read_bytes(),raw)
 def test_exact_reviewed_archive(self):
  # Full package work stays on D; no learner or credential data is opened.
  parent=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/pilot-b1-20261203');parent.mkdir(exist_ok=True)
  root=pathlib.Path(tempfile.mkdtemp(prefix='staging-archive-',dir=parent));self.assertEqual(stage.unpack(ARCHIVE,root/'app'),147)
 def test_archive_path_escape_refused(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);archive=p/'evil.tar.gz'
   with tarfile.open(archive,'w:gz') as t:
    info=tarfile.TarInfo('../escape');info.size=3;t.addfile(info,io.BytesIO(b'bad'))
   with self.assertRaisesRegex(ValueError,'Unsafe app member'):stage.unpack(archive,p/'candidate')
   self.assertFalse((p/'escape').exists())
 def test_archive_links_refused(self):
  for kind in [tarfile.SYMTYPE,tarfile.LNKTYPE]:
   with tempfile.TemporaryDirectory() as d:
    p=pathlib.Path(d);archive=p/'evil.tar.gz'
    with tarfile.open(archive,'w:gz') as t:
     info=tarfile.TarInfo('redirect');info.type=kind;info.linkname='/etc/passwd';t.addfile(info)
    with self.assertRaisesRegex(ValueError,'Unsafe app member'):stage.unpack(archive,p/'candidate')
 def test_staged_symlink_refused(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);(p/'source').write_bytes(b'bytes');(p/'link').symlink_to(p/'source');fd=os.open(p,os.O_RDONLY|os.O_DIRECTORY)
   try:
    with self.assertRaises(OSError):stage.read_pinned(fd,'link',100)
   finally:os.close(fd)
 def test_staged_hardlink_and_fifo_refused(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);(p/'source').write_bytes(b'bytes');os.link(p/'source',p/'hard');os.mkfifo(p/'fifo');fd=os.open(p,os.O_RDONLY|os.O_DIRECTORY)
   try:
    for name in ['source','hard','fifo']:
     with self.assertRaisesRegex(ValueError,'file type/size'):stage.read_pinned(fd,name,100)
   finally:os.close(fd)
 def test_size_limit_and_regular_read(self):
  with tempfile.TemporaryDirectory() as d:
   p=pathlib.Path(d);(p/'source').write_bytes(b'bytes');fd=os.open(p,os.O_RDONLY|os.O_DIRECTORY)
   try:
    self.assertEqual(stage.read_pinned(fd,'source',5),b'bytes')
    with self.assertRaisesRegex(ValueError,'file type/size'):stage.read_pinned(fd,'source',4)
   finally:os.close(fd)
if __name__=='__main__':unittest.main()
