// Synthetic loopback-only Google-flow QA. No live credentials, provider requests or learner data.
import http from 'node:http';
import {createRequire} from 'node:module';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {createApp} from '../../server.mjs';
import {readConfig} from '../../lib/config.mjs';
import {createGoogleProvider} from '../../lib/google.mjs';
const root=process.env.LEARNLOOP_TEST_ROOT;if(!root||!isAbsolute(root))throw new Error('Choose an isolated absolute LEARNLOOP_TEST_ROOT.');
mkdirSync(root,{recursive:true});const dataDir=mkdtempSync(join(root,'public-signup-browser-'));
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'C:/Users/studi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const config=readConfig({NODE_ENV:'production',LEARNLOOP_AUTH_MODE:'google',LEARNLOOP_PUBLIC_ORIGIN:'https://learn.allstreetlabs.com',GOOGLE_CLIENT_ID:'public-fixture.apps.googleusercontent.com',GOOGLE_CLIENT_SECRET:'FICTIONAL_LOCAL_ONLY',LEARNLOOP_GOOGLE_ACCOUNTS:JSON.stringify([{sub:'pilot-fixture',ownerId:'local-owner'}]),LEARNLOOP_PUBLIC_SIGNUP:'true'});
const {publicKey,privateKey}=await generateKeyPair('RS256'),jwk={...await exportJWK(publicKey),kid:'public-fixture',alg:'RS256'},codes=new Map();
const provider=createGoogleProvider(config,{jwks:createLocalJWKSet({keys:[jwk]}),fetchImpl:async(_,request)=>{
 const flow=codes.get(request.body.get('code'));codes.delete(request.body.get('code'));if(!flow||createHash('sha256').update(request.body.get('code_verifier')).digest('base64url')!==flow.challenge)return new Response('{}',{status:400});
 const token=await new SignJWT({iss:'https://accounts.google.com',sub:flow.who,email:flow.who+'@gmail.com',email_verified:true,nonce:flow.nonce}).setProtectedHeader({alg:'RS256',kid:'public-fixture'}).setAudience(config.clientId).setIssuedAt().setExpirationTime('5m').sign(privateKey);return new Response(JSON.stringify({id_token:token}));
}});
const authorize=provider.authorizationUrl;provider.authorizationUrl=flow=>'/__qa/identity'+new URL(authorize(flow)).search;
const app=await createApp({dataDir,config,googleProvider:provider});const pilotBefore=structuredClone(app.getLibrary());
await new Promise((r,j)=>{app.server.once('error',j);app.server.listen(0,'127.0.0.1',r);});
let origin,browser;const errors=[],checks=[];
const proxy=http.createServer((req,res)=>{
 if(req.headers.host!==new URL(origin).host){res.writeHead(403);return res.end();}const url=new URL(req.url,origin);
 if(url.pathname==='/__qa/identity'){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  const links=['alpha-fixture','beta-fixture','pilot-fixture'].map(who=>{const query=new URLSearchParams({who,...Object.fromEntries(['state','nonce','code_challenge'].map(k=>[k,url.searchParams.get(k)||'']))});return '<p><a href="/__qa/complete?'+query.toString().replaceAll('&','&amp;')+'">'+who+'</a></p>';}).join('');
  return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fictional local identity</title><h1>Synthetic identity fixture</h1>'+links);
 }
 if(url.pathname==='/__qa/complete'){
  const who=url.searchParams.get('who');if(!['alpha-fixture','beta-fixture','pilot-fixture'].includes(who)){res.writeHead(403);return res.end();}
  const code=randomUUID();codes.set(code,{who,nonce:url.searchParams.get('nonce'),challenge:url.searchParams.get('code_challenge')});res.writeHead(303,{Location:'/auth/google/callback?'+new URLSearchParams({code,state:url.searchParams.get('state')||''})});return res.end();
 }
 const headers={...req.headers,host:config.host,'x-forwarded-proto':'https','x-forwarded-for':'127.0.0.1'};if(headers.origin===origin)headers.origin=config.origin;
 const upstream=http.request({hostname:'127.0.0.1',port:app.server.address().port,path:req.url,method:req.method,headers},reply=>{res.writeHead(reply.statusCode,reply.headers);reply.pipe(res);});upstream.on('error',()=>{res.writeHead(503);res.end();});req.pipe(upstream);
});
await new Promise((r,j)=>{proxy.once('error',j);proxy.listen(0,'127.0.0.1',r);});origin='http://localhost:'+proxy.address().port;
try{
 browser=await chromium.launch({channel:'chrome',headless:true});
  async function enter(who,width=390){const context=await browser.newContext({viewport:{width,height:width===320?650:840}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin);await page.getByRole('heading',{name:'Welcome to LearnLoop.',exact:true}).waitFor();assert.match(await page.locator('main').innerText(),/Any Google account/);assert.equal(await page.locator('#offline-consent').isChecked(),false);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await page.getByRole('navigation',{name:'Main',exact:true}).count(),0);const cta=page.getByRole('button',{name:'Continue with Google →',exact:true}),bounds=await cta.boundingBox();assert(bounds.y>=0&&bounds.y+bounds.height<=page.viewportSize().height);await page.screenshot({path:join(dataDir,'welcome-'+width+'.png')});await page.keyboard.press('Tab');assert.equal(await cta.evaluate(e=>e===document.activeElement),true);await page.locator('#offline-consent').check();await page.getByText('Sign-in and privacy',{exact:true}).click();assert.equal(await page.locator('#offline-consent').isChecked(),true);await page.locator('#offline-consent').uncheck();await cta.press('Enter');await page.getByRole('link',{name:who,exact:true}).click();await page.getByRole('button',{name:'Library',exact:true}).last().waitFor();return {context,page};}
 const a=await enter('alpha-fixture');await a.page.getByRole('heading',{name:'Spanish A1 — Part 1: First conversations',exact:true}).waitFor();assert.equal(app.getLibrary((await a.context.request.get(origin+'/api/auth').then(r=>r.json())).profile.id).lessonSessions?.length||0,0);await a.page.getByRole('button',{name:'Library',exact:true}).last().click();await a.page.locator('[data-library-subject=language]').click();assert.equal(await a.page.locator('.course-card').count(),1);assert.match(await a.page.locator('.course-card').innerText(),/First conversations/);assert(!/data center|Cybersecurity|Local review candidate/.test(await a.page.locator('main').innerText()));checks.push('PS-01/02 welcome CTA fits320×650, keyboard starts at Google, no inert menu, explicit consent retained; PS-03/05 direct unworked starter and truthful release description');
 await a.page.locator('[data-course-resume]').click();await a.page.locator('[data-read-next]').waitFor();await a.page.locator('[data-read-next]').click();await a.page.locator('[data-direct-choice]').first().click();await a.page.locator('.choice-explanation').waitFor();
 const evidence=await a.context.request.get(origin+'/api/state').then(r=>r.json());assert.equal(evidence.library.items.length,36);assert.equal(evidence.library.sets.length,1);assert(evidence.library.lessonSessions[0].results.length>0);checks.push('390px open signup → private A1-only shelf → reading and checked choice');
 await a.page.screenshot({path:join(dataDir,'alpha-feedback-390.png'),fullPage:true});
 const a2=await enter('alpha-fixture',1180);await a2.page.getByRole('button',{name:'Library',exact:true}).last().click();await a2.page.locator('[data-library-subject=language]').click();await a2.page.locator('[data-course-resume]').click();await a2.page.locator('.choice-explanation').waitFor();assert.deepEqual((await a2.context.request.get(origin+'/api/state').then(r=>r.json())).library,evidence.library);checks.push('second browser context resumes same checked feedback and library');
 const b=await enter('beta-fixture',320),stateB=await b.context.request.get(origin+'/api/state').then(r=>r.json());assert.notEqual(stateB.library.ownerId,evidence.library.ownerId);assert.equal(stateB.library.events.length,0);assert.equal(stateB.library.lessonSessions?.length||0,0);assert.equal(stateB.library.items.length,36);checks.push('320px different Google subject gets separate unworked library');
 await b.page.getByRole('button',{name:'Library',exact:true}).last().click();await b.page.getByText('Library tools',{exact:true}).click();await b.page.getByRole('button',{name:'Import, backup & account',exact:true}).click();assert.match(await b.page.locator('.profile-bar').innerText(),/beta-fixture@gmail.com/);assert(!/alpha-fixture@gmail.com/.test(await b.page.locator('.profile-bar').innerText()));checks.push('PS-04 Account displays only the current verified identity');await b.page.getByRole('button',{name:'Sign out of this device →',exact:true}).click();await b.page.getByRole('button',{name:'Sign out & clear device',exact:true}).click();await b.page.getByRole('heading',{name:'Welcome to LearnLoop.',exact:true}).waitFor();assert.equal(await b.page.getByRole('navigation',{name:'Main',exact:true}).count(),0);assert.equal((await b.context.request.get(origin+'/api/state')).status(),401);checks.push('sign out clears browser access and returns to public welcome');
 assert.deepEqual(app.getLibrary(),pilotBefore);assert.deepEqual(errors,[]);writeFileSync(join(dataDir,'browser-result.json'),JSON.stringify({status:'passed',checks,errors},null,2));console.log(JSON.stringify({status:'public-signup-browser-passed',dataDir,checks,errors}));
}finally{if(browser)await browser.close();await new Promise(r=>proxy.close(r));await new Promise(r=>app.server.close(r));}
