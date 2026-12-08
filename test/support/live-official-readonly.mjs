// Explicit read-only public acceptance. No sign-in, provider call, learner or admin write.
import assert from 'node:assert/strict';import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';import {join,isAbsolute} from 'node:path';import {createHash} from 'node:crypto';import {lookup} from 'node:dns/promises';import {createRequire} from 'node:module';
const [appRoot,out]=process.argv.slice(2),origin='https://learn.allstreetlabs.com',source='0af01e374df0724d968f5612e7f21ffb31b81994';
if(!isAbsolute(appRoot||'')||!isAbsolute(out||'')||!out.replaceAll('\\','/').startsWith('D:/Codex/LearnLoop/tests/official-release-20261208/'))throw Error('Use exact reviewed package and isolated D evidence directory');
const digest=b=>createHash('sha256').update(b).digest('hex');
assert.equal(JSON.parse(readFileSync(join(appRoot,'release.json'))).sourceCommit,source);
assert.equal(digest(readFileSync(join(appRoot,'SHA256SUMS'))),'a41d36df0557616243cc8d259aa77c0af4ddf0ee87658fd91a8778433b62bf76');
const sums=new Map(readFileSync(join(appRoot,'SHA256SUMS'),'utf8').trim().split('\n').map(line=>{const [hash,name]=line.split('  ');return [name,hash];}));
const files={'/':'index.html','/app.js':'app.js','/account.js':'account.js','/style.css':'style.css','/course-schema.js':'course-schema.js','/course-builder.js':'course-builder.js','/library-navigation.js':'library-navigation.js','/pilot-guidance.js':'pilot-guidance.js','/guided-content.js':'guided-content.js','/learning.js':'learning.js','/screens.js':'screens.js','/sections.js':'sections.js','/section-screens.js':'section-screens.js','/sw.js':'sw.js','/icon.svg':'icon.svg','/manifest.webmanifest':'manifest.webmanifest','/catalog-ui.js':'catalog-ui.js'};
mkdirSync(out,{recursive:false});const assets=[],api=[],browsers=[],errors=[],blocked=[];
for(const [path,name]of Object.entries(files)){
 const response=await fetch(origin+path,{redirect:'error',signal:AbortSignal.timeout(20000)});assert.equal(response.status,200,path);
 const bytes=Buffer.from(await response.arrayBuffer()),expected=sums.get('public/'+name);assert(expected);assert.equal(digest(readFileSync(join(appRoot,'public',name))),expected);assert.equal(digest(bytes),expected,path);
 assets.push({path,status:200,sha256:expected});
}
for(const [path,status]of [['/healthz',200],['/api/auth',200],['/api/state',401],['/api/admin/catalog',401]]){
 const response=await fetch(origin+path,{redirect:'error',signal:AbortSignal.timeout(20000)}),body=await response.json();assert.equal(response.status,status,path);
 if(path==='/healthz')assert.deepEqual(body,{ready:true});
 if(path==='/api/auth')assert.deepEqual(body,{mode:'google',publicSignup:true,authenticated:false});
 api.push({path,status:response.status,...(status===200?{body}:{protected:true})});
}
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/studi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 for(const [width,height]of [[320,650],[390,840],[1180,840]]){
  const context=await browser.newContext({viewport:{width,height},colorScheme:'light'}),page=await context.newPage();
  page.on('pageerror',error=>errors.push({width,message:error.message}));
  await context.route('**/*',route=>{
   const r=route.request(),url=new URL(r.url());
   if(!['GET','HEAD'].includes(r.method())||url.origin!==origin){blocked.push({method:r.method(),origin:url.origin});return route.abort();}
   return route.continue();
  });
  const response=await page.goto(origin+'/',{waitUntil:'networkidle',timeout:30000});assert.equal(response.status(),200);
  await page.getByRole('heading',{name:'Welcome to LearnLoop.'}).waitFor();
  const text=await page.locator('main').innerText();assert(text.includes('Spanish A1')&&text.includes('Spanish B1')&&text.includes('private to your account'));
  assert.equal(await page.locator('nav[aria-label="Main"]').count(),0);
  const button=page.getByRole('button',{name:'Continue with Google →'});assert(await button.isVisible());assert(!(await page.locator('#offline-consent').isChecked()));
  const box=await button.boundingBox();assert(box.y>=0&&box.y+box.height<=height,'Google CTA initially reachable');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow');
  await page.keyboard.press('Tab');const firstTab=await page.evaluate(()=>document.activeElement?.dataset.do||document.activeElement?.tagName);assert.equal(firstTab,'google-login');
  // Local disclosure only; no Google button activation or form submission.
  await page.getByText('Sign-in and privacy',{exact:true}).click();assert((await page.locator('main').innerText()).includes('does not subscribe you'));
  assert.equal(page.url(),origin+'/');await page.screenshot({path:join(out,'signed-out-'+width+'.png'),fullPage:true});
  browsers.push({width,height,welcome:true,publicA1B1Copy:true,navHidden:true,offlineConsentDefault:false,ctaBounds:box,keyboardFirstTab:firstTab,privacyDisclosure:true});
  await context.close();
 }
}finally{await browser.close();}
assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
const result={schema:'learnloop.public-readonly-acceptance/1',status:'passed',createdAt:new Date().toISOString(),sourceCommit:source,origin,dns:await lookup('learn.allstreetlabs.com',{all:true}),assets,api,browsers,pageErrors:errors,blockedRequests:blocked,scope:'Anonymous GETs and local disclosure/focus only. No sign-in, provider request, learner/admin mutation or authenticated acceptance.'};
writeFileSync(join(out,'public-acceptance.json'),JSON.stringify(result,null,2),{flag:'wx'});
console.log(JSON.stringify({status:result.status,sourceCommit:source,assetsMatched:assets.length,api:api.map(({path,status})=>({path,status})),viewports:browsers.map(b=>b.width),errors:errors.length,providerOrWriteRequests:blocked.length,evidence:out,scope:result.scope}));
