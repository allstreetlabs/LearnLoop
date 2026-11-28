# Attended read-only HQ preflight

Do this before deployment approval. Use Sam's verified SSH terminal to the current IP (never the retired alias). Type the sudo password only in that terminal; do not send it to chat.

```powershell
ssh -F NUL -o StrictHostKeyChecking=yes -o UserKnownHostsFile=C:/Users/studi/.ssh/known_hosts -o IdentitiesOnly=yes -i C:/Users/studi/.ssh/asl_hq_sam sam@162.35.191.47
```

The following parses the in-memory combined Caddy candidate and emits only filtered metadata. It does not install, validate/provision a running app, alter any file, run a backup, read credential values or reload a service. Source/import content and raw subprocess output stay private in memory. A changed base hash is a stop, not permission to overwrite it.

```bash
sudo /usr/bin/python3 -I -B - <<'PY'
import ast,hashlib,json,pathlib,subprocess,sys
p=pathlib.Path('/etc/caddy/Caddyfile');base=p.read_bytes()
expected='6ff570e50e26c9ef9a53803c5a9194ccf2d08c4b662a0dc3e1399906f72486c7'
sha=hashlib.sha256(base).hexdigest();print('Caddy base SHA256:',sha)
if sha!=expected:raise SystemExit('STOP: shared config changed; re-review required')
fragment='''
# BEGIN LearnLoop private pilot
learn.allstreetlabs.com {
    encode zstd gzip
    reverse_proxy 127.0.0.1:8830 {
        header_up X-Forwarded-For {remote_host}
    }
    handle_errors {
        respond "LearnLoop is temporarily unavailable. Please return shortly." {err.status_code}
    }
}
# END LearnLoop private pilot
'''
if b'learn.allstreetlabs.com' in base:raise SystemExit('STOP: LearnLoop route already present')
candidate=base+b'\n'+fragment.encode()
r=subprocess.run(['/usr/bin/caddy','adapt','--config','-','--adapter','caddyfile'],input=candidate,stdout=subprocess.PIPE,stderr=subprocess.PIPE,cwd='/etc/caddy',timeout=20)
print('Combined candidate parse passed:',r.returncode==0)
if r.returncode:raise SystemExit('STOP: protected candidate parse failed; raw output retained private')
parsed=json.loads(r.stdout);print('Candidate SHA256:',hashlib.sha256(candidate).hexdigest())
for name,server in parsed.get('apps',{}).get('http',{}).get('servers',{}).items():
 print('HTTP server:',name,'access log config present:',bool(server.get('logs')))
helper=pathlib.Path('/usr/local/libexec/asl-hq-scheduled-backup.py')
source=helper.read_bytes();print('Backup helper SHA256:',hashlib.sha256(source).hexdigest())
for node in ast.parse(source).body:
 if not isinstance(node,ast.Assign):continue
 names={n.id for n in node.targets if isinstance(n,ast.Name)}
 if names.intersection({'DATABASES','CONFIG','POLICY'}):
  for item in ast.walk(node.value):
   if isinstance(item,ast.Call) and isinstance(item.func,ast.Name) and item.func.id=='Path' and item.args and isinstance(item.args[0],ast.Constant) and isinstance(item.args[0].value,str):print('Declared capture path:',item.args[0].value)
   if isinstance(item,ast.Dict):
    for k,v in zip(item.keys,item.values):
     if isinstance(k,ast.Constant) and k.value in {'keep_daily','keep_weekly','keep_monthly','keep_yearly','keep_last'} and isinstance(v,ast.Constant) and isinstance(v.value,int):print('Retention metadata:',k.value,v.value)
print('Read-only preflight finished; no changes applied.')
PY
```

Share only the filtered output. A parse pass is not full Caddy provisioning/TLS acceptance, a complete backup audit or deployment approval. The HQ-owned backup extension and isolated restore still need separate review.
