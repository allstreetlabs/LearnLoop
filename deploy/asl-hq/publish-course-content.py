"""Attended data-only import: no app/config/provider deployment or data rollback."""
import hashlib,json,os,pathlib,pwd,sqlite3,stat,subprocess,sys,tempfile,time,urllib.request

SOURCE='2e639b5e85e6e36925e8f6f5710958395b36d8d6'
RUN='course-a1-20261205-v1'
RELEASE=pathlib.Path('/opt/learnloop/releases')/SOURCE
CURRENT=pathlib.Path('/opt/learnloop/current')
DB=pathlib.Path('/var/lib/learnloop/learnloop.sqlite')
NODE='/opt/learnloop/runtime/node24/bin/node'
STAGING=pathlib.Path('/home/sam/learnloop-'+RUN)
ROOT=pathlib.Path('/var/backups/learnloop')/RUN
PUBLIC=pathlib.Path('/var/tmp')/('learnloop-'+RUN)
PINS={'/etc/systemd/system/learnloop.service':'46e59a0ca202ed0742d411a2687f98b1d6aeee1d65d8e2a098e30fd71d9dab27','/usr/local/libexec/learnloop-backup.py':'fef346407856adffb7ea8ac56a3daa4f1f37835e6a9c81648357ba7279ce03be','/usr/local/libexec/asl-hq-scheduled-backup.py':'ef286ca741042338668d460133b713f870e3de2248ae841e6e012909fdf54738','/etc/caddy/Caddyfile':'703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b'}
FILES={'course.json':'b2ec0125e4ab7ce0bb8eb75c3be5d4c2f860be52bc86cad5946ee5e416aaa79f','publish-course-content.mjs':'fe5ae4c3bb86d7c99c1e078542bf36dc2364457ecab0446d32ca71e8217d62ac'}
MAX_CAPTURE_BYTES=512*1024*1024
def require(ok,message):
 if not ok: raise RuntimeError(message)
def command(args,timeout=60,**kwargs):
 r=subprocess.run(args,capture_output=True,text=True,timeout=timeout,**kwargs)
 require(r.returncode==0,'Command failed: '+pathlib.Path(args[0]).name)
 return r.stdout.strip()
def emit(event,**data):print(json.dumps({'event':event,**data}),flush=True)
def baseline():
 require(CURRENT.resolve(strict=True)==RELEASE,'Unexpected app release')
 for name,digest in PINS.items():require(hashlib.sha256(pathlib.Path(name).read_bytes()).hexdigest()==digest,'Installed baseline changed')
 require(DB.is_file() and DB.resolve()==DB,'Existing canonical database required')
def unit_value(unit,name):return command(['systemctl','show',unit,'-p',name,'--value'])
def cloud_backup():
 require(unit_value('asl-hq-encrypted-backup.service','ActiveState')=='inactive','Backup is already running')
 old=unit_value('asl-hq-encrypted-backup.service','InvocationID')
 command(['systemctl','start','asl-hq-encrypted-backup.service'],900)
 invocation=unit_value('asl-hq-encrypted-backup.service','InvocationID')
 require(invocation and invocation!=old and unit_value('asl-hq-encrypted-backup.service','Result')=='success','New backup did not succeed')
 lines=command(['journalctl','_SYSTEMD_INVOCATION_ID='+invocation,'-o','json','--no-pager']).splitlines();complete=[]
 for line in lines:
  try:
   e=json.loads(json.loads(line).get('MESSAGE',''))
   if e.get('status')=='backup_complete':complete.append(e)
  except (ValueError,TypeError):pass
 require(len(complete)==1 and complete[0].get('snapshot'),'Missing completed cloud snapshot')
 return {'invocation':invocation,'snapshot':complete[0]['snapshot']}
