#!/usr/bin/env python3
"""Attended, hash-pinned LearnLoop first rollout. Requires Sam's deployment approval."""
import argparse,hashlib,importlib.util,json,os,pathlib,platform,pwd,re,shutil,socket,sqlite3,stat,subprocess,sys,tarfile,tempfile,time,urllib.request,urllib.error
from contextlib import closing

ROOT=pathlib.Path(__file__).resolve().parent
SOURCE="1ff42455a178164cc72eca59a561df735f583bbf"
APP_SHA="dc7d7692792c611099ba61916011925cae6d9ba76f6d74ea3cfc44b9efcd9df1"
NODE_ARCHIVE_SHA="4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb"
NODE_SHA="a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01"
CADDY_BASE="6ff570e50e26c9ef9a53803c5a9194ccf2d08c4b662a0dc3e1399906f72486c7"
HELPER_BASE="3f2a45f8c34078f7ee953eba5775ad4274cbbcdcac0da62beac1239dbcf3ccd6"
HELPER_NEW="fec942595cca9588a240ed31782f7463ce4d39b494b51a039dca9b6dba9544f6"
ADAPTER_SHA="a839c97e69a6e1f8439191e9040b2238c63502ddb3543e7328dc2dea6e614f29"
DROPIN_SHA="8c2f2d55c22a2bbc65df2d928133a5136e1f17f21f4aca9c9afdfd3fecdf5504"
CADDY=pathlib.Path("/etc/caddy/Caddyfile")
HELPER=pathlib.Path("/usr/local/libexec/asl-hq-scheduled-backup.py")
ADAPTER=pathlib.Path("/usr/local/libexec/learnloop-backup.py")
DROPIN=pathlib.Path("/etc/systemd/system/asl-hq-encrypted-backup.service.d/learnloop.conf")
UNIT=pathlib.Path("/etc/systemd/system/learnloop.service")
BASE=pathlib.Path("/opt/learnloop")
RELEASE=BASE/"releases"/SOURCE
NODE=BASE/"runtime/node24/bin/node"
DATA=pathlib.Path("/var/lib/learnloop")
CONFIG=pathlib.Path("/etc/learnloop")
ORIGIN="https://learn.allstreetlabs.com"
step="startup"
PRIVATE_PATHS=("/proc","/opt/agentichq","/etc/asl-hq-backup","/var/lib/agentichq-hq-sqlite","/var/lib/agentichq-connector-sqlite")

def emit(event,**values):
 print(json.dumps({"event":event,**values}),flush=True)

def sha(path):
 with pathlib.Path(path).open("rb") as f:return hashlib.file_digest(f,"sha256").hexdigest()

def run(argv,*,input=None,env=None,timeout=90,cwd=None,user=None,group=None):
 options={}
 if user is not None:options.update(user=user,group=group,extra_groups=[])
 r=subprocess.run([str(a) for a in argv],input=input,env=env,cwd=cwd,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=timeout,**options)
 if r.returncode:
  # Diagnostics stay root-private, never echoed with credentials or OAuth parameters.
  with (ROOT/"operator-diagnostics.log").open("ab") as f:f.write((step+"\n").encode()+r.stdout+r.stderr+b"\n")
  raise RuntimeError("Command failed; protected operator diagnostics retained")
 return r.stdout

def state(unit):
 return subprocess.run(["systemctl","is-active",unit],capture_output=True,text=True,timeout=10).stdout.strip()

def write(path,data,mode=0o600):
 path=pathlib.Path(path)
 with path.open("xb") as f:f.write(data)
 path.chmod(mode)

def verified(path,digest):
 if sha(path)!=digest:raise ValueError("Reviewed bytes changed: "+pathlib.Path(path).name)

def load(path,name):
 # Compile root-owned protected bytes; do not write bytecode beside operator files.
 namespace={"__name__":name,"__file__":str(path)}
 exec(compile(path.read_bytes(),str(path),"exec"),namespace)
 return namespace

def manifest():
 p=ROOT/"deployment-manifest.json"
 m=json.loads(p.read_text())
 if m.get("schema")!="learnloop.attended-rollout/1" or not re.fullmatch(r"deploy-[0-9]{8}T[0-9]{6}Z",m.get("runId","")):raise ValueError("Invalid rollout receipt")
 for name,digest in m["files"].items():
  if pathlib.PurePosixPath(name).name!=name or not re.fullmatch(r"[a-f0-9]{64}",digest):raise ValueError("Invalid staged entry")
  p=ROOT/name
  if p.is_symlink() or not p.is_file() or p.stat().st_uid:raise ValueError("Unprotected staged input")
  verified(p,digest)
 return m

