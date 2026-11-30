#!/usr/bin/env python3
"""Attended capture-only diagnosis; no backup-helper replacement or cloud access."""
import hashlib,json,os,pathlib,re,socket,stat,subprocess,sys,traceback,uuid

BASE_SHA='3f2a45f8c34078f7ee953eba5775ad4274cbbcdcac0da62beac1239dbcf3ccd6'
CADDY_SHA='6ff570e50e26c9ef9a53803c5a9194ccf2d08c4b662a0dc3e1399906f72486c7'
ADAPTER='/usr/local/libexec/learnloop-backup.py'
ADAPTER_SHA='a839c97e69a6e1f8439191e9040b2238c63502ddb3543e7328dc2dea6e614f29'
DROPIN=bytes.fromhex('2320524556494557204f4e4c592e20496e7374616c6c206f6e6c79207769746820617070726f766564204c6561726e4c6f6f70206261636b757020726f6c6c6f75742e0a23204578697374696e672048512070617468732c2072756e74696d65206469726563746f72792c207363686564756c6520616e6420726574656e74696f6e2072656d61696e20756e6368616e6765642e0a5b536572766963655d0a232053514c697465277320646174612d6f776e657220636170747572652063726561746573206f6e6c792070726976617465207363726174636820616e6420697473206f776e2057414c2066696c65732e0a52656164577269746550617468733d2f7661722f6c69622f6c6561726e6c6f6f700a')
DROPIN_SHA='8c2f2d55c22a2bbc65df2d928133a5136e1f17f21f4aca9c9afdfd3fecdf5504'


def child_source(adapter,adapter_sha,runtime):
    prefix='ADAPTER='+repr(str(adapter))+'\nADAPTER_SHA='+repr(adapter_sha)+'\nRUNTIME='+repr(str(runtime))+'\nDROPIN='+repr(DROPIN)+'\n'
    return prefix+'''import contextlib,hashlib,io,json,os,pathlib,subprocess,sys,traceback
os.umask(0o077)
root=pathlib.Path(RUNTIME)
phase="load-adapter"
try:
 data=pathlib.Path(ADAPTER).read_bytes()
 if hashlib.sha256(data).hexdigest()!=ADAPTER_SHA:raise ValueError("Changed adapter")
 namespace={"__name__":"learnloop_capture_probe","__file__":ADAPTER}
 exec(compile(data,ADAPTER,"exec"),namespace)
 phase="diagnostic-dropin-surrogate"
 surrogate=root/"reviewed-learnloop.conf"
 with surrogate.open("xb") as target:target.write(DROPIN)
 surrogate.chmod(0o644)
 # The actual drop-in was removed on rollback. Substitute only its path in
 # this in-memory namespace; exact bytes, same root ownership and file mode.
 namespace["BACKUP_DROPIN"]=surrogate
 phase="verify-data-owner-launch"
 account=namespace["learner_account"]()
 if account.pw_uid==0:raise ValueError("Unexpected root capture identity")
 identity_code="import json,os,pathlib; print(json.dumps(dict(uid=os.geteuid(),gid=os.getegid(),groups=os.getgroups(),caps={k:v.strip() for x in pathlib.Path('/proc/self/status').read_text().splitlines() if ':' in x for k,v in [x.split(':',1)] if k in ('CapEff','CapAmb','NoNewPrivs')})))"
 identity=json.loads(subprocess.run([sys.executable,"-I","-B","-c",identity_code],user=account.pw_uid,group=account.pw_gid,extra_groups=[],capture_output=True,check=True,timeout=15).stdout)
 if (identity["uid"]!=account.pw_uid or identity["gid"]!=account.pw_gid or identity["groups"]
     or int(identity["caps"]["CapEff"],16) or int(identity["caps"]["CapAmb"],16)
     or identity["caps"]["NoNewPrivs"]!="1"):raise ValueError("Capture child retained unexpected privileges")
 phase="capture-only"
 with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
  namespace["capture"](root/"capture")
 phase="verify-sidecar-owner"
 for suffix in ("-wal","-shm"):
  sidecar=pathlib.Path(str(namespace["DATA"])+suffix)
  if sidecar.is_symlink() or (sidecar.exists() and sidecar.stat().st_uid!=account.pw_uid):raise ValueError("Unexpected SQLite sidecar owner")
 report={"schema":"learnloop.capture-probe/1","status":"capture-passed","phase":phase,"dataOwnerLaunch":identity,"sidecarOwnerVerified":True}
except BaseException as error:
 report={"schema":"learnloop.capture-probe/1","status":"capture-failed","phase":phase,
         "category":type(error).__name__,"errno":getattr(error,"errno",None),
         "frames":[{"file":pathlib.Path(f.filename).name,"line":f.lineno,"function":f.name}
                   for f in traceback.extract_tb(error.__traceback__)]}
report["process"]={"euid":os.geteuid(),"restrictions":{k:v.strip() for line in pathlib.Path("/proc/self/status").read_text().splitlines() if ":" in line for k,v in [line.split(":",1)] if k in ("CapEff","CapPrm","CapBnd","NoNewPrivs","Seccomp")}}
print(json.dumps(report),flush=True)
'''


