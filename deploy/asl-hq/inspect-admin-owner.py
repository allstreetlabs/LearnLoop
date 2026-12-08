#!/usr/bin/env python3
"""Attended read-only identity check; never emits account/owner/subject values."""
import getpass,hashlib,json,os,pathlib,pwd,re,socket,stat,subprocess,sys,warnings

def trusted_bytes(path,limit):
 path=pathlib.Path(path)
 for p in (path,*path.parents):
  s=p.lstat()
  if p.resolve(strict=True)!=p or s.st_uid or s.st_mode&0o022:raise ValueError('Protected custody differs')
 fd=os.open(path,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
 with os.fdopen(fd,'rb') as f:
  a=os.fstat(f.fileno())
  if not stat.S_ISREG(a.st_mode) or a.st_nlink!=1 or a.st_size>limit:raise ValueError('Protected file differs')
  data=f.read(limit+1);b=os.fstat(f.fileno());c=path.lstat()
  identity=lambda x:(x.st_dev,x.st_ino,x.st_size,x.st_mtime_ns)
  if len(data)!=a.st_size or identity(a)!=identity(b) or identity(b)!=identity(c):raise ValueError('Protected bytes changed')
  return data

def private_selector():
 fd=os.open('/dev/tty',os.O_RDONLY|os.O_NOCTTY)
 try:
  if not os.isatty(fd):raise ValueError('Private terminal required')
 finally:os.close(fd)
 with warnings.catch_warnings():
  warnings.simplefilter('error',getpass.GetPassWarning)
  selected=getpass.getpass('Confirm the selected admin email (hidden): ').strip().lower()
 if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',selected):raise ValueError('Expected selected account')
 selector_sha=hashlib.sha256(('email:'+selected).encode()).hexdigest();del selected
 return selector_sha

def main():
 if os.geteuid()!=0 or len(sys.argv)!=1 or socket.gethostname().split('.')[0]!='asl-hq':raise ValueError('Expected attended HQ root')
 selector_sha=private_selector()
 path=pathlib.Path('/etc/learnloop/learnloop.env')
 for p in (path,*path.parents):
  s=p.lstat()
  if p.resolve(strict=True)!=p or s.st_uid!=0 or s.st_mode&0o022:raise ValueError('Protected path differs')
 if stat.S_IMODE(path.stat().st_mode)!=0o640:raise ValueError('Protected mode differs')
 env_bytes=trusted_bytes(path,65536)
 if hashlib.sha256(env_bytes).hexdigest()!='0cab186950e70155cd9296d3e96722f7b075be10c17b744887c6ac107dac1ea9':raise ValueError('Fresh environment pin differs')
 values={}
 for line in env_bytes.decode().splitlines():
  if not line:continue
  name,raw=line.split('=',1)
  if not re.fullmatch('[A-Z][A-Z0-9_]*',name) or name in values:raise ValueError('Configuration differs')
  values[name]=json.loads(raw)
  if not isinstance(values[name],str):raise ValueError('Configuration type differs')
 release=pathlib.Path('/opt/learnloop/current').resolve(strict=True)
 if release!=pathlib.Path('/opt/learnloop/releases/389491f28ad5dffe7373df4277602b50cc4c37cc'):raise ValueError('Release differs')
 sums=release/'SHA256SUMS'
 sum_bytes=trusted_bytes(sums,65536)
 if hashlib.sha256(sum_bytes).hexdigest()!='9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455':raise ValueError('Release manifest differs')
 entries=sum_bytes.decode().splitlines()
 if len(entries)!=177:raise ValueError('Release scope differs')
 for line in entries:
  digest,name=line.split('  ',1);item=release/name
  if not re.fullmatch('[a-f0-9]{64}',digest) or pathlib.PurePosixPath(name).is_absolute() or '..' in pathlib.PurePosixPath(name).parts:raise ValueError('Manifest path differs')
  for p in (item,*item.parents):
   s=p.lstat()
   if p.resolve(strict=True)!=p or s.st_uid or s.st_mode&0o022:raise ValueError('Release custody differs')
  if hashlib.sha256(trusted_bytes(item,128*1024**2)).hexdigest()!=digest:raise ValueError('Release bytes differ')
 node=pathlib.Path('/opt/learnloop/runtime/node24/bin/node')
 if hashlib.sha256(trusted_bytes(node,128*1024**2)).hexdigest()!='a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01':raise ValueError('Runtime differs')
 account=pwd.getpwnam('learnloop')
 code=r'''
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const digest=x=>createHash('sha256').update(x).digest('hex');
const release='/opt/learnloop/releases/389491f28ad5dffe7373df4277602b50cc4c37cc',selectedDigest=SELECTOR_DIGEST;
const {readConfig}=await import(pathToFileURL(release+'/lib/config.mjs'));
const config=readConfig(process.env),matches=config.accounts.filter(a=>a.selector.startsWith('email:')&&digest(a.selector)===selectedDigest);
if(matches.length!==1)throw Error('No unique invited selector');
const owner=matches[0].ownerId,db=new DatabaseSync('/var/lib/learnloop/learnloop.sqlite',{readOnly:true});
try{
 const users=db.prepare('SELECT id FROM users WHERE id=?').all(owner);
 const identities=db.prepare('SELECT invitation_hash,access_kind,email FROM auth_identities WHERE user_id=?').all(owner);
 const row=identities[0];
 const linked=identities.length===1&&row.invitation_hash===selectedDigest&&row.access_kind==='invited'&&(!row.email||digest('email:'+row.email.toLowerCase())===selectedDigest);
 if(users.length!==1||!linked)throw Error('Identity is not a unique linked invitation');
 console.log(JSON.stringify({schema:'learnloop.admin-owner-inspection/1',configMatches:1,userMatches:1,identityMatches:1,invited:true,selectorLinked:true,ownerSha256:digest(owner),readOnly:true}));
}finally{db.close();}
'''
 allowed={'NODE_ENV','LEARNLOOP_AUTH_MODE','LEARNLOOP_PUBLIC_ORIGIN','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','GOOGLE_REDIRECT_URI','LEARNLOOP_GOOGLE_ACCOUNTS','LEARNLOOP_PUBLIC_SIGNUP','LEARNLOOP_PUBLIC_USER_LIMIT'}
 code=code.replace('SELECTOR_DIGEST',json.dumps(selector_sha))
 if trusted_bytes(path,65536)!=env_bytes or trusted_bytes(sums,65536)!=sum_bytes or pathlib.Path('/opt/learnloop/current').resolve(strict=True)!=release:raise ValueError('Baseline changed before inspection')
 result=subprocess.run([str(node),'--input-type=module','-'],input=code,env={**{k:v for k,v in values.items() if k in allowed},'PATH':'/usr/bin:/bin','HOME':'/var/lib/learnloop','LC_ALL':'C.UTF-8'},user=account.pw_uid,group=account.pw_gid,extra_groups=[],cwd='/',capture_output=True,text=True,timeout=30)
 if result.returncode:raise ValueError('Owner inspection refused')
 report=json.loads(result.stdout)
 expected={'schema':'learnloop.admin-owner-inspection/1','configMatches':1,'userMatches':1,'identityMatches':1,'invited':True,'selectorLinked':True,'readOnly':True}
 if set(report)!=set(expected)|{'ownerSha256'} or any(report[k]!=v or type(report[k])!=type(v) for k,v in expected.items()) or not re.fullmatch('[a-f0-9]{64}',report.get('ownerSha256','')):raise ValueError('Inspection result differs')
 print(json.dumps({**expected,'ownerSha256':report['ownerSha256']}))

if __name__=='__main__':
 try:main()
 except BaseException as error:
  print(json.dumps({'status':'inspection-refused','category':type(error).__name__,'readOnly':True}));sys.exit(1)