def common():
 if os.geteuid()!=0 or socket.gethostname().split(".")[0]!="asl-hq" or platform.machine()!="x86_64":raise ValueError("Expected root on pinned asl-hq x86_64")
 os.umask(0o077)
 for p in (ROOT,*ROOT.parents):
  s=p.stat()
  if p.resolve(strict=True)!=p or s.st_uid or s.st_mode&0o022:raise ValueError("Unprotected operator path")
 return manifest()

def atomic_copy(source,target,expected,mode):
 verified(target,expected)
 candidate=target.with_name("."+target.name+".learnloop-"+str(os.getpid()))
 if candidate.exists():raise ValueError("Unexpected staged target")
 write(candidate,pathlib.Path(source).read_bytes(),mode)
 shutil.copystat(target,candidate)
 info=target.stat();os.chown(candidate,info.st_uid,info.st_gid)
 verified(target,expected)
 os.replace(candidate,target)

def check_backup_boundary(text):
 properties=dict(line.split("=",1) for line in text.splitlines() if "=" in line)
 if properties.get("ReadWritePaths")!="/var/lib/learnloop" or properties.get("ProtectSystem")!="strict":
  raise ValueError("Backup effective boundary differs")


def table_counts(database):
 with closing(sqlite3.connect(database.as_uri()+"?mode=ro&immutable=1",uri=True)) as db:
  return {name:db.execute("SELECT count(*) FROM "+name).fetchone()[0] for name in ["users","items","sources","item_revisions","review_events","progress","accepted_actions"]}

def extract_app():
 RELEASE.mkdir(parents=True,mode=0o755)
 with tarfile.open(ROOT/"learnloop-app.tar.gz") as archive:
  for member in archive.getmembers():
   p=pathlib.PurePosixPath(member.name)
   if p.is_absolute() or ".." in p.parts or member.issym() or member.islnk() or not(member.isdir() or member.isfile()):raise ValueError("Unsafe app archive")
   target=RELEASE.joinpath(*p.parts)
   if member.isdir():target.mkdir(parents=True,exist_ok=True,mode=0o755);target.chmod(0o755)
   else:
    target.parent.mkdir(parents=True,exist_ok=True,mode=0o755)
    with archive.extractfile(member) as source,target.open("xb") as dest:shutil.copyfileobj(source,dest)
    target.chmod(0o644)
 for directory in [RELEASE,*[p for p in RELEASE.rglob("*") if p.is_dir()],BASE,BASE/"releases",BASE/"runtime",BASE/"runtime/node24",BASE/"runtime/node24/bin"]:
  directory.mkdir(parents=True,exist_ok=True,mode=0o755);directory.chmod(0o755)
 with tarfile.open(ROOT/"node24.tar.xz") as archive:
  for name,destination,mode in [("bin/node",NODE,0o755),("LICENSE",BASE/"runtime/node24/LICENSE",0o644)]:
   member=archive.getmember("node-v24.22.3-linux-x64/"+name)
   if not member.isfile():raise ValueError("Unexpected runtime archive")
   with archive.extractfile(member) as source,destination.open("xb") as target:shutil.copyfileobj(source,target)
   destination.chmod(mode)
 verified(NODE,NODE_SHA)
 lines=(RELEASE/"SHA256SUMS").read_text().splitlines()
 if len(lines)!=119:raise ValueError("Incomplete app receipt")
 for line in lines:
  digest,name=line.split("  ",1)
  p=pathlib.PurePosixPath(name)
  if p.is_absolute() or ".." in p.parts:raise ValueError("Unsafe app manifest")
  verified(RELEASE/name,digest)
 (BASE/"current").symlink_to(RELEASE,target_is_directory=True)

def health():
 req=urllib.request.Request("http://127.0.0.1:8830/healthz",headers={"Host":"learn.allstreetlabs.com","X-Forwarded-Proto":"https","X-Forwarded-For":"127.0.0.1"})
 with urllib.request.urlopen(req,timeout=5) as r:
  if r.status!=200 or json.loads(r.read())!={"ready":True}:raise ValueError("Unexpected hosted health")
 for route,expected in [("/api/state",401),("/api/profiles",404)]:
  req=urllib.request.Request("http://127.0.0.1:8830"+route,headers={"Host":"learn.allstreetlabs.com","X-Forwarded-Proto":"https","X-Forwarded-For":"127.0.0.1"})
  try:
   with urllib.request.urlopen(req,timeout=5) as r:code=r.status
  except urllib.error.HTTPError as e:code=e.code
  if code!=expected:raise ValueError("Hosted private admission failed")

