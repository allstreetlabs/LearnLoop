import json,pathlib,socket,subprocess,tempfile,time,urllib.request,urllib.error,os
test_root=pathlib.Path(os.environ["LEARNLOOP_ENTRY_TEST_ROOT"]).resolve()
if not test_root.is_relative_to(pathlib.Path("/mnt/d/Codex/LearnLoop/tests")):raise ValueError("Use the isolated D test tree")
root=pathlib.Path(tempfile.mkdtemp(prefix="systemd-real-entry-",dir=test_root))
app=pathlib.Path(os.environ["LEARNLOOP_ENTRY_APP"]).resolve()
node=pathlib.Path(os.environ["LEARNLOOP_ENTRY_NODE"]).resolve()
data=root/"data";data.mkdir()
with socket.socket() as s:s.bind(("127.0.0.1",0));port=s.getsockname()[1]
values={"NODE_ENV":"production","LEARNLOOP_AUTH_MODE":"google","LEARNLOOP_PUBLIC_ORIGIN":"https://learn.allstreetlabs.com","LEARNLOOP_DATA_DIR":str(data),"LEARNLOOP_PORT":str(port),"GOOGLE_CLIENT_ID":"fixture.apps.googleusercontent.com","GOOGLE_CLIENT_SECRET":"FICTIONAL_ONLY","LEARNLOOP_GOOGLE_ACCOUNTS":json.dumps([{"sub":"fixture","ownerId":"local-owner"}])}
envfile=root/"fixture.env";envfile.write_text("".join(k+"="+json.dumps(v)+"\n" for k,v in values.items()))
unit="learnloop-local-real-entry-"+str(os.getpid())
command=["systemd-run","--unit",unit,"--collect","--no-block"]
for prop in ["User=1000","Group=1000","NoNewPrivileges=yes","PrivateTmp=yes","ProtectHome=yes","ProtectSystem=strict","ProtectKernelTunables=yes","ProtectKernelModules=yes","ProtectControlGroups=yes","InaccessiblePaths=/proc","ReadWritePaths="+str(data),"MemoryMax=512M","CPUQuota=50%","RuntimeMaxSec=30","EnvironmentFile="+str(envfile),"WorkingDirectory="+str(app),"ExecStartPre="+str(node)+" "+str(app/"scripts/assert-hosted-ready.mjs")]:
 command.extend(["-p",prop])
command.extend([str(node),str(app/"server.mjs")])
subprocess.run(command,check=True,capture_output=True)
results={}
try:
 for route,expected in [("/healthz",200),("/api/state",401),("/api/profiles",404),("/app.js",200)]:
  req=urllib.request.Request("http://127.0.0.1:"+str(port)+route,headers={"Host":"learn.allstreetlabs.com","X-Forwarded-Proto":"https","X-Forwarded-For":"127.0.0.1"})
  for attempt in range(60):
   try:
    with urllib.request.urlopen(req,timeout=1) as r:code=r.status
   except urllib.error.HTTPError as error:code=error.code
   except OSError:time.sleep(.2);continue
   break
  else:raise RuntimeError("Exact service CLI failed to listen")
  assert code==expected,(route,code);results[route]=code
 receipt={"status":"passed","actualCliEntryPoint":True,"realReleasePath":True,"preStartGuard":True,"systemdEnvironmentFile":True,"procInaccessible":True,"results":results,"actualHostAcceptance":False}
 (root/"receipt.json").write_text(json.dumps(receipt,indent=2));print(json.dumps({**receipt,"work":str(root)}))
finally:
 subprocess.run(["systemctl","stop",unit],capture_output=True)
