#!/usr/bin/env python3
"""Bounded local Linux TLS/proxy/unit checks. No real credentials, public CA or host changes."""
import sys,os,json,pathlib,subprocess,tempfile,time,ssl,http.client,hashlib
root=pathlib.Path(__file__).resolve().parents[1]
base=pathlib.Path(os.environ['LEARNLOOP_TEST_ROOT']).resolve()
base.mkdir(parents=True,exist_ok=True)
work=pathlib.Path(tempfile.mkdtemp(prefix='proxy-smoke-',dir=base))
node=pathlib.Path(os.environ['LEARNLOOP_NODE_BINARY']);caddy=pathlib.Path(os.environ['LEARNLOOP_CADDY_BINARY'])
cert=work/'local-test-cert.pem';key=work/'local-test-key.pem'
subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-noenc','-keyout',str(key),'-out',str(cert),'-days','1','-subj','/CN=learn.allstreetlabs.com','-addext','subjectAltName=DNS:learn.allstreetlabs.com,IP:127.0.0.1'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
env={**os.environ,'LEARNLOOP_PROXY_TEST_DATA':str(work/'data'),'XDG_DATA_HOME':str(work/'caddy-data'),'XDG_CONFIG_HOME':str(work/'caddy-config')}
node_log=(work/'node.log').open('w')
app=subprocess.Popen([str(node),str(root/'test/support/proxy-fixture.mjs')],stdout=subprocess.PIPE,stderr=node_log,text=True,env=env)
proxy=None
checks=[]
try:
 line=app.stdout.readline();port=json.loads(line)['port']
 production=(root/'deploy/asl-hq/Caddyfile.learnloop').read_text()
 adapted=subprocess.run([str(caddy),'adapt','--config',str(root/'deploy/asl-hq/Caddyfile.learnloop'),'--adapter','caddyfile'],capture_output=True,text=True)
 assert adapted.returncode==0,'Production Caddy fragment did not adapt'
 checks.append('production Caddy fragment adapts on exact host binary')
 cfg=production.replace('learn.allstreetlabs.com {','https://learn.allstreetlabs.com:18846 {').replace('127.0.0.1:8830',f'127.0.0.1:{port}').replace('    encode zstd gzip',f'    tls {cert} {key}\n    encode zstd gzip')
 config=work/'Caddyfile';config.write_text('{\n admin off\n auto_https off\n}\n'+cfg)
 proxy_log=(work/'caddy.log').open('w')
 proxy=subprocess.Popen([str(caddy),'run','--config',str(config),'--adapter','caddyfile'],stdout=proxy_log,stderr=proxy_log,env=env)
 context=ssl.create_default_context(cafile=str(cert))
 def call(path,method='GET',headers=None,body=None):
  c=http.client.HTTPSConnection('127.0.0.1',18846,context=context,timeout=3)
  c.request(method,path,body=body,headers={'Host':'learn.allstreetlabs.com',**(headers or {})});r=c.getresponse();data=r.read();status=r.status;h=dict(r.getheaders());c.close();return status,h,data
 for attempt in range(40):
  try:
   status,h,data=call('/healthz');break
  except (ConnectionError,OSError):time.sleep(.1)
 else:raise RuntimeError('TLS proxy did not start')
 assert status==200 and json.loads(data)=={'ready':True}
 checks.append('valid trusted-local-CA TLS to canonical hosted health')
 assert call('/api/state')[0]==401
 assert call('/api/profiles')[0]==404
 assert call('/api/session','POST',{'Origin':'https://learn.allstreetlabs.com','Content-Type':'application/json'},'{}')[0]==404
 checks.append('private state denied and local profile/session routes absent')
 assert call('/api/logout','POST',{'Origin':'https://other.invalid','Content-Type':'application/json'},'{}')[0]==403
 checks.append('foreign origin mutation denied through real proxy')
 assert call('/healthz',headers={'X-Forwarded-For':'evil, chain','X-Forwarded-Proto':'http','X-Forwarded-Host':'evil.invalid'})[0]==200
 checks.append('untrusted forwarded headers overwritten by Caddy')
 status,h,data=call('/auth/google/start');cookie=h.get('Set-Cookie','')
 assert status==303 and 'Secure' in cookie and 'HttpOnly' in cookie and 'SameSite=Lax' in cookie
 checks.append('redirect login flow retains secure host session cookie contract')
 url='/auth/google/callback?code=FICTIONAL_CODE_SENTINEL&state=FICTIONAL_STATE_SENTINEL'
 status,h,data=call(url,headers={'Accept':'text/html'})
 assert status==403 and b'FICTIONAL_CODE_SENTINEL' not in data
 checks.append('invalid callback fails safely without reflecting query')
 app.terminate();app.wait(timeout=8)
 status,h,data=call(url)
 assert status==502 and b'FICTIONAL_CODE_SENTINEL' not in data
 checks.append('offline upstream callback returns calm 502')
 proxy.terminate();proxy.wait(timeout=8);proxy=None;proxy_log.close()
 logs=(work/'caddy.log').read_text()+(work/'node.log').read_text()
 assert 'FICTIONAL_CODE_SENTINEL' not in logs and 'FICTIONAL_STATE_SENTINEL' not in logs
 checks.append('callback secrets absent from access/runtime/error logs')
 unit=(root/'deploy/asl-hq/learnloop.service').read_text().replace('/opt/learnloop/runtime/node24/bin/node',str(node)).replace('/opt/learnloop/current',str(root)).replace('/etc/learnloop/learnloop.env',str(work/'fictional.env')).replace('/var/lib/learnloop',str(work/'data'))
 (work/'fictional.env').write_text('NODE_ENV=production\n')
 unit_path=work/'learnloop.service';unit_path.write_text(unit)
 verified=subprocess.run(['systemd-analyze','verify','--man=no',str(unit_path)],capture_output=True,text=True)
 (work/'unit-verify.log').write_text(verified.stdout+verified.stderr)
 assert verified.returncode==0,'Unit static verification failed'
 checks.append('systemd static verification with only local test paths translated; no unit installed or started')
 receipt={'status':'passed-local-only','work':str(work),'checks':checks,'caddySha256':hashlib.sha256(caddy.read_bytes()).hexdigest(),'limits':['local test CA only; no public certificate','no installed systemd service or HQ resource-limit acceptance','no real Google provider callback','complete HQ Caddy adapt still requires readable protected imports']}
 (work/'receipt.json').write_text(json.dumps(receipt,indent=2));print(json.dumps(receipt))
finally:
 if proxy and proxy.poll() is None:proxy.terminate();proxy.wait(timeout=8)
 if app.poll() is None:app.terminate();app.wait(timeout=8)
 node_log.close()
