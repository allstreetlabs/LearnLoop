// Dry-run the real future renderer entirely in memory; never replaces a frozen file.
import fs from 'node:fs';import assert from 'node:assert/strict';import {syncBuiltinESMExports} from 'node:module';import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';
const frozen='D:/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f/upgrade-materials/',source=new URL('../../deploy/asl-hq/continue-public-signup-worker-v2.py',import.meta.url);
const names=['prepare-public-signup.py','continue-public-signup.py','operator-receipt.json'],digest=b=>createHash('sha256').update(b).digest('hex'),before=names.map(n=>digest(fs.readFileSync(frozen+n)));
const writes=new Map(),originalWrite=fs.writeFileSync,originalLog=console.log;
try{
 fs.writeFileSync=(path,data)=>{writes.set(String(path).replaceAll('\\','/'),Buffer.from(data));};syncBuiltinESMExports();console.log=()=>{};
 await import('../../deploy/asl-hq/prepare-public-signup-operators.mjs');
}finally{fs.writeFileSync=originalWrite;syncBuiltinESMExports();console.log=originalLog;}
assert.deepEqual(names.map(n=>digest(fs.readFileSync(frozen+n))),before);
const matches=[...writes].filter(([p])=>p.endsWith('/deploy/asl-hq/continue-public-signup.py'));assert.equal(matches.length,1);
const python="import ast,json,sys;v=json.load(sys.stdin);a=ast.parse(v['generated']);b=ast.parse(v['reviewed']);f=lambda t:{n.name:ast.dump(n,include_attributes=False) for n in t.body if isinstance(n,ast.FunctionDef)};x,y=f(a),f(b);assert all(x[k]==y[k] for k in ['verify_worker_launch','install_worker']);compile(a,'future-render-preview','exec');print('future renderer compiles with exact tested worker functions')";
const result=execFileSync('wsl.exe',['-d','Ubuntu','--exec','python3','-I','-B','-c',python],{input:JSON.stringify({generated:matches[0][1].toString(),reviewed:fs.readFileSync(source,'utf8')}),encoding:'utf8',windowsHide:true});
console.log(JSON.stringify({status:'future-worker-renderer-passed',frozenFilesUnchanged:true,capturedWrites:writes.size,pythonSyntaxAndWorkerAstMatch:result.includes('exact tested worker functions')}));