def recover_from_cloud(snapshot,m):
 global step
 step="independent-cloud-retrieval"
 # Operator-only root credentials; no backup key is given to LearnLoop or sent off host.
 credentials=pathlib.Path("/etc/asl-hq-backup/credentials.json")
 if credentials.is_symlink() or credentials.stat().st_uid or stat.S_IMODE(credentials.stat().st_mode)!=0o600:raise ValueError("Unexpected backup credential permissions")
 config=json.loads(credentials.read_text())
 helper=load(HELPER,"reviewed_hq_backup")
 if config["repository"]!=helper["REPO"]:raise ValueError("Backup destination differs")
 password=ROOT/".restic-retrieval-password"
 write(password,config["restic_password"].encode())
 env={"PATH":"/usr/sbin:/usr/bin:/sbin:/bin","HOME":str(ROOT),"LC_ALL":"C.UTF-8",
      "RESTIC_PASSWORD_FILE":str(password),"AWS_ACCESS_KEY_ID":config["key_id"],
      "AWS_SECRET_ACCESS_KEY":config["application_key"],"AWS_DEFAULT_REGION":config["region"]}
 def restic(*args):return run(["/usr/bin/restic","--cache-dir","/var/cache/asl-hq-backup","-r",helper["REPO"],*args],env=env,timeout=650)
 try:
  selected=json.loads(restic("snapshots","--json",snapshot))
  if len(selected)!=1 or selected[0].get("id")!=snapshot or selected[0].get("hostname")!="asl-hq" or selected[0].get("paths")!=["/run/agentichq-backup/capture"] or helper["TAG"] not in selected[0].get("tags",[]):raise ValueError("Unexpected backup recovery point")
  helper["check_restore_space"](json.loads(restic("stats","--json","--mode","restore-size",snapshot)),shutil.disk_usage(ROOT).free)
  target=ROOT/"retrieved-from-b2";target.mkdir(mode=0o700)
  restic("restore",snapshot,"--target",str(target))
  restored=target/"run/agentichq-backup/capture"
  receipt=json.loads((restored/"manifest.json").read_text())
  if receipt.get("version")!=1 or receipt.get("host")!="asl-hq" or receipt.get("learnloop_capture")!=1 or receipt["sha256"]!=helper["inventory"](restored):raise ValueError("Retrieved combined scope or hashes failed")
  helper["check_databases"](restored)
  extension=load(ADAPTER,"reviewed_learnloop_backup")
  extension["verify"](restored/"learnloop")
  # Export ONLY LearnLoop's verified retrieved subtree to D, encrypted to D's public key.
  source=restored/"learnloop"
  entries={}
  import base64
  for file in source.rglob("*"):
   if file.is_file():
    if file.is_symlink() or file.stat().st_size>256*1024**2:raise ValueError("Unexpected off-host test export")
    entries[file.relative_to(source).as_posix()]=base64.b64encode(file.read_bytes()).decode()
  payload=json.dumps({"schema":"learnloop.recovery-export/1","snapshot":snapshot,"files":entries}).encode()
  output=ROOT/"recovery-export.enc"
  run([NODE,ROOT/"encrypt-recovery.mjs",ROOT/"recovery-public.pem",output],input=payload,env={"PATH":"/usr/bin:/bin","HOME":str(ROOT)},timeout=60)
  checkpoint=json.loads((source/"checkpoint/manifest.json").read_text())
  return {"snapshot":snapshot,"checkpointSha256":checkpoint["files"][0]["sha256"],"encryptedExportSha256":sha(output),"combinedVerification":"passed"}
 finally:
  password.unlink(missing_ok=True)

def share_file(m,name):
 stage=pathlib.Path("/home/sam")/("learnloop-"+m["runId"])
 fd=os.open(stage,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
 try:
  dest=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=fd)
  with os.fdopen(dest,"wb") as stream:
   os.fchown(stream.fileno(),pwd.getpwnam("sam").pw_uid,pwd.getpwnam("sam").pw_gid)
   with (ROOT/name).open("rb") as source:shutil.copyfileobj(source,stream)
 finally:os.close(fd)

def isolated_unit_bytes(pin_entry=True):
 original=(RELEASE/"deploy/asl-hq/learnloop.service").read_bytes()
 marker=b"\n[Install]"
 if original.count(marker)!=1:raise ValueError("Unexpected reviewed unit template")
 restriction=("\nInaccessiblePaths="+" ".join(PRIVATE_PATHS)+"\n").encode()
 body=original.replace(marker,restriction+marker)
 if pin_entry:
  prefix=b"/opt/learnloop/current"
  if body.count(prefix)!=3:raise ValueError("Unexpected unit entry-point template")
  body=body.replace(prefix,str(RELEASE).encode())
 return body


