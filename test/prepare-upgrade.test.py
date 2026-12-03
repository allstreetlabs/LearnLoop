import importlib.util,io,os,pathlib,tarfile,tempfile,unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('upgrade_stage',ROOT/'deploy/asl-hq/prepare-upgrade.py');stage=importlib.util.module_from_spec(spec);spec.loader.exec_module(stage)
ARCHIVE=pathlib.Path('/mnt/d/Codex/LearnLoop/releases/pilot-b1-20261203-df4759762c80/learnloop-df4759762c80-linux-x64.tar.gz')
class StageChecks(unittest.TestCase):
 def test_exact_reviewed_archive(self):
  # Full package work stays on D; no learner or credential data is opened.
  parent=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/pilot-b1-20261203');parent.mkdir(exist_ok=True)
  root=pathlib.Path(tempfile.mkdtemp(prefix='staging-archive-',dir=parent));self.assertEqual(stage.unpack(ARCHIVE,root/'app'),138)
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