def props(runtime,data='/var/lib/learnloop'):
    return ['Type=oneshot','User=root','UMask=0077','TimeoutStartSec=150','Nice=10',
            'NoNewPrivileges=yes','AmbientCapabilities=CAP_SETUID','PrivateTmp=yes','PrivateDevices=yes',
            'ProtectSystem=strict','ProtectHome=yes','ProtectKernelTunables=yes',
            'ProtectKernelModules=yes','ProtectControlGroups=yes',
            'RuntimeDirectory='+runtime,'RuntimeDirectoryMode=0700',
            'ReadWritePaths='+data]


def show(unit,prop):
    r=subprocess.run(['systemctl','show',unit,'-p',prop,'--value'],capture_output=True,text=True,timeout=15,check=True)
    return r.stdout.strip()


def trusted(path,sha,mode):
    path=pathlib.Path(path)
    assert path.resolve(strict=True)==path and path.is_file(), 'Unexpected protected source'
    for entry in (path,*path.parents):
        info=entry.stat()
        assert info.st_uid==0 and not info.st_mode&0o022, 'Untrusted source ownership'
    assert stat.S_IMODE(path.stat().st_mode)==mode, 'Changed source mode'
    assert hashlib.sha256(path.read_bytes()).hexdigest()==sha, 'Changed protected bytes'


def main():
    assert os.geteuid()==0 and socket.gethostname().split('.')[0]=='asl-hq', 'Expected root on HQ'
    trusted('/usr/local/libexec/asl-hq-scheduled-backup.py',BASE_SHA,0o600)
    trusted('/etc/caddy/Caddyfile',CADDY_SHA,0o644)
    trusted(ADAPTER,ADAPTER_SHA,0o644)
    assert hashlib.sha256(DROPIN).hexdigest()==DROPIN_SHA, 'Changed surrogate bytes'
    assert not os.path.lexists('/etc/systemd/system/asl-hq-encrypted-backup.service.d/learnloop.conf'), 'Actual drop-in present'
    assert show('learnloop.service','ActiveState')=='inactive', 'LearnLoop must remain stopped'
    assert show('learnloop.service','UnitFileState')=='disabled', 'LearnLoop must remain disabled'
    backup='asl-hq-encrypted-backup.service'
    assert show(backup,'ActiveState')=='inactive' and show(backup,'Result')=='success', 'Original backup is not healthy/inactive'
    for key,expected in {'User':'root','UMask':'0077','NoNewPrivileges':'yes','PrivateTmp':'yes','PrivateDevices':'yes','ProtectSystem':'strict','ProtectHome':'yes','ProtectKernelTunables':'yes','ProtectKernelModules':'yes','ProtectControlGroups':'yes','PrivateUsers':'no','MemoryDenyWriteExecute':'no','ReadWritePaths':'','AmbientCapabilities':''}.items():
        assert show(backup,key)==expected, 'Backup sandbox changed: '+key
    runtime='learnloop-capture-probe-'+uuid.uuid4().hex[:12]
    unit=runtime+'.service'
    argv=['systemd-run','--quiet','--wait','--pipe','--collect','--unit='+unit]
    for prop in props(runtime):argv.extend(['-p',prop])
    argv.extend(['/usr/bin/python3','-I','-B','-c',child_source(ADAPTER,ADAPTER_SHA,'/run/'+runtime)])
    try:
        result=subprocess.run(argv,capture_output=True,text=True,timeout=175)
    except subprocess.TimeoutExpired:
        print(json.dumps({'event':'probe-timeout','unit':unit,'doNotRetry':True}),flush=True)
        return 1
    reports=[]
    for line in result.stdout.splitlines():
        try:
            record=json.loads(line)
            if record.get('schema')=='learnloop.capture-probe/1':reports.append(record)
        except (ValueError,AttributeError):pass
    # Never echo raw systemd stderr, config, SQL, exception text or locals.
    print(json.dumps({'event':'capture-only-diagnostic','unit':unit,
                      'serviceExit':result.returncode,'reports':reports,'temporarySetuidRetention':True,
                      'runtimeRemoved':not pathlib.Path('/run',runtime).exists(),
                      'sharedHelperUnchanged':hashlib.sha256(pathlib.Path('/usr/local/libexec/asl-hq-scheduled-backup.py').read_bytes()).hexdigest()==BASE_SHA}),flush=True)
    return 0 if result.returncode==0 and len(reports)==1 and reports[0].get("status")=="capture-passed" else 1


if __name__=='__main__':
    try:sys.exit(main())
    except Exception as error:
        print(json.dumps({'event':'probe-preflight-failed','category':type(error).__name__}),flush=True)
        sys.exit(1)