def record_owned_unit():
 write(ROOT/"created-unit-v3.json",(json.dumps({"schema":"learnloop.created-unit/3","sha256":sha(UNIT)})+"\n").encode())


def owned_unit_matches():
 if not (ROOT/"created-unit").exists() or not UNIT.exists():return False
 latest=ROOT/"created-unit-v3.json"
 if latest.exists():
  record=json.loads(latest.read_text())
  return record.get("schema")=="learnloop.created-unit/3" and record.get("sha256")==sha(UNIT)
 receipt=ROOT/"created-unit-v2.json"
 if receipt.exists():
  record=json.loads(receipt.read_text())
  return record.get("schema")=="learnloop.created-unit/2" and record.get("sha256")==sha(UNIT)
 return sha(UNIT)==sha(RELEASE/"deploy/asl-hq/learnloop.service")


def verify_private_unit():
 global step
 step="verify-live-service-namespace"
 account=pwd.getpwnam("learnloop")
 keys=["User","Group","MemoryMax","CPUQuotaPerSecUSec","ProtectSystem","ReadWritePaths","NoNewPrivileges","ProtectHome","InaccessiblePaths","MainPID"]
 args=["systemctl","show","learnloop.service"]
 for key in keys:args.extend(["-p",key])
 props=dict(line.split("=",1) for line in run(args).decode().splitlines() if "=" in line)
 expected={"User":"learnloop","Group":"learnloop","MemoryMax":"536870912","CPUQuotaPerSecUSec":"500ms","ProtectSystem":"strict","ReadWritePaths":"/var/lib/learnloop","NoNewPrivileges":"yes","ProtectHome":"yes"}
 if any(props.get(k)!=v for k,v in expected.items()) or set(props.get("InaccessiblePaths","").split())!=set(PRIVATE_PATHS):raise ValueError("App unit boundary differs")
 pid=int(props.get("MainPID","0"))
 if pid<=1:raise ValueError("Expected active LearnLoop process")
 command=["/usr/bin/nsenter","--target",str(pid),"--mount","--setuid",str(account.pw_uid),"--setgid",str(account.pw_gid),"--"]
 if run(command+["/usr/bin/id","-u"]).decode().strip()!=str(account.pw_uid):raise ValueError("Namespace test UID differs")
 if set(run(command+["/usr/bin/id","-G"]).decode().split())!={str(account.pw_gid)}:raise ValueError("Namespace test groups differ")
 def readable(path):
  result=subprocess.run(command+["/usr/bin/test","-r",str(path)],capture_output=True,timeout=10)
  if result.returncode not in (0,1):raise RuntimeError("Service namespace probe failed")
  return result.returncode==0
 for protected in ["/proc/1/status","/etc/asl-hq-backup/credentials.json","/opt/agentichq/app/.env","/var/lib/agentichq-hq-sqlite/dev.db","/var/lib/agentichq-connector-sqlite/product-pilot-v1.db"]:
  if readable(protected):raise ValueError("Service namespace exposes unrelated private state")
 for allowed in [DATA/"learnloop.sqlite",RELEASE/"server.mjs"]:
  if not readable(allowed):raise ValueError("Service namespace blocks required app state")
 if run(["systemctl","show","learnloop.service","-p","MainPID","--value"]).decode().strip()!=str(pid):raise ValueError("App restarted during namespace verification")
 emit("service-isolation-passed",unitSha256=sha(UNIT),procHidden=True,privatePathsDenied=True)