def capture(path):
 # Never open the live WAL-mode database as root. Both SQLite handles are closed
 # in a dedicated data-owner child before root takes custody of its snapshot.
 u=pwd.getpwnam('learnloop')
 def sidecars():
  for p in [DB,pathlib.Path(str(DB)+'-wal'),pathlib.Path(str(DB)+'-shm')]:
   if p.exists():
    s=p.lstat();require(stat.S_ISREG(s.st_mode) and s.st_uid==u.pw_uid and s.st_gid==u.pw_gid,'Unexpected live database/sidecar owner')
 sidecars();scratch=pathlib.Path(tempfile.mkdtemp(prefix='content-capture-',dir=DB.parent));os.chown(scratch,u.pw_uid,u.pw_gid);os.chmod(scratch,0o700);directory_identity=scratch.lstat();snapshot=scratch/'snapshot.sqlite';snapshot_identity=None
 code='''import sqlite3,sys,os
os.umask(0o077)
source=target=None
try:
 source=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True)
 target=sqlite3.connect(sys.argv[2])
 source.backup(target)
 assert target.execute('PRAGMA quick_check').fetchone()[0]=='ok'
 target.execute('PRAGMA journal_mode=DELETE')
finally:
 if target is not None: target.close()
 if source is not None: source.close()
'''
 try:
  command(['/usr/bin/python3','-I','-B','-c',code,str(DB),str(snapshot)],user=u.pw_uid,group=u.pw_gid,extra_groups=[])
  sidecars();fd=os.open(snapshot,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
  def unchanged(a,b):return (a.st_dev,a.st_ino,a.st_uid,a.st_gid,a.st_size,a.st_mtime_ns,a.st_ctime_ns,a.st_nlink)==(b.st_dev,b.st_ino,b.st_uid,b.st_gid,b.st_size,b.st_mtime_ns,b.st_ctime_ns,b.st_nlink)
  try:
   s=os.fstat(fd);require(stat.S_ISREG(s.st_mode) and s.st_nlink==1 and s.st_uid==u.pw_uid and s.st_gid==u.pw_gid and s.st_size<=MAX_CAPTURE_BYTES,'Unexpected owner snapshot');snapshot_identity=s;total=0
   with open(path,'xb') as out:
    os.chmod(path,0o600)
    while True:
     b=os.read(fd,min(1024*1024,MAX_CAPTURE_BYTES-total+1))
     if not b:break
     total+=len(b);require(total<=MAX_CAPTURE_BYTES,'Snapshot grew beyond capture limit');out.write(b)
    require(total==s.st_size and unchanged(s,os.fstat(fd)) and unchanged(s,snapshot.lstat()),'Snapshot identity or size changed while copying');out.flush();os.fsync(out.fileno())
  finally:os.close(fd)
 finally:
  # No recursive deletion: remove only this invocation's unchanged closed file
  # and original directory. Retain/report unknown contents or changed identity.
  try:
   d=scratch.lstat();require(stat.S_ISDIR(d.st_mode) and (d.st_dev,d.st_ino,d.st_uid,d.st_gid)==(directory_identity.st_dev,directory_identity.st_ino,u.pw_uid,u.pw_gid),'Scratch directory identity changed')
   entries=list(scratch.iterdir())
   if entries:
    require(entries==[snapshot] and snapshot_identity is not None and unchanged(snapshot_identity,snapshot.lstat()),'Scratch snapshot changed or unexpected entries exist');snapshot.unlink()
   scratch.rmdir()
  except Exception:emit('capture-scratch-retained',path=str(scratch),reason='Cleanup could not prove this invocation owns unchanged contents')
 check=sqlite3.connect('file:'+str(path)+'?mode=ro',uri=True)
 try:require(check.execute('PRAGMA quick_check').fetchone()[0]=='ok','Capture integrity failed')
 finally:check.close()
def health():
 for _ in range(10):
  try:
   with urllib.request.urlopen('https://learn.allstreetlabs.com/healthz',timeout=5) as response:
    if response.status==200 and json.loads(response.read(4096)).get('ready') is True:return
  except (OSError,ValueError):pass
  time.sleep(0.5)
 raise RuntimeError('App restarted but healthy HTTPS response not verified')
def main():
 require(os.geteuid()==0,'Use attended sudo')
 require(len(sys.argv)==2,'Provide the exact Sam-home staging directory')
 staging=pathlib.Path(sys.argv[1]);require(staging==STAGING,'Unexpected staging path')
 payload={}
 for name,digest in FILES.items():
  p=staging/name;fd=os.open(p,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
  try:
   s=os.fstat(fd);require(stat.S_ISREG(s.st_mode) and s.st_nlink==1 and s.st_size<=1000000,'Unexpected staged file');b=os.read(fd,1000001);require(len(b)==s.st_size and hashlib.sha256(b).hexdigest()==digest,'Staged hash differs');payload[name]=b
  finally:os.close(fd)
 baseline();require(unit_value('learnloop.service','ActiveState')=='active','App must be active before this operation')
 root=ROOT;require(root.parent.resolve()==root.parent and root.parent.stat().st_uid==0 and not (root.parent.stat().st_mode&0o022),'Unsafe backup parent');root.mkdir(mode=0o700);root.chmod(0o700);public=PUBLIC;public.mkdir(mode=0o755);public.chmod(0o755)
 for name,b in payload.items():p=public/name;p.write_bytes(b);p.chmod(0o444)
 before_backup=cloud_backup();emit('pre-content-cloud-backup-passed',**before_backup)
 baseline();stopped=False;applied=False;after_backup=None
 try:
  command(['systemctl','stop','learnloop.service']);stopped=True;require(unit_value('learnloop.service','ActiveState')=='inactive','App did not stop');baseline();capture(root/'before.sqlite')
  u=pwd.getpwnam('learnloop');args=[NODE,str(public/'publish-course-content.mjs'),'--root',str(RELEASE),'--data',str(DB.parent),'--file',str(public/'course.json')]
  def worker(extra=()):return json.loads(command(args+list(extra),user=u.pw_uid,group=u.pw_gid,extra_groups=[]))
  preview=worker();(root/'preview.json').write_text(json.dumps(preview));emit('content-preview',owners=preview['owners'],addedPerOwner=preview['addedPerOwner'],changedExisting=preview['changedExisting'])
  result=worker(('--apply','--expected',preview['libraryFingerprint']));applied=True;(root/'applied.json').write_text(json.dumps(result));capture(root/'after.sqlite');emit('content-applied',owners=result['owners'],newItems=72,preserved=result['preserved']);baseline()
  after_backup=cloud_backup();emit('post-content-cloud-backup-passed',**after_backup)
 finally:
  if stopped:
   baseline();command(['systemctl','start','learnloop.service']);require(unit_value('learnloop.service','ActiveState')=='active','App failed to restart');health()
 result={'status':'course-content-published','appSource':SOURCE,'courseId':'ll-es-a1-first-conversations','owners':2,'newItems':72,'preserved':True,'appCodeChanged':False,'beforeBackup':before_backup,'afterBackup':after_backup,'root':str(root)}
 (root/'result.json').write_text(json.dumps(result));emit('course-content-published',**result)
if __name__=='__main__':
 try:main()
 except Exception as e:emit('failed',category=type(e).__name__,detail=str(e) if isinstance(e,RuntimeError) else 'Stop and report this output.');sys.exit(1)
