import http from 'node:http';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_OWNER, applyAction, makeBackup, validateBackup, importContent, hash, queue, Problem } from './lib/domain.mjs';
import { openStore, initializeLearningTracks } from './lib/storage.mjs';
import { readConfig, requestContext } from './lib/config.mjs';
import { createGoogleProvider } from './lib/google.mjs';
import { createHostedAuth, createLimiter } from './lib/auth.mjs';
import {publishCourse,saveCourseDraft} from './lib/courses.mjs';
import {initCourseInvites,listCourseInvites,createCourseInvite,revokeCourseInvite,previewCourseInvite,acceptCourseInvite} from './lib/course-invites.mjs';
import {browseSubjectFor} from './public/course-schema.js';
import {initializeCatalog,catalogList,catalogMembership,adminCatalog,saveCatalogDraft,previewCatalog,publishCatalog,catalogAvailability,subjectAction,previewEnrollment,enrollCatalog,prepareCatalogRecovery} from './lib/catalog.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
export async function createApp({ dataDir = join(root, 'data'), now = () => new Date().toISOString(), config = readConfig(), googleProvider, time = Date.now } = {}) {
  if(config.mode==='google'){
    const rel=relative(root,resolve(dataDir));
    if(process.versions.node.split('.')[0]!=='24'||!isAbsolute(dataDir)||!rel||(!rel.startsWith('..')&&!isAbsolute(rel)))throw new Error('Hosted mode requires Node 24 and an absolute data directory outside the release.');
  }
  const store=await openStore(dataDir,now);
  const {db,get,put,transaction}=store;
  let auth;
  try { if(config.mode==='google')auth=await createHostedAuth(store,dataDir,config,googleProvider||createGoogleProvider(config),time); initializeCatalog(store,now());initializeLearningTracks(store);initCourseInvites(db); }
  catch(e){store.close();throw e;}
  const limit=createLimiter();
  const digest = s => createHash('sha256').update(s).digest('hex');
  const accountProfile=id=>{const profile=store.profiles().find(p=>p.id===id),email=auth?db.prepare('SELECT email FROM auth_identities WHERE user_id=?').get(id)?.email:null;return {...profile,...(email?{email}:{})};};
  const canManage=id=>(config.adminOwners||[]).includes(id)&&(!auth||db.prepare('SELECT access_kind FROM auth_identities WHERE user_id=?').get(id)?.access_kind==='invited');
  const views = lib => ({ library: lib, subjects:store.subjects(),browseGroups:store.browseGroups(),profile:accountProfile(lib.ownerId),permissions:{manageCatalog:canManage(lib.ownerId)},curatedCourseIds:catalogMembership(store,lib), serverNow: now(), available: queue(lib, now()).map(i => i.id) });
  async function body(req) {
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) throw new Problem('Use JSON for this request.', 415);
    const chunks = []; let size = 0;
    for await (const chunk of req) { size += chunk.length; if (size > 12 * 1024 * 1024) throw new Problem('File exceeds the 12 MB prototype limit.', 413); chunks.push(chunk); }
    try { return JSON.parse(Buffer.concat(chunks).toString()); } catch { throw new Problem('Invalid JSON. No changes were made.'); }
  }
  const assets = { '/course-schema.js':['course-schema.js','text/javascript'], '/course-builder.js':['course-builder.js','text/javascript'], '/library-navigation.js':['library-navigation.js','text/javascript'], '/pilot-guidance.js':['pilot-guidance.js','text/javascript'], '/guided-content.js':['guided-content.js','text/javascript'], '/': ['index.html', 'text/html; charset=utf-8'], '/app.js': ['app.js', 'text/javascript'], '/learning.js':['learning.js','text/javascript'], '/screens.js':['screens.js','text/javascript'], '/sections.js':['sections.js','text/javascript'], '/section-screens.js':['section-screens.js','text/javascript'], '/account.js':['account.js','text/javascript'], '/style.css': ['style.css', 'text/css'], '/sw.js': ['sw.js', 'text/javascript'], '/icon.svg': ['icon.svg', 'image/svg+xml'], '/manifest.webmanifest': ['manifest.webmanifest', 'application/manifest+json'] };
  assets['/catalog-ui.js']=['catalog-ui.js','text/javascript'];
  assets['/spanish-a1-support.js']=['spanish-a1-support.js','text/javascript'];
  const server = http.createServer(async (req, res) => {
    const json = (code, value, headers = {}) => { res.writeHead(code, { 'Content-Type': 'application/json', ...headers }); res.end(JSON.stringify(value)); };
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    try {
      let context;
      try { context=requestContext(req,config); } catch(e){throw new Problem(e.message,403);}
      const host = req.headers.host || '';
      if(!req.url.startsWith('/')||req.url.startsWith('//')||req.url.length>8192)throw new Problem('Invalid request target.');
      const url=new URL(req.url,context.origin),path=url.pathname;
      if(auth){res.setHeader('Strict-Transport-Security','max-age=31536000');limit('request:'+context.client,300,time());}
      if (!['GET', 'POST'].includes(req.method)) throw new Problem('Method not allowed.', 405);
      if (req.method === 'POST' && req.headers.origin !== context.origin) throw new Problem('Request must come from this app.', 403);
      if(req.method==='GET'&&path==='/api/auth'){
        const s=auth?.session(req);
        const lib=s?.access_kind==='public'?get(s.user_id):null;
        const subjects=lib?store.subjects():[];
        const shelf=lib?.sets.map(set=>browseSubjectFor(set,lib,subjects))||[];
        const firstSubjectId=lib&&!lib.events.length&&!lib.lessonSessions?.length&&
          ['language','spanish'].includes(shelf[0])&&shelf.every(id=>id===shelf[0])?shelf[0]:undefined;
        return json(200,{mode:config.mode,publicSignup:config.publicSignup===true,authenticated:!!s,...(s?{profile:accountProfile(s.user_id),sessionExpiresAt:s.expires,...(firstSubjectId?{firstSubjectId}:{})}:{})});
      }
      if(req.method==='GET'&&path==='/healthz'){db.prepare('SELECT 1').get();return json(200,{ready:true});}
      if(auth&&req.method==='GET'&&path==='/auth/google/start'){limit('login:'+context.client,10,time());return auth.start(req,res);}
      if(auth&&req.method==='GET'&&path==='/auth/google/callback'){limit('callback:'+context.client,20,time());return await auth.callback(req,res,url);}
      if(auth&&req.method==='POST'&&path==='/api/logout')return auth.logout(req,res);
      if (req.method === 'GET' && assets[path]) {
        const [name, mime] = assets[path]; res.writeHead(200, { 'Content-Type': mime }); res.end(readFileSync(join(root, 'public', name))); return;
      }
      if(auth&&['/api/profiles','/api/session'].includes(path))throw new Problem('Not found.',404);
      if(req.method==='GET'&&path==='/api/profiles')return json(200,{profiles:store.profiles(),localOnly:true});
      if (req.method === 'POST' && path === '/api/session') {
        const input=await body(req);
        if(!input || typeof input!=='object')throw new Problem('Choose a local profile.');
        let userId=input.profileId || DEFAULT_OWNER;
        if(input.createName!==undefined){
          if(typeof input.createName!=='string'||!input.createName.trim()||input.createName.length>80)throw new Problem('Profile name must be 1–80 characters.');
          userId=randomUUID();transaction(()=>store.createProfile(userId,input.createName.trim()));
        }
        if(!store.profiles().some(p=>p.id===userId))throw new Problem('Local profile not found. Your cached data was kept.',404);
        const token = randomBytes(32).toString('hex'); const expires = Date.now() + 30 * 86400000;
        db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now()); db.prepare('INSERT INTO sessions(token,expires,user_id) VALUES (?,?,?)').run(digest(token), expires,userId);
        json(200, views(get(userId)), { 'Set-Cookie': `learnloop=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000` }); return;
      }
      const token = /(?:^|;\s*)learnloop=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
      const session=auth?auth.session(req):token?db.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?').get(digest(token), Date.now()):null;
      if (!session) throw new Problem(auth?'Sign in to reconnect. Pending work stays on this device.':'Open your local library to reconnect. Pending attempts are kept on this device.', 401);
      const userId=session.user_id;
      if(auth)limit('user:'+userId,180,time());
      if(path==='/api/course-invites'){
        if(req.method==='GET'){
          if(url.searchParams.get('ownerId')!==userId)throw new Problem('This device is signed into a different account. Reopen the app.',409);
          return json(200,{invites:listCourseInvites(db,userId,time())});
        }
        const input=await body(req);
        if(input?.ownerId!==userId)throw new Problem('This device is signed into a different account. Reopen the app.',409);
        if(auth)limit('invite:'+userId,30,time());
        if(input.action==='create'){
          const invite=transaction(()=>createCourseInvite(store,userId,input,time()));
          return json(201,{invite,invites:listCourseInvites(db,userId,time())});
        }
        if(input.action==='preview')return json(200,{preview:previewCourseInvite(db,userId,input.code,time())});
        if(input.action==='accept'){
          const courseId=acceptCourseInvite(store,userId,input,now(),time());
          return json(200,{...views(get(userId)),courseId});
        }
        if(input.action==='revoke'){
          transaction(()=>revokeCourseInvite(db,userId,input.id,time()));
          return json(200,{invites:listCourseInvites(db,userId,time())});
        }
        throw new Problem('Choose a course invitation action.');
      }
      if(req.method==='POST'&&path==='/api/account/name'){
        const input=await body(req);
        if(input?.ownerId!==userId)throw new Problem('This device is signed into a different account. Reopen My Account.',409);
        const name=typeof input?.name==='string'?input.name.trim():'';
        if(!name||name.length>80||/[\u0000-\u001f\u007f]/u.test(name))throw new Problem('Enter a display name of 1–80 characters.');
        const profile=transaction(()=>{
          const current=accountProfile(userId);
          if(current.name===name)return current;
          const update=db.prepare('UPDATE users SET display_name=? WHERE id=? AND display_name=?').run(name,userId,typeof input.expectedName==='string'?input.expectedName:'');
          if(!update.changes)throw new Problem('Your display name changed on another device. Reopen My Account and try again.',409);
          return accountProfile(userId);
        });
        return json(200,{profile});
      }
      if(path.startsWith('/api/admin/')){
        if(!canManage(userId))throw new Problem('Catalog administration is not available to this account.',403);
        if(req.method==='GET'&&path==='/api/admin/catalog')return json(200,adminCatalog(store));
        if(req.method==='POST'){
          const input=await body(req);let result;
          if(path==='/api/admin/catalog/draft')result=transaction(()=>saveCatalogDraft(store,input,userId,now()));
          else if(path==='/api/admin/catalog/recovery')return json(200,prepareCatalogRecovery(store,input));
          else if(path==='/api/admin/catalog/preview')return json(200,previewCatalog(store,input,now()));
          else if(path==='/api/admin/catalog/publish')result=transaction(()=>publishCatalog(store,input,userId,now()));
          else if(path==='/api/admin/catalog/availability')result=transaction(()=>catalogAvailability(store,input,now()));
          else if(path==='/api/admin/subjects')result=transaction(()=>subjectAction(store,input));
          else throw new Problem('Not found.',404);
          return json(200,{...views(get(userId)),...adminCatalog(store),result});
        }
        throw new Problem('Not found.',404);
      }
      if(req.method==='GET'&&path==='/api/catalog')return json(200,{courses:catalogList(store,get(userId)),subjects:store.subjects()});
      if(req.method==='POST'&&['/api/catalog/preview','/api/catalog/enroll'].includes(path)){
        const input=await body(req);
        if(path.endsWith('/preview'))return json(200,previewEnrollment(store,get(userId),input,now()));
        return json(200,transaction(()=>{const result=enrollCatalog(store,get(userId),input,now());if(!result.summary.duplicate)put(result.library);return {...views(get(userId)),summary:result.summary,setId:result.setId};}));
      }
      if (req.method === 'GET' && path === '/api/state') {
        const result=views(get(userId));
        if(url.searchParams.has('receiptEpoch')||url.searchParams.has('receiptId')){
          const epoch=url.searchParams.get('receiptEpoch'),id=url.searchParams.get('receiptId');
          if(![epoch,id].every(v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v)))throw new Problem('Choose a valid saved action receipt.');
          const row=db.prepare('SELECT request_hash FROM accepted_actions WHERE owner_id=? AND id=?').get(userId,epoch+':'+id);
          result.actionReceipt={epoch,id,accepted:!!row,requestHash:row?.request_hash||null};
        }
        return json(200,result);
      }
      if(req.method==='GET'&&path==='/api/subjects')return json(200,{subjects:store.subjects()});
      if(req.method==='POST'&&path==='/api/subjects/suggest'){
        const input=await body(req);if(typeof input.label!=='string'||!input.label.trim()||input.label.length>80)throw new Problem('Suggest a subject in 1–80 characters.');
        transaction(()=>{const lib=get(userId);const suggestions=lib.subjectSuggestions||[];if(suggestions.length>=20)throw new Problem('Keep at most 20 subject suggestions.');if(!suggestions.some(s=>s.label===input.label.trim())){lib.subjectSuggestions=[...suggestions,{label:input.label.trim(),at:now()}];lib.revision++;put(lib);}});
        return json(200,{...views(get(userId)),message:'Suggestion saved for administrator review. The subject list is unchanged.'});
      }
      if(req.method==='GET'&&path==='/api/courses/export'){
        const set=get(userId).sets.find(s=>s.id===url.searchParams.get('id'));
        if(!set?.courseDefinition)throw new Problem('Choose a course created with the course builder.',404);
        return json(200,set.courseDefinition,{'Content-Disposition':'attachment; filename="learnloop-course.json"'});
      }
      if(req.method==='POST'&&path==='/api/courses/draft'){
        const input=await body(req);const saved=transaction(()=>{const lib=get(userId);if(input.libraryEpoch!==lib.epoch)throw new Problem('Library replaced. Export your editor copy before reloading.',409);const result=saveCourseDraft(lib,input.definition,input.expectedVersion,now(),store.subjects());put(result.library);return result.draft;});
        return json(200,{...views(get(userId)),draft:saved,message:'Private course draft saved.'});
      }
      if(req.method==='POST'&&['/api/courses/preview','/api/courses/publish'].includes(path)){
        const input=await body(req);
        const run=()=>{
          const lib=get(userId),result=publishCourse(lib,input.definition,now(),store.subjects());
          const previewHash=hash({definition:input.definition,ownerId:userId,subjects:store.subjects()});
          if(path.endsWith('/publish')){
            if(input.previewHash!==previewHash||input.libraryEpoch!==lib.epoch||(!result.summary.duplicate&&input.libraryRevision!==lib.revision))throw new Problem('Course, subjects or library changed after preview. Preview again.',409);
            if(input.confirmation!=='PUBLISH')throw new Problem('Confirm Publish course after preview.');
            if(!result.summary.duplicate)put(result.library);
          }
          return {...(path.endsWith('/publish')?views(get(userId)):{previewLibrary:result.library}),summary:result.summary,setId:result.setId,previewHash,libraryRevision:lib.revision,libraryEpoch:lib.epoch};
        };
        return json(200,path.endsWith('/publish')?transaction(run):run());
      }
      if (req.method === 'GET' && path === '/api/backup') {
        const params=url.searchParams;
        if(params.has('ownerId')&&params.get('ownerId')!==userId)throw new Problem('The local profile changed. Reopen the correct library before exporting.',401);
        return json(200, makeBackup(get(userId)),params.has('download')?{'Content-Disposition':`attachment; filename="learnloop-backup-${new Date().toISOString().slice(0,10)}.json"`}:{});
      }
      if (req.method === 'POST' && path === '/api/action') {
        const action = await body(req);
        if(!action || typeof action!=='object' || Array.isArray(action))throw new Problem('A JSON action object is required.');
        if(action?.ownerId && action.ownerId!==userId)throw new Problem('Another tab changed the local profile. Reopen your library; pending work is kept.',401);
        const result = transaction(() => {
          const key = `${action.epoch}:${action.id}`; const requestHash = hash(action);
          const seen = db.prepare('SELECT request_hash,json FROM accepted_actions WHERE owner_id=? AND id=?').get(userId,key);
          if (seen) { if (seen.request_hash !== requestHash) throw new Problem('This action ID was reused for different work.', 409); return { ...JSON.parse(seen.json), duplicate: true }; }
          const lib = get(userId); const result = applyAction(lib, action, now());
          put(lib); db.prepare('INSERT INTO accepted_actions VALUES (?,?,?,?)').run(userId,key, requestHash, JSON.stringify(result)); return result;
        });
        return json(result.conflict||result.settingsConflict ? 409 : 200, { ...result, ...views(get(userId)) });
      }
      if (req.method === 'POST' && path === '/api/preview') {
        const input = await body(req); const lib = get(userId); let summary;
        if (input.mode === 'restore') { const b = validateBackup(input.file); summary = { sets:b.sets.length, items: b.items.length, events: b.events.length, sources: b.sources.length, drafts: b.drafts.length }; }
        else if (input.mode === 'import') summary = importContent(lib, input.file, now(),input.setId);
        else throw new Problem('Choose import or restore.');
        return json(200, { summary, previewHash: hash({file:input.file,mode:input.mode,setId:input.setId||null}), libraryEpoch: lib.epoch, libraryRevision: get(userId).revision });
      }
      if (req.method === 'POST' && ['/api/restore', '/api/import'].includes(path)) {
        const input = await body(req);
        if (input.previewHash !== hash({file:input.file,mode:path==='/api/restore'?'restore':'import',setId:input.setId||null})) throw new Problem('File or destination changed since preview. Preview it again.');
        const result = transaction(() => {
          const lib = get(userId);
          if (input.libraryEpoch !== lib.epoch || input.libraryRevision !== lib.revision) throw new Problem('The library changed after preview. Preview the file again.', 409);
          if (path === '/api/restore') {
            if (input.confirmation !== 'RESTORE') throw new Problem('Type RESTORE to confirm replacement.');
            const restored = structuredClone(validateBackup(input.file));
            restored.ownerId=userId;
            const recoveryName = `before-restore-${Date.now()}-${randomUUID()}.json`;
            writeFileSync(join(dataDir, recoveryName), JSON.stringify(makeBackup(lib), null, 2), { flag: 'wx', mode: 0o600 });
            restored.epoch = randomUUID(); restored.revision++; put(restored);
            return { message: 'Library restored. Other browser sessions must refresh.', recoveryName };
          }
          const summary = importContent(lib, input.file, now(),input.setId); put(lib); return { summary, message: 'Imported as items awaiting review. No grades were imported.' };
        });
        return json(200, { ...result, ...views(get(userId)) });
      }
      throw new Problem('Not found.', 404);
    } catch (e) {
      if(auth&&req.url.startsWith('/auth/google/callback')&&req.headers.accept?.includes('text/html')){
        res.writeHead(e instanceof Problem?e.status:500,{'Content-Type':'text/html; charset=utf-8'});
        res.end('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LearnLoop sign-in</title><link rel="stylesheet" href="/style.css"><main class="page"><h1>Sign-in was not completed.</h1><p>'+(config.publicSignup?'Please try Google sign-in again. If new-account signup is temporarily full, existing learners can still return.':'Try again with your invited Google account. If access has not been set up yet, ask the owner to review your invitation.')+'</p><a class="btn primary" href="/">Return to sign in</a></main></html>');return;
      }
      if(e instanceof Problem&&e.status===429)res.setHeader('Retry-After','60');
      json(e instanceof Problem ? e.status : 500, { error: e instanceof Problem ? e.message : 'Could not save. Your pending work is kept; retry or export it.' });
      if (!(e instanceof Problem)) console.error('LearnLoop request failed; no request or credential details logged.');
    }
  });
  server.requestTimeout=15000;server.headersTimeout=10000;server.keepAliveTimeout=5000;server.maxRequestsPerSocket=1000;
  server.on('close', () => store.close());
  return { server, getLibrary: (owner=DEFAULT_OWNER)=>get(owner) };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.LEARNLOOP_PORT || 8830);
  const config=readConfig();
  const { server } = await createApp({ dataDir: process.env.LEARNLOOP_DATA_DIR || undefined,config });
  server.listen(port, '127.0.0.1', () => console.log(config.mode==='google'?`LearnLoop Google mode: ${config.origin}\nInternal listener: 127.0.0.1:${port}. Live release acceptance is separate. Ctrl+C to stop.`:`LearnLoop local prototype: http://127.0.0.1:${port}\nShared database: local data directory. Hosting and phone access are not configured. Ctrl+C to stop.`));
}