def install(m):
 global step
 step="protected-preflight"
 verified(CADDY,CADDY_BASE);verified(HELPER,HELPER_BASE)
 if state("asl-hq-encrypted-backup.service")!="inactive" or state("asl-hq-encrypted-backup.timer")!="active":raise ValueError("Backup window not clear")
 for path in [BASE,DATA,CONFIG,UNIT,ADAPTER,DROPIN]:
  if os.path.lexists(path):raise ValueError("LearnLoop namespace already exists; preserve it")
 try:pwd.getpwnam("learnloop")
 except KeyError:pass
 else:raise ValueError("LearnLoop account already exists")
 s=socket.socket();s.settimeout(2)
 try:
  if s.connect_ex(("127.0.0.1",8830))==0:raise ValueError("LearnLoop port occupied")
 finally:s.close()
 if shutil.disk_usage("/").free<1024**3:raise ValueError("Insufficient host space")
 for name,digest in [("learnloop-app.tar.gz",APP_SHA),("node24.tar.xz",NODE_ARCHIVE_SHA),("hq-scheduled-backup.py",HELPER_NEW),("learnloop-backup.py",ADAPTER_SHA),("learnloop.conf",DROPIN_SHA)]:verified(ROOT/name,digest)
 checkpoint=json.loads((ROOT/"capture-manifest.json").read_text())
 if checkpoint.get("releaseSha")!=SOURCE or checkpoint.get("schema")!="learnloop.data-checkpoint/1":raise ValueError("Unexpected input checkpoint")
 verified(ROOT/"learnloop.sqlite",checkpoint["files"][0]["sha256"])
 for path,name in [(CADDY,"Caddyfile.before"),(HELPER,"backup-helper.before")]:shutil.copy2(path,ROOT/name);(ROOT/name).chmod(0o600)
 original_counts=table_counts(ROOT/"learnloop.sqlite")
 step="install-dedicated-runtime-and-app"
 emit(step)
 run(["useradd","--system","--user-group","--home-dir",DATA,"--no-create-home","--shell","/usr/sbin/nologin","learnloop"])
 account=pwd.getpwnam("learnloop")
 extract_app()
 CONFIG.mkdir(mode=0o750);CONFIG.chmod(0o750);os.chown(CONFIG,0,account.pw_gid)
 env=json.loads((ROOT/"config.json").read_text())
 required={"NODE_ENV","LEARNLOOP_AUTH_MODE","LEARNLOOP_PUBLIC_ORIGIN","LEARNLOOP_PORT","LEARNLOOP_DATA_DIR","GOOGLE_REDIRECT_URI","GOOGLE_CLIENT_ID","GOOGLE_CLIENT_SECRET","LEARNLOOP_GOOGLE_ACCOUNTS"}
 if set(env)!=required or env["LEARNLOOP_AUTH_MODE"]!="google" or env["LEARNLOOP_PUBLIC_ORIGIN"]!=ORIGIN or env["LEARNLOOP_DATA_DIR"]!=str(DATA) or env["LEARNLOOP_PORT"]!="8830":raise ValueError("Hosted configuration contract differs")
 if any(not isinstance(v,str) or any(ord(c)<32 for c in v) for v in env.values()):raise ValueError("Unsafe environment value")
 content="".join(k+"="+json.dumps(v,ensure_ascii=True)+"\n" for k,v in env.items())
 write(CONFIG/"learnloop.env",content.encode(),0o640);os.chown(CONFIG/"learnloop.env",0,account.pw_gid)
 result=json.loads(run([NODE,RELEASE/"scripts/prepare-recovery.mjs","--source",ROOT/"learnloop.sqlite","--sha256",checkpoint["files"][0]["sha256"],"--destination",DATA],env={"PATH":"/usr/bin:/bin","HOME":str(ROOT),"TMPDIR":str(ROOT)}))
 for path in [DATA,*DATA.rglob("*")]:
  if path.is_symlink():raise ValueError("Unexpected imported state link")
  os.chown(path,account.pw_uid,account.pw_gid);path.chmod(0o700 if path.is_dir() else 0o600)
 if table_counts(DATA/"learnloop.sqlite")!=original_counts:raise ValueError("Learning data comparison failed")
 write(UNIT,isolated_unit_bytes(),0o644)
 write(ROOT/"created-unit",b"This rollout created the LearnLoop unit.\n")
 record_owned_unit()
 run(["systemctl","daemon-reload"])
 run(["systemd-analyze","verify",UNIT],timeout=30)
 run([NODE,RELEASE/"scripts/assert-hosted-ready.mjs"],env=env,user=account.pw_uid,group=account.pw_gid)
 step="verify-private-listener"
 run(["systemctl","start","learnloop.service"],timeout=60)
 for attempt in range(30):
  try:health();break
  except (OSError,ValueError):time.sleep(0.5)
 else:raise ValueError("LearnLoop did not become privately ready")
 verify_private_unit()
 complete_private_installation(m,original_counts)


