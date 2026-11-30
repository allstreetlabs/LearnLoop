#!/usr/bin/env python3
"""Root bootstrap for an already approved, manifest-pinned user staging directory."""
import hashlib,json,os,pathlib,re,stat,sys
source=pathlib.Path(sys.argv[1]);expected=sys.argv[2]
if os.geteuid()!=0 or not re.fullmatch(r"[a-f0-9]{64}",expected):raise SystemExit("Expected attended root and pinned manifest")
if source.parent!=pathlib.Path("/home/sam") or not re.fullmatch(r"learnloop-deploy-[0-9]{8}T[0-9]{6}Z",source.name):raise SystemExit("Unexpected staging path")
os.umask(0o077)
directory=os.open(source,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
def read(name,limit):
 fd=os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=directory)
 with os.fdopen(fd,"rb",buffering=0) as stream:
  info=os.fstat(stream.fileno())
  if not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or info.st_size>limit:raise ValueError("Unexpected staged file")
  data=stream.read(limit+1)
  if len(data)>limit or len(data)!=info.st_size:raise ValueError("Staged file size differs")
  after=os.fstat(stream.fileno())
  if (info.st_dev,info.st_ino,info.st_size,info.st_mtime_ns)!=(after.st_dev,after.st_ino,after.st_size,after.st_mtime_ns):raise ValueError("Staged file changed")
  return data
try:
 raw=read("deployment-manifest.json",65536)
 if hashlib.sha256(raw).hexdigest()!=expected:raise ValueError("Deployment manifest differs")
 manifest=json.loads(raw)
 run_id=manifest.get("runId","")
 if source.name!="learnloop-"+run_id or not re.fullmatch(r"deploy-[0-9]{8}T[0-9]{6}Z",run_id):raise ValueError("Rollout identity differs")
 names={"learnloop-app.tar.gz","node24.tar.xz","hq-scheduled-backup.py","learnloop-backup.py","learnloop.conf","config.json","learnloop.sqlite","capture-manifest.json","recovery-public.pem","encrypt-recovery.mjs","install-pilot.py"}
 if manifest.get("schema")!="learnloop.attended-rollout/1" or set(manifest["files"])!=names:raise ValueError("Deployment scope differs")
 parent=pathlib.Path("/var/backups/learnloop")
 if not parent.exists():parent.mkdir(mode=0o700)
 for path in (parent,*parent.parents):
  s=path.stat()
  if path.resolve(strict=True)!=path or s.st_uid or s.st_mode&0o022:raise ValueError("Operator directory is not protected")
 destination=parent/run_id;destination.mkdir(mode=0o700)
 for name,digest in manifest["files"].items():
  if not re.fullmatch(r"[a-f0-9]{64}",digest):raise ValueError("Invalid payload digest")
  data=read(name,256*1024**2)
  if hashlib.sha256(data).hexdigest()!=digest:raise ValueError("Payload digest differs: "+name)
  with (destination/name).open("xb") as target:target.write(data)
 with (destination/"deployment-manifest.json").open("xb") as target:target.write(raw)
 print(json.dumps({"event":"root-staging-verified","files":len(names),"root":str(destination)}),flush=True)
finally:os.close(directory)
os.execv("/usr/bin/python3",["/usr/bin/python3","-I","-B",str(destination/"install-pilot.py"),"install"])
