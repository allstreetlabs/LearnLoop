// Build the reviewed code patch from the already verified Linux release.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cpSync,existsSync,lstatSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {isAbsolute,join,relative,sep} from 'node:path';

const [prior,output]=process.argv.slice(2);
const source='cf0bd8c232ef34544c3178011cebde3532e1216f';
const base='0af01e374df0724d968f5612e7f21ffb31b81994';
const previousSums='a41d36df0557616243cc8d259aa77c0af4ddf0ee87658fd91a8778433b62bf76';
const changed=['public/app.js','public/sw.js','server.mjs'];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const git=(...args)=>execFileSync('git',args);
assert(process.platform==='linux'&&process.arch==='x64'&&process.versions.node==='24.22.3');
assert(prior&&output&&isAbsolute(prior)&&isAbsolute(output)&&!existsSync(output));
const priorApp=join(prior,'app'),app=join(output,'app');
const walk=dir=>readdirSync(dir).sort().flatMap(name=>{
  const path=join(dir,name),stat=lstatSync(path);
  assert(!stat.isSymbolicLink());
  if(stat.isDirectory())return walk(path);
  assert(stat.isFile());
  return [path];
});
const sums=readFileSync(join(priorApp,'SHA256SUMS'));
assert.equal(sha(sums),previousSums);
const oldFiles=new Map(sums.toString().trimEnd().split('\n').map(line=>[line.slice(66),line.slice(0,64)]));
assert.equal(oldFiles.size,183);
assert.deepEqual(walk(priorApp).map(path=>relative(priorApp,path)).sort(),[...oldFiles.keys(),'SHA256SUMS'].sort());
for(const [name,digest] of oldFiles)assert.equal(sha(readFileSync(join(priorApp,name))),digest,name);
const diff=git('diff','--name-only',base,source).toString().trim().split('\n');
const runtimeChanges=diff.filter(p=>oldFiles.has(p)||/^(lib|public|content)\//.test(p));
assert.deepEqual(runtimeChanges,changed);
const release=JSON.parse(readFileSync(join(priorApp,'release.json')));
assert.equal(release.sourceCommit,base);
assert.equal(sha(readFileSync(join(prior,'node-v24.22.3-linux-x64.tar.xz'))),release.runtime.sha256);
mkdirSync(output);
cpSync(priorApp,app,{recursive:true});
for(const path of changed)writeFileSync(join(app,path),git('show',source+':'+path));
writeFileSync(join(app,'release.json'),JSON.stringify({...release,sourceCommit:source},null,2));
const files=[...oldFiles].map(([name,oldHash])=>{
  const hash=sha(readFileSync(join(app,name)));
  assert.equal(hash!==oldHash,[...changed,'release.json'].includes(name),name);
  return `${hash}  ${name}`;
});
const finalSums=files.join('\n')+'\n';
writeFileSync(join(app,'SHA256SUMS'),finalSums);
const archive=`learnloop-${source.slice(0,12)}-linux-x64.tar.gz`;
execFileSync('/usr/bin/tar',['--sort=name','--mtime=@0','--owner=0','--group=0','--numeric-owner','--mode=u+rwX,go+rX,go-w','-czf',join(output,archive),'-C',app,'.']);
const receipt={schema:'learnloop.code-patch-package/1',sourceCommit:source,oldSourceCommit:base,archive,
  archiveSha256:sha(readFileSync(join(output,archive))),sumsSha256:sha(finalSums),fileCount:files.length,
  verifiedBaseSumsSha256:previousSums,changed,dependencies:'same verified archive and installed files as prior release'};
writeFileSync(join(output,'release-receipt.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(receipt));