def complete_private_installation(m,original_counts):
 global step
 account=pwd.getpwnam("learnloop")
 step="install-approved-backup-addition";emit(step)
 if state("asl-hq-encrypted-backup.service")!="inactive":raise ValueError("Backup started during cutover")
 write(ADAPTER,(ROOT/"learnloop-backup.py").read_bytes(),0o644)
 if not DROPIN.parent.exists():
  DROPIN.parent.mkdir(parents=True,mode=0o755);DROPIN.parent.chmod(0o755)
 write(DROPIN,(ROOT/"learnloop.conf").read_bytes(),0o644)
 write(ROOT/"created-dropin",b"This rollout created the backup drop-in.\n")
 atomic_copy(ROOT/"hq-scheduled-backup.py",HELPER,HELPER_BASE,0o600)
 run(["systemctl","daemon-reload"])
 effective=run(["systemctl","show","asl-hq-encrypted-backup.service","-p","ReadWritePaths","-p","ProtectSystem"]).decode()
 check_backup_boundary(effective)
 load(ADAPTER,"reviewed_learnloop_backup")["release_context"]()
 step="combined-encrypted-backup";emit(step)
 run(["systemctl","start","asl-hq-encrypted-backup.service"],timeout=800)
 invocation=run(["systemctl","show","asl-hq-encrypted-backup.service","-p","InvocationID","--value"]).decode().strip()
 if not re.fullmatch(r"[a-f0-9]{32}",invocation):raise ValueError("Backup invocation is ambiguous")
 logs=run(["journalctl","_SYSTEMD_INVOCATION_ID="+invocation,"-o","cat","--no-pager"],timeout=30).decode()
 snapshots=[]
 for line in logs.splitlines():
  try:value=json.loads(line)
  except ValueError:continue
  if value.get("status")=="backup_complete":snapshots.append(value.get("snapshot",""))
 if len(snapshots)!=1 or not re.fullmatch(r"[a-f0-9]{64}",snapshots[0]):raise ValueError("No unique new backup snapshot receipt")
 recovery=recover_from_cloud(snapshots[0],m)
 # Verify the data-owner capture did not leave root-owned runtime files.
 for suffix in ["-wal","-shm"]:
  p=pathlib.Path(str(DATA/"learnloop.sqlite")+suffix)
  if p.exists() and p.stat().st_uid!=account.pw_uid:raise ValueError("Unexpected SQLite sidecar ownership")
 record={"status":"private-install-and-cloud-retrieval-passed","sourceCommit":SOURCE,"counts":original_counts,"requiresOffHostAcceptance":True,**recovery,"root":str(ROOT),"caddyUnchanged":sha(CADDY)==CADDY_BASE,"helperSha256":sha(HELPER),"adapterSha256":sha(ADAPTER),"dropinSha256":sha(DROPIN)}
 write(ROOT/"deployment-result.json",(json.dumps(record,indent=2)+"\n").encode())
 share_file(m,"recovery-export.enc");share_file(m,"deployment-result.json")
 emit("private-install-complete",**record)

def resume(m):
 global step
 step="verify-exact-partial-run"
 if any((ROOT/name).exists() for name in ["deployment-result.json","publication-progress.json","created-unit-v2.json","created-unit-v3.json"]):raise ValueError("Partial state already advanced; inspect before resume")
 verified(CADDY,CADDY_BASE);verified(HELPER,HELPER_BASE);verified(NODE,NODE_SHA)
 if state("learnloop.service")!="inactive" or state("asl-hq-encrypted-backup.service")!="inactive":raise ValueError("Service state is not safe to resume")
 if run(["systemctl","show","learnloop.service","-p","UnitFileState","--value"]).decode().strip()!="disabled":raise ValueError("Unaccepted app must be boot disabled")
 if ADAPTER.exists() or DROPIN.exists() or not owned_unit_matches():raise ValueError("Unexpected partial unit or backup state")
 if UNIT.stat().st_uid or stat.S_IMODE(UNIT.stat().st_mode)!=0o644:raise ValueError("Partial unit permissions differ")
 account=pwd.getpwnam("learnloop")
 if DATA.stat().st_uid!=account.pw_uid or stat.S_IMODE(DATA.stat().st_mode)!=0o700:raise ValueError("Partial data owner differs")
 checkpoint=json.loads((ROOT/"capture-manifest.json").read_text())
 recovery=json.loads((DATA/"recovery-receipt.json").read_text())
 if recovery.get("sourceSha256")!=checkpoint["files"][0]["sha256"] or recovery.get("integrity")!="ok":raise ValueError("Original import receipt differs")
 load(ROOT/"learnloop-backup.py","reviewed_staged_extension")["release_context"]()
 original_counts=table_counts(ROOT/"learnloop.sqlite")
 # Preserve imported data and existing release; change only this run's exact unit.
 candidate=UNIT.with_name(".learnloop-isolation-repair")
 write(candidate,isolated_unit_bytes(),0o644)
 verified(UNIT,sha(RELEASE/"deploy/asl-hq/learnloop.service"))
 os.replace(candidate,UNIT);record_owned_unit()
 run(["systemctl","daemon-reload"])
 run(["systemd-analyze","verify",UNIT],timeout=30)
 step="verify-private-listener"
 run(["systemctl","start","learnloop.service"],timeout=60)
 for attempt in range(30):
  try:health();break
  except (OSError,ValueError):time.sleep(.5)
 else:raise ValueError("Repaired private app did not become ready")
 verify_private_unit()
 write(ROOT/"isolation-repair.json",(json.dumps({"status":"private-unit-repaired","unitSha256":sha(UNIT),"immutableAppSource":SOURCE,"sourceDataReimported":False,"hostWideHQPermissionsChanged":False},indent=2)+"\n").encode())
 complete_private_installation(m,original_counts)


