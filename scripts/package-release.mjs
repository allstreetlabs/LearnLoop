// Run with pinned Node 24 on Linux. Build locally; never uploads or deploys.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, readdirSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, join, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root=realpathSync(fileURLToPath(new URL('..',import.meta.url)));
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const digest=(path,algorithm='sha256')=>createHash(algorithm).update(readFileSync(path)).digest('hex');
const flags=Object.fromEntries(process.argv.slice(2).reduce((a,v,i,all)=>i%2?a:[...a,[v,all[i+1]]],[]));
if(process.platform!=='linux'||process.arch!=='x64'||process.versions.node.split('.')[0]!=='24')throw new Error('Package with the reviewed Linux x64 Node 24 runtime.');
if(Object.keys(flags).some(k=>!['--output','--runtime-cache','--source-ref'].includes(k))||!flags['--output']||!flags['--runtime-cache'])throw new Error('Use --output <new absolute directory> --runtime-cache <absolute verified runtime cache> [--source-ref <full reviewed commit>].');
if(flags['--source-ref']&&!/^[a-f0-9]{40}$/.test(flags['--source-ref']))throw new Error('Use a full reviewed source commit, not a moving ref.');
const output=flags['--output'],runtimeCache=flags['--runtime-cache'];
if(!isAbsolute(output)||!isAbsolute(runtimeCache)||existsSync(output))throw new Error('Use a new absolute output directory and the reviewed runtime cache.');
if(git('status','--porcelain'))throw new Error('Commit reviewed source/docs before packaging.');
const r=relative(root,resolve(output));if(!r||(r!=='..'&&!r.startsWith('..'+sep)&&!isAbsolute(r)))throw new Error('Keep generated artifacts outside the source checkout.');
const sourceCommit=git('rev-parse',flags['--source-ref']||'HEAD');git('cat-file','-e',sourceCommit+'^{commit}');
const stage=join(output,'app'),downloads=join(output,'dependency-archives');
mkdirSync(stage,{recursive:true});mkdirSync(downloads);
const exact=new Set(['server.mjs','package.json','pnpm-lock.yaml','scripts/assert-hosted-ready.mjs','scripts/prepare-recovery.mjs','scripts/capture-data.mjs','scripts/provision-pilot-catalog.mjs','scripts/course-tool.mjs','scripts/subjects.mjs']);
const sourcePaths=git('ls-tree','-r','--name-only',sourceCommit).split('\n').filter(p=>exact.has(p)||['lib/','public/','content/','deploy/asl-hq/'].some(prefix=>p.startsWith(prefix)));
for(const path of sourcePaths){if(path.includes('..')||path.endsWith('.sqlite')||path.includes('/.env'))throw new Error('Unexpected release path.');const dest=join(stage,path);mkdirSync(resolve(dest,'..'),{recursive:true});writeFileSync(dest,execFileSync('git',['show',`${sourceCommit}:${path}`],{cwd:root}));}
const pkg=JSON.parse(readFileSync(join(stage,'package.json'),'utf8')),lock=readFileSync(join(stage,'pnpm-lock.yaml'),'utf8');
const dependencyReceipts=[];
for(const [name,version] of Object.entries(pkg.dependencies)) {
  if(!['jose','ts-fsrs'].includes(name)||!/^\d+\.\d+\.\d+$/.test(version))throw new Error('Review new dependency graph before packaging.');
  const marker=`  ${name}@${version}:`,start=lock.indexOf(marker),integrity=start<0?null:lock.slice(start,start+400).match(/integrity: (sha512-[A-Za-z0-9+/=]+)/)?.[1];
  if(!integrity)throw new Error('Pinned dependency integrity missing.');
  const url=`https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`,response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw new Error('Dependency download failed.');
  const bytes=Buffer.from(await response.arrayBuffer()),actual='sha512-'+createHash('sha512').update(bytes).digest('base64');
  if(actual!==integrity)throw new Error('Dependency archive differs from the committed lock.');
  const archive=join(downloads,`${name}-${version}.tgz`);writeFileSync(archive,bytes,{flag:'wx'});
  const entries=execFileSync('tar',['-tzf',archive],{encoding:'utf8'}).trim().split('\n');
  if(entries.some(p=>!p.startsWith('package/')||p.split('/').includes('..')||p.includes('\\')))throw new Error('Unsafe dependency archive entry.');
  const listing=execFileSync('tar',['-tvzf',archive],{encoding:'utf8'});if(listing.split('\n').some(line=>/^[lh]/.test(line)))throw new Error('Dependency links need separate review.');
  const target=join(stage,'node_modules',name);mkdirSync(target,{recursive:true});execFileSync('tar',['-xzf',archive,'--strip-components=1','--no-same-owner','--no-same-permissions','-C',target]);
  const installed=JSON.parse(readFileSync(join(target,'package.json'),'utf8'));
  if(installed.version!==version||Object.keys(installed.dependencies||{}).length)throw new Error('Unexpected dependency version or nested runtime graph.');
  dependencyReceipts.push({name,version,integrity,url,archiveSha256:digest(archive)});
}
const runtime=JSON.parse(readFileSync(join(stage,'deploy/asl-hq/runtime.json'),'utf8')),runtimeArchive=join(runtimeCache,runtime.archive);
if(digest(runtimeArchive)!==runtime.sha256)throw new Error('Runtime digest differs from reviewed pin.');
const manifest=readFileSync(join(runtimeCache,'SHASUMS256.txt'),'utf8');if(!manifest.split('\n').some(line=>line.trim()===`${runtime.sha256}  ${runtime.archive}`))throw new Error('Cached official manifest does not confirm runtime pin.');
copyFileSync(runtimeArchive,join(output,runtime.archive));copyFileSync(join(runtimeCache,'SHASUMS256.txt'),join(output,'NODE-SHASUMS256.txt'));
writeFileSync(join(stage,'release.json'),JSON.stringify({schema:'learnloop.release/1',sourceCommit,version:pkg.version,runtime:{version:runtime.version,platform:runtime.platform,sha256:runtime.sha256},dependencies:dependencyReceipts},null,2));
function walk(dir){return readdirSync(dir).sort().flatMap(name=>{const path=join(dir,name),s=lstatSync(path);if(s.isSymbolicLink())throw new Error('No release symlinks.');return s.isDirectory()?walk(path):[path];});}
const files=walk(stage).map(path=>({path:relative(stage,path).split(sep).join('/'),sha256:digest(path)}));
writeFileSync(join(stage,'SHA256SUMS'),files.map(f=>`${f.sha256}  ${f.path}`).join('\n')+'\n');
const archiveName=`learnloop-${sourceCommit.slice(0,12)}-linux-x64.tar.gz`,archivePath=join(output,archiveName);
execFileSync('tar',['--sort=name','--mtime=@0','--owner=0','--group=0','--numeric-owner','--mode=u+rwX,go+rX,go-w','-czf',archivePath,'-C',stage,'.']);
const audit=await fetch('https://registry.npmjs.org/-/npm/v1/security/advisories/bulk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(dependencyReceipts.map(d=>[d.name,[d.version]]))),signal:AbortSignal.timeout(30000)});
if(!audit.ok)throw new Error('Dependency advisory check unavailable. Artifacts remain unapproved.');
const advisories=await audit.json();writeFileSync(join(output,'dependency-advisories.json'),JSON.stringify(advisories,null,2));
const receipt={schema:'learnloop.release-receipt/1',status:'prepared-not-approved-to-deploy',sourceCommit,archive:archiveName,archiveSha256:digest(archivePath),runtimeArchive:runtime.archive,runtimeSha256:runtime.sha256,fileCount:files.length,dependencyAdvisories:advisories,createdAt:new Date().toISOString(),excluded:['runtime data','credentials','Git internals','test fixtures','autonomous jobs']};
writeFileSync(join(output,'release-receipt.json'),JSON.stringify(receipt,null,2));
if(Object.keys(advisories).length)throw new Error('Review dependency advisories before release.');
console.log(JSON.stringify(receipt));
