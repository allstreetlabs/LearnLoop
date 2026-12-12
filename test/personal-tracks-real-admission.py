"""Exercise real adapter release_context against the two pinned Linux packages."""
import hashlib
import pathlib
import shutil
import sys
import tempfile

old_pkg,new_pkg,staged,corrected=map(pathlib.Path,sys.argv[1:])
assert pathlib.Path('/root').is_dir()
assert len((old_pkg/'SHA256SUMS').read_text().splitlines())==183
assert len((new_pkg/'SHA256SUMS').read_text().splitlines())==198
with tempfile.TemporaryDirectory(prefix='learnloop-admission-',dir='/root') as tmp:
 root=pathlib.Path(tmp)
 releases=root/'releases';releases.mkdir(mode=0o755)
 old='0af01e374df0724d968f5612e7f21ffb31b81994'
 new='26afdfe4012699e1101ce4e1aaa3ccf2f5eed803'
 for source,ref in [(old_pkg,old),(new_pkg,new)]:
  shutil.copytree(source,releases/ref)
  for p in [releases/ref,*((releases/ref).rglob('*'))]:
   p.chmod(0o755 if p.is_dir() else 0o644)
 node=pathlib.Path('/usr/bin/python3').resolve(strict=True)
 node_sha=hashlib.sha256(node.read_bytes()).hexdigest()
 current=root/'current'
 def point(ref):
  if current.is_symlink():current.unlink()
  current.symlink_to(releases/ref,target_is_directory=True)
 def adapter(path):
  scope={'__name__':'verified_adapter','__file__':str(path)}
  exec(compile(path.read_bytes(),str(path),'exec'),scope)
  scope.update(CURRENT=current,RELEASES=releases,NODE=node,NODE_SHA256=node_sha)
  return scope
 old_adapter=old_pkg.parent/'upgrade-materials/learnloop-backup.py'
 point(old)
 assert adapter(old_adapter)['release_context']()==releases/old
 point(new)
 try:adapter(staged/'learnloop-backup.py')['release_context']()
 except ValueError as error:assert str(error)=='Incomplete reviewed release'
 else:raise AssertionError('Original adapter did not reproduce the host failure')
 installed=root/'learnloop-backup.py'
 shutil.copyfile(corrected/'learnloop-backup.py',installed);installed.chmod(0o644)
 helper=corrected/'hq-scheduled-backup.py'
 scope={'__name__':'verified_shared_helper','__file__':str(helper)}
 exec(compile(helper.read_bytes(),str(helper),'exec'),scope)
 scope['Path']=lambda value:installed if value=='/usr/local/libexec/learnloop-backup.py' else pathlib.Path(value)
 accepted=scope['learnloop_extension']()
 accepted.update(CURRENT=current,RELEASES=releases,NODE=node,NODE_SHA256=node_sha)
 assert accepted['release_context']()==releases/new
 shutil.copyfile(staged/'learnloop-backup.py',installed)
 try:scope['learnloop_extension']()
 except ValueError as error:assert str(error)=='LearnLoop backup extension changed'
 else:raise AssertionError('Corrected helper admitted the wrong adapter')
 shutil.copyfile(corrected/'learnloop-backup.py',installed)
 probe=releases/new/'unlisted-file'
 probe.write_text('fictional extra file')
 try:accepted['release_context']()
 except ValueError as error:assert str(error)=='Unexpected installed release files'
 else:raise AssertionError('Unlisted file was admitted')
 probe.unlink()
 bad=releases/new/'release.json'
 bad.write_bytes(bad.read_bytes()+b'\n')
 try:accepted['release_context']()
 except ValueError as error:assert str(error)=='Installed release bytes changed'
 else:raise AssertionError('Changed bytes were admitted')
print('Actual Linux release_context passed: old 183, original 198 refused at count, real corrected helper and 198 adapter admitted together, mixed pins, extra files and changed bytes refused.')