def continue_repaired(m):
 global step
 step="verify-repaired-entrypoint-state"
 if any((ROOT/name).exists() for name in ["deployment-result.json","publication-progress.json","created-unit-v3.json"]):raise ValueError("Private state already advanced; inspect before continuation")
 verified(CADDY,CADDY_BASE);verified(HELPER,HELPER_BASE);verified(NODE,NODE_SHA)
 if state("learnloop.service")!="inactive" or state("asl-hq-encrypted-backup.service")!="inactive" or state("asl-hq-encrypted-backup.timer")!="active":raise ValueError("Service window differs")
 if run(["systemctl","show","learnloop.service","-p","UnitFileState","--value"]).decode().strip()!="disabled":raise ValueError("App must remain boot disabled")
 if ADAPTER.exists() or DROPIN.exists() or not (ROOT/"created-unit-v2.json").exists() or not owned_unit_matches():raise ValueError("Expected exact v2 partial unit")
 old_hash=hashlib.sha256(isolated_unit_bytes(pin_entry=False)).hexdigest()
 verified(UNIT,old_hash)
 account=pwd.getpwnam("learnloop")
 if DATA.stat().st_uid!=account.pw_uid or stat.S_IMODE(DATA.stat().st_mode)!=0o700:raise ValueError("Partial data ownership differs")
 checkpoint=json.loads((ROOT/"capture-manifest.json").read_text())
 imported=json.loads((DATA/"recovery-receipt.json").read_text())
 if imported.get("sourceSha256")!=checkpoint["files"][0]["sha256"] or imported.get("integrity")!="ok":raise ValueError("Original import receipt differs")
 load(ROOT/"learnloop-backup.py","reviewed_staged_extension")["release_context"]()
 candidate=UNIT.with_name(".learnloop-entrypoint-repair")
 write(candidate,isolated_unit_bytes(),0o644)
 verified(UNIT,old_hash);os.replace(candidate,UNIT);record_owned_unit()
 run(["systemctl","daemon-reload"]);run(["systemd-analyze","verify",UNIT],timeout=30)
 step="verify-private-listener"
 run(["systemctl","start","learnloop.service"],timeout=60)
 for attempt in range(40):
  try:health();break
  except (OSError,ValueError):time.sleep(.5)
 else:raise ValueError("Pinned release entry point did not become ready")
 verify_private_unit()
 write(ROOT/"isolation-repair.json",(json.dumps({"status":"namespace-and-entrypoint-repaired","unitSha256":sha(UNIT),"immutableAppSource":SOURCE,"sourceDataReimported":False,"hostWideHQPermissionsChanged":False},indent=2)+"\n").encode())
 complete_private_installation(m,table_counts(ROOT/"learnloop.sqlite"))


def publication_progress(stage,intended_hash):
 payload={"stage":stage,"intendedCaddySha256":intended_hash,"baselineCaddySha256":CADDY_BASE}
 temporary=ROOT/".publication-progress.tmp"
 write(temporary,(json.dumps(payload,indent=2)+"\n").encode())
 os.replace(temporary,ROOT/"publication-progress.json")


def report_publication_state():
 progress=ROOT/"publication-progress.json"
 data=json.loads(progress.read_text()) if progress.exists() else {}
 current=sha(CADDY)
 emit("publication-needs-inspection",stage=data.get("stage","pre-replacement"),
      routeMayBeLive=current!=CADDY_BASE,currentCaddySha256=current,
      intendedCaddySha256=data.get("intendedCaddySha256"),
      appState=state("learnloop.service"),helperSha256=sha(HELPER),
      instruction="Inspect this state before retry; never overwrite a concurrent shared configuration")


def publish(m,args):
 global step
 step="public-route-preflight"
 if (ROOT/"publication-progress.json").exists():raise ValueError("Existing publication checkpoint; inspect before retry")
 record=json.loads((ROOT/"deployment-result.json").read_text())
 if args.verified_snapshot!=record["snapshot"] or args.verified_source_sha!=record["checkpointSha256"]:raise ValueError("Off-host verification attestation differs")
 verified(HELPER,HELPER_NEW);verified(ADAPTER,ADAPTER_SHA);verified(DROPIN,DROPIN_SHA);verified(CADDY,CADDY_BASE)
 health()
 candidate_bytes=CADDY.read_bytes()+b"\n"+b"# BEGIN LearnLoop private pilot\n"+(RELEASE/"deploy/asl-hq/Caddyfile.learnloop").read_bytes()+b"\n# END LearnLoop private pilot\n"
 if b"learn.allstreetlabs.com" in CADDY.read_bytes():raise ValueError("Public route already exists")
 # Match the approved site; raw adaptation output stays private.
 run(["/usr/bin/caddy","adapt","--config","-","--adapter","caddyfile"],input=candidate_bytes,cwd="/etc/caddy",timeout=30)
 candidate=CADDY.with_name(".learnloop-candidate-"+m["runId"])
 write(candidate,candidate_bytes,0o600)
 try:
  run(["/usr/bin/caddy","validate","--config",candidate,"--adapter","caddyfile"],cwd="/etc/caddy",timeout=60)
  shutil.copystat(CADDY,candidate)
  verified(CADDY,CADDY_BASE)
  new_sha=sha(candidate)
  publication_progress("candidate-validated",new_sha)
  os.replace(candidate,CADDY)
  publication_progress("configuration-replaced",new_sha)
  try:run(["systemctl","reload","caddy.service"],timeout=60)
  except Exception:
   if sha(CADDY)==new_sha:
    rollback=CADDY.with_name(".learnloop-rollback-"+m["runId"])
    shutil.copy2(ROOT/"Caddyfile.before",rollback);rollback.chmod(0o644)
    os.replace(rollback,CADDY)
    run(["systemctl","reload","caddy.service"],timeout=60)
    publication_progress("rolled-back-after-reload-failure",new_sha)
   raise
  publication_progress("route-reloaded",new_sha)
  run(["systemctl","enable","learnloop.service"],timeout=30)
  publication_progress("boot-enabled",new_sha)
  write(ROOT/"public-route-receipt.json",(json.dumps({"status":"route-reloaded-public-acceptance-pending","snapshot":record["snapshot"],"caddySha256":sha(CADDY),"helperSha256":sha(HELPER),"sourceCommit":SOURCE},indent=2)+"\n").encode())
  publication_progress("public-receipt-written",new_sha)
  emit("route-reloaded",caddySha256=sha(CADDY),helperSha256=sha(HELPER),publicAcceptancePending=True)
 finally:
  if candidate.exists():candidate.unlink()

def contain_failure():
 # Preserve all app state. Before public routing, stop the unaccepted app only.
 # If our exact helper is installed, restore HQ-only backup scope rather than
 # silently leaving the existing combined job broken.
 if (ROOT/"public-route-receipt.json").exists():return
 if state("asl-hq-encrypted-backup.service") not in {"inactive","failed"}:
  emit("containment-deferred",reason="Backup unit may still be running; inspect before any retry or rollback")
  return
 changed=False
 if HELPER.exists() and sha(HELPER)==HELPER_NEW and (ROOT/"backup-helper.before").exists():
  atomic_copy(ROOT/"backup-helper.before",HELPER,HELPER_NEW,0o600);changed=True
 if ((ROOT/"created-dropin").exists() and HELPER.exists() and sha(HELPER)==HELPER_BASE
     and DROPIN.exists() and sha(DROPIN)==DROPIN_SHA):
  DROPIN.unlink();changed=True
 if changed:
  run(["systemctl","daemon-reload"])
  emit("backup-addition-rolled-back",learnloopRecoveryReady=False,hqOnlyScope=True)
 if owned_unit_matches():run(["systemctl","disable","--now","learnloop.service"],timeout=30)

if __name__=="__main__":
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument("action",choices=["install","resume","continue-repaired","publish"])
 parser.add_argument("--verified-snapshot")
 parser.add_argument("--verified-source-sha")
 args=parser.parse_args()
 try:
  m=common()
  if args.action=="install":install(m)
  elif args.action=="resume":resume(m)
  elif args.action=="continue-repaired":continue_repaired(m)
  else:publish(m,args)
 except Exception as exc:
  emit("failed",step=step,category=type(exc).__name__,protectedDiagnostics=str(ROOT/"operator-diagnostics.log"))
  if args.action=="publish":
   try:report_publication_state()
   except Exception:emit("publication-state-unreadable",instruction="Route may be live; inspect before retry")
  if args.action in {"install","resume","continue-repaired"}:
   try:contain_failure()
   except Exception as rollback:emit("containment-needs-review",category=type(rollback).__name__)
  sys.exit(1)
