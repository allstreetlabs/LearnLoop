import {pace,validatePace,exerciseFromForm,clozeParts,checkCloze,checkOrder,shuffledOrder} from './learning.js';
import {practiceFields,practiceLibrary,drillScreen,preferencesScreen,dataView,accountView,courseInviteView} from './screens.js';
import {canOpenOffline,signInScreen,signOutScreen} from './account.js';
import {sessionCurrent,selfCheckPoints,extraFor} from './sections.js';
import {sectionsView,studyView,progressView} from './section-screens.js';
import {DEFAULT_SUBJECTS,validateCourse} from './course-schema.js';
import {builderView,createEditor,collectEditor,newIdea} from './course-builder.js';
import {courseTarget} from './library-navigation.js';
import {sections} from './sections.js';
import {catalogScreen,adminCatalogScreen,catalogMatches} from './catalog-ui.js';
import {spanishStarterId} from './spanish-a1-support.js';
const app = document.querySelector('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uuid = () => crypto.randomUUID();
const current = i => i.revisions.at(-1);
const stageName = { review: 'Review', choice: 'First check', repeat: 'Repeat check', recall: 'Recall' };
let ownerId='local-owner', profile={id:'local-owner',name:'My personal library'}, profiles=[], activeSetId='',publicSignup=false,initialSubjectId='';
let db, database;
function openDatabase() {
  if(database)return database;
  database=new Promise((resolve,reject)=>{
    const r=indexedDB.open('learnloop-device',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('kv');
    r.onsuccess=()=>{
      const connection=r.result;db=connection;
      // Clear-Site-Data can close other tabs' connections. Future operations reopen;
      // never retry an old write, which could resurrect data after sign-out.
      const forget=()=>{if(db===connection){db=undefined;database=undefined;}};
      connection.onclose=forget;
      connection.onversionchange=()=>{connection.close();forget();};
      resolve(connection);
    };
    r.onerror=()=>{database=undefined;reject(r.error);};
  });
  return database;
}
async function rawRead(key) { const connection=await openDatabase(); return new Promise((resolve, reject) => { const r = connection.transaction('kv').objectStore('kv').get(key); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); }
async function rawSave(values) { const connection=db||await openDatabase(); return new Promise((resolve, reject) => { const t = connection.transaction('kv', 'readwrite'); for (const [k,v] of Object.entries(values)) t.objectStore('kv').put(v,k); t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); }); }
const storageKey=k=>k==='device'?k:`${ownerId}:${k}`;
const read=k=>rawRead(storageKey(k));
const save=values=>rawSave(Object.fromEntries(Object.entries(values).map(([k,v])=>[storageKey(k),v])));
async function migrateDeviceCache(){
  if(await rawRead('scoped-storage-v2'))return;
  await openDatabase();
  const old=await new Promise((resolve,reject)=>{const t=db.transaction('kv'),r=t.objectStore('kv').openCursor(),values={};r.onsuccess=()=>{const c=r.result;if(c){if(['library','pending','editor','rejected','setAside','exportInitiatedAt'].includes(c.key)||String(c.key).startsWith('attempt:'))values[`local-owner:${c.key}`]=c.value;c.continue();}else resolve(values);};r.onerror=()=>reject(r.error);});
  // Old keys remain as recovery evidence. The marker prevents replaying them.
  await rawSave({...old,'scoped-storage-v2':true});
}
// A single IndexedDB transaction prevents two tabs from overwriting each other's outbox.
async function changePending(change) {
  await openDatabase();
  return new Promise((resolve,reject)=>{
    const t=db.transaction('kv','readwrite'),store=t.objectStore('kv'),key=storageKey('pending'),r=store.get(key);let next,problem;
    r.onsuccess=()=>{try{next=change(r.result||[]);store.put(next,key);}catch(e){problem=e;t.abort();}};
    t.oncomplete=()=>{pending=next;resolve(next);};t.onerror=()=>reject(problem||t.error);t.onabort=()=>reject(problem||t.error);
  });
}
let lib = null, pending = [], device, connected = false, authNeeded = false, busy = false, syncing = false;
let syncPromise=null,pendingSyncNotice=null;
let view = 'sections', selected = null, filter = 'all', search = '', practice = null, summary = null, formValue = null, preview = null, error = '', storagePersistent = false;
let sessionCount = 0, sessionStarted = null, lastRejected = null, dueOnly=false;
let fileMode='import';
let drill=null,paceDraft=null,paceDraftVersion=0,backupText='',importDraft='';
let lessonSessionId='',lessonDraft={},lessonDraftKey='',setDraft={},lessonFocusAfterRender='';
let shelfQuery='',favoritesOnly=false,shelfFocusAfterRender='';
let subjectCatalog=DEFAULT_SUBJECTS,browseGroups=[],librarySubjectId='',libraryCourseId='',coursePositions={};
let inviteState=null;
let courseWelcome=null,spanishPreference='auto';
let courseEditors={},courseEditor=null,builderList=true,builderPreview=null,builderPreviewIndex=0;
let permissions={manageCatalog:false},curatedCourseIds=[],catalogState=null,adminCatalogState=null;
const editorKey=editor=>editor.cacheKey||editor.definition.id+'@'+editor.definition.version;
const localEditorFor=(id,version)=>courseEditors[id+'@'+version]||Object.values(courseEditors).find(e=>e.scope!=='catalog'&&e.definition.id===id&&e.definition.version===version);
function sameCourseDraft(a,b){try{return JSON.stringify(validateCourse(a,{draft:true,subjects:subjectCatalog}))===JSON.stringify(validateCourse(b,{draft:true,subjects:subjectCatalog}));}catch{return false;}}
async function loadCourseEditors(){courseEditors=await read('courseEditors')||{};courseEditor=structuredClone(courseEditors[await read('activeCourseEditor')]||null);coursePositions=await read('coursePositions')||{};subjectCatalog=await read('subjectCatalog')||DEFAULT_SUBJECTS;browseGroups=await read('browseGroups')||[];spanishPreference=await read('spanishPreference')||'auto';}
async function persistCourseEditor(){if(!courseEditor)return;courseEditors[editorKey(courseEditor)]=structuredClone(courseEditor);await save({courseEditors,activeCourseEditor:editorKey(courseEditor)});}
async function keepCourseEditor(){if(!courseEditor)return;if(view==='course-builder'&&!builderList)collectEditor(courseEditor,app.querySelector('#course-builder-form'));await persistCourseEditor();}
function activeLesson(){return lib?.lessonSessions?.find(s=>s.id===lessonSessionId)||null;}
function lessonRefreshKey(){const s=activeLesson();return lib?`${lib.epoch}:${s?.id}:${s?.version}:${s?sessionCurrent(lib,s):''}`:'';}
async function loadLessonDraft(){const s=activeLesson(),key=s?`section-draft:${lib.epoch}:${s.id}:${s.cursor}`:'';if(key!==lessonDraftKey){lessonDraftKey=key;lessonDraft=key?await read(key)||{}:{};}}
async function keepLessonDraft(){if(lessonDraftKey)await save({[lessonDraftKey]:lessonDraft});}
async function chooseLesson(id){await keepLessonDraft();lessonSessionId=id;const round=lib.lessonSessions.find(s=>s.id===id),course=sections(lib).find(c=>c.sections.some(s=>s.id===round?.sectionId));if(course){coursePositions[course.id]=id;await save({coursePositions});}await save({selectedLesson:id});await loadLessonDraft();view='today';practice=null;drill=null;render(true);if(busy)lessonFocusAfterRender='main';}
function pendingLessonError(action){const message='Your progress is saved on this device. Reconnect to sync it before continuing.';pendingSyncNotice={id:action.id,action,message};return new Error(message);}
async function actionHash(action){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(action)));return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');}
async function reconcileSyncNotice(receipt){
  const notice=pendingSyncNotice;if(!notice||notice.action.ownerId!==ownerId||notice.action.epoch!==lib?.epoch)return;
  const queued=await read('pending')||[];if(queued.some(a=>a.id===notice.id))return;
  const fingerprint=await actionHash(notice.action);
  if(notice!==pendingSyncNotice||notice.action.ownerId!==ownerId||notice.action.epoch!==lib?.epoch)return;
  const accepted=receipt?.accepted===true&&receipt.id===notice.id&&receipt.epoch===notice.action.epoch&&receipt.requestHash===fingerprint;
  if(accepted){if(error===notice.message)error='';pendingSyncNotice=null;return;}
  const rejected=(await read('rejected')||[]).find(r=>r.action?.id===notice.id&&JSON.stringify(r.action)===JSON.stringify(notice.action));
  if(rejected&&notice===pendingSyncNotice&&notice.action.ownerId===ownerId&&notice.action.epoch===lib?.epoch){if(error===notice.message)error=rejected.error;pendingSyncNotice=null;}
}
async function beginLesson(sectionId,mode,restart,welcomed=false){
  const course=sections(lib).find(c=>c.sections.some(s=>s.id===sectionId));
  if(!welcomed&&course?.id===spanishStarterId&&(mode||'learn')==='learn'&&
    !(lib.lessonSessions||[]).some(round=>course.sections.some(s=>s.id===round.sectionId))){
    courseWelcome={sectionId,mode,restart};view='course-welcome';render(true);return;
  }
  const saved=await act('lesson',{command:'begin',sectionId,mode,restart});
  if(pending.some(a=>a.id===saved.id))throw pendingLessonError(saved);
  const session=lib.lessonSessions.findLast(s=>s.sectionId===sectionId&&s.mode===(mode||'learn')&&!s.completedAt&&sessionCurrent(lib,s));
  await chooseLesson(session.id);
}
async function lessonCommand(command,extra={}){const s=activeLesson();if(!s)throw new Error('Choose a section first.');await keepLessonDraft();const saved=await act('lesson',{command,sessionId:s.id,sessionVersion:s.version,...extra});if(pending.some(a=>a.id===saved.id))throw pendingLessonError(saved);await loadLessonDraft();render(true);lessonFocusAfterRender=command==='check'?'feedback':'main';}
let authMode='unknown',sessionExpiresAt=0,accountGeneration=0,hostedUnlocked=false;
const accountChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('learnloop-account'):null;
function lockHosted(){
  inviteState=null;
  courseWelcome=null;spanishPreference='auto';
  pendingSyncNotice=null;
  permissions={manageCatalog:false};curatedCourseIds=[];catalogState=null;adminCatalogState=null;
  accountGeneration++;
  shelfQuery='';favoritesOnly=false;shelfFocusAfterRender='';
  lessonSessionId='';lessonDraft={};lessonDraftKey='';setDraft={};
  courseEditors={};courseEditor=null;builderPreview=null;libraryCourseId='';librarySubjectId='';coursePositions={};subjectCatalog=DEFAULT_SUBJECTS;browseGroups=[];
  hostedUnlocked=false;
  connected=false;authNeeded=true;lib=null;pending=[];practice=null;drill=null;formValue=null;paceDraft=null;backupText='';importDraft='';preview=null;view='today';
}
if(accountChannel)accountChannel.onmessage=()=>{if(authMode==='google'){save({authDenied:true}).catch(()=>{});lockHosted();render();}};
const date = v => v ? new Date(v).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Not scheduled';
function historyDescription(event){
  if(event.kind!=='practice')return event.kind;
  const kind=event.exerciseKind==='cloze'?'fill the gap':'process ordering';
  const outcome={matched:'matched saved answer',review:'compare with reference',revealed:'answer revealed'}[event.outcome]||event.outcome;
  return `extra practice · ${kind} · ${outcome}${event.hintUsed?' · hint used':''}`;
}
const now = () => Date.now();
function day(v) { return new Intl.DateTimeFormat('en-CA', { timeZone: lib.settings.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(v)); }
function gateOpen(i) {
  return !i.gate || now() - +new Date(i.gate.at) >= 600000 || new Set(lib.events.filter(e => e.seq > i.gate.seq && e.itemId !== i.id && ['choice','recall'].includes(e.kind)).map(e => e.itemId)).size >= 2;
}
function conflicts(i) { return lib.conflicts.filter(c => c.itemId === i.id && !c.resolvedAt); }
function available(i) {
  if (i.suspended || conflicts(i).length || pending.some(a => a.itemId === i.id)) return false;
  if (i.stage === 'review') return connected && lib.events.filter(e => e.kind === 'review' && day(e.at) === day(now())).length < lib.settings.newPerDay;
  if (!gateOpen(i)) return false;
  if (!connected && i.stage !== 'recall') return false;
  return i.stage !== 'recall' || !i.card || +new Date(i.card.due) <= now();
}
function queue(exclude) {
  const rank = i => i.stage === 'recall' ? 0 : i.stage === 'review' ? 2 : 1;
  return lib.items.filter(i => i.id !== exclude && inSet(i) && available(i)).sort((a,b) => rank(a)-rank(b) || +new Date(a.card?.due || 0)-+new Date(b.card?.due || 0) || a.order-b.order);
}
const inSet=i=>!activeSetId||(i.setId||lib.sets?.[0]?.id)===activeSetId;
function ensureSets(){
  if(!lib)return;
  lib.sets||=[{id:'legacy',title:lib.items[0]?.subject||'My learning'}];
  if(activeSetId&&!lib.sets.some(s=>s.id===activeSetId))activeSetId='';
}
function setPicker(){return `<div class="set-controls"><label for="set-picker">Learning set</label><div class="row"><select id="set-picker" class="grow"><option value="">All learning sets</option>${lib.sets.map(s=>`<option value="${esc(s.id)}" ${s.id===activeSetId?'selected':''}>${esc(s.title)} (${lib.items.filter(i=>(i.setId||lib.sets[0].id)===s.id).length})</option>`).join('')}</select><button class="btn" data-do="sets">Manage sets</button></div></div>`;}
function setsScreen(){return `<p class="eyebrow">Build your library</p><h1>One set for each curiosity.</h1><p class="muted">Keep related ideas together. Your introduction limit and progress belong to this profile across all sets.</p><div class="stack">${lib.sets.map(s=>`<button class="item-row" data-set="${esc(s.id)}"><strong>${esc(s.title)}</strong><span class="small muted">${lib.items.filter(i=>i.setId===s.id).length} items · ${esc(s.description||'Personal learning set')}</span></button>`).join('')}</div><form id="set-form" class="card section"><h2>Create a learning set</h2><label for="set-title">Set title</label><input id="set-title" name="title" maxlength="200" placeholder="What my agents are building" value="${esc(setDraft.title||'')}" required><label for="set-description">What do you want to understand?</label><textarea id="set-description" name="description" maxlength="1000">${esc(setDraft.description||'')}</textarea><button class="btn primary section" type="submit" ${connected?'':'disabled'}>Create learning set</button></form>`;}
function profilesScreen(){return `<p class="eyebrow">On this computer</p><h1>Local learning profiles.</h1><div class="callout">These profiles test separate progress locally. They are not Google sign-in or secure shared-device accounts. Another tab changing profiles pauses this tab until you reopen yours.</div><div class="stack section">${profiles.map(p=>`<button class="item-row" data-profile="${esc(p.id)}"><strong>${esc(p.name)}${p.id===ownerId?' · current':''}</strong><span class="small muted">Private library and progress for this local profile</span></button>`).join('')}</div><form id="profile-form" class="card section"><h2>Try a separate local profile</h2><label for="profile-name">Name</label><input id="profile-name" name="name" maxlength="80" required><p class="small muted section">Starts with its own copy of the 24 starter items. It shares no notes, grades or return times with the current profile.</p><button class="btn primary section" type="submit">Create local profile</button></form>`;}
async function activateProfile(input){
  if(authMode==='google')throw new Error('Use Google sign-in for this library.');
  pending=await read('pending')||[];
  if(pending.length)throw new Error('Sync pending work in this profile before switching. Your drafts and attempts are kept.');
  const result=await request('/api/session',input);
  ownerId=result.library.ownerId;profile=result.profile;
  inviteState=null;
  courseWelcome=null;
  pendingSyncNotice=null;
  await rawSave({activeOwner:ownerId});
  pending=await read('pending')||[];activeSetId=await read('selectedSet')||'';
  practice=null;drill=null;paceDraft=null;backupText='';importDraft='';formValue=null;preview=null;view='sections';shelfQuery='';favoritesOnly=false;shelfFocusAfterRender='';lessonSessionId=await read('selectedLesson')||'';lessonDraftKey='';setDraft=await read('setDraft')||{};
  await accept(result);await sync();await loadLessonDraft();await loadCourseEditors();render(true);
}
function status(i) {
  if (pending.some(a => a.itemId === i.id)) return 'Pending sync';
  if (conflicts(i).length) return 'Review a conflict';
  if (i.suspended) return 'Paused · repair prompt';
  if (!gateOpen(i)) return 'Return after other questions';
  if (i.stage === 'recall' && i.card) return +new Date(i.card.due) <= now() ? 'Recall due' : `Return ${date(i.card.due)}`;
  return stageName[i.stage];
}
function notify(message) { const n = document.querySelector('#notice'); n.textContent = message; n.classList.add('visible'); clearTimeout(notify.timer); notify.timer = setTimeout(() => {n.classList.remove('visible');n.textContent='';}, 6000); }
function clearNotice(){clearTimeout(notify.timer);const n=document.querySelector('#notice');n?.classList.remove('visible');if(n)n.textContent='';}
async function request(path, data) {
  const generation=accountGeneration;
  const r = await fetch(path, { method: data === undefined ? 'GET' : 'POST', credentials: 'same-origin', cache: 'no-store', ...(data !== undefined ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}), signal: AbortSignal.timeout(12000) });
  const result = await r.json();
  if(authMode==='google'&&generation!==accountGeneration)throw Object.assign(new Error('The account changed. Sign in again.'),{status:401,accountLocked:true});
  if (r.status === 401) {authNeeded = true;if(authMode==='google'){await save({authDenied:true}).catch(()=>{});if(generation===accountGeneration){lockHosted();render();}}}
  if (!r.ok && !result.conflict && !result.settingsConflict) { const e = new Error(result.error || 'Could not save.'); e.status = r.status; throw e; }
  return result;
}
async function accept(result) {
  if (!result.library) return;
  if(result.library.ownerId!==ownerId){authNeeded=true;connected=false;if(authMode==='google')lockHosted();throw new Error('Another tab changed the account. Sign in again; the previous account’s pending work is kept separately.');}
  // An older successful response must not move this owner's current epoch backward.
  if(lib?.ownerId===result.library.ownerId&&lib.epoch===result.library.epoch&&Number.isSafeInteger(lib.revision)&&Number.isSafeInteger(result.library.revision)&&result.library.revision<lib.revision){connected=true;authNeeded=false;return;}
  lib = result.library; connected = true; authNeeded = false;
  permissions=result.permissions||{manageCatalog:false};curatedCourseIds=result.curatedCourseIds||[];
  if(initialSubjectId){libraryCourseId='';librarySubjectId=initialSubjectId;view='sections';initialSubjectId='';}
  profile=result.profile||profile;ensureSets();
  if(result.browseGroups){browseGroups=result.browseGroups;await save({browseGroups});}
  if(result.subjects){subjectCatalog=result.subjects;await save({subjectCatalog});}
  await save({ library: lib, profile });
}
async function refresh(renderAfter = true) {
  if(authMode==='google'&&!hostedUnlocked)return;
  if(authMode==='google'&&lib&&sessionExpiresAt<=now()){lockHosted();render();return;}
  if (syncing||busy) return;
  const lessonBefore=lessonRefreshKey();
  const errorBefore=error;
  const context={ownerId,generation:accountGeneration,epoch:lib?.epoch};let admitted=false;
  const sameContext=()=>ownerId===context.ownerId&&accountGeneration===context.generation&&lib?.epoch===context.epoch;
  const notice=pendingSyncNotice,path=notice?'/api/state?receiptEpoch='+encodeURIComponent(notice.action.epoch)+'&receiptId='+encodeURIComponent(notice.id):'/api/state';
  try { const result=await request(path);if(!sameContext())return;admitted=true;await accept(result);await sync();await reconcileSyncNotice(result.actionReceipt); }
  catch(e) { if(ownerId!==context.ownerId||accountGeneration!==context.generation||(!admitted&&!sameContext()))return;connected = false; if (e.status !== 401 && !lib) error = 'The local server is unavailable. Start LearnLoop and try again.'; }
  if(ownerId!==context.ownerId||accountGeneration!==context.generation)return;
  await loadLessonDraft();
  if (renderAfter && !practice && !['add','edit','data','account','course-invites','course-welcome','drill','preferences','sets','course-builder'].includes(view) && (!(view==='today'&&activeLesson())||lessonBefore!==lessonRefreshKey()||errorBefore!==error)) render();
}
async function sync() {
  if (syncPromise) return syncPromise;
  if (!connected) return;
  syncing = true;
  const job=(async()=>{
    pending=await read('pending')||[];
    while (pending.length) {
      const action = pending[0];
      if (action.epoch !== lib.epoch) break;
      try {
        const result = await request('/api/action', action);
        await accept(result);
        await changePending(list=>list.filter(a=>a.id!==action.id));
        if(pendingSyncNotice?.id===action.id){if(error===pendingSyncNotice.message)error='';pendingSyncNotice=null;}
        if (result.conflict) notify('Another session changed an item. Review the conflict in Library.');
        if(result.settingsConflict)lastRejected={id:action.id,message:result.message};
      } catch(e) {
        if (e.status && [400,403,404,415].includes(e.status)) {
          lastRejected={id:action.id,message:e.message};
          await save({rejected:[...(await read('rejected')||[]),{action,error:e.message}]});
          await changePending(list=>list.filter(a=>a.id!==action.id));
        }
        if (!e.status || e.status >= 500 || e.status === 401) connected = false;
        if(!e.status){notify('Connection unavailable. Pending work is kept on this device.');}else error=e.message;
        break;
      }
    }
  })();
  syncPromise=job;
  try { await job; } finally { if(syncPromise===job)syncPromise=null;syncing=false; }
}
async function act(type, data = {}, item = null, version = item?.version, epoch = lib?.epoch) {
  if (!lib) throw new Error('Open the library first.');
  if(authMode==='google'&&sessionExpiresAt<=now()){lockHosted();throw new Error('Sign in again to continue. Pending work is kept.');}
  const action = { id: uuid(), epoch, ownerId, device, type, ...data, ...(item ? { itemId: item.id, version, contentRevision:current(item).revision } : {}) };
  if (!connected && !['recall','draft','practice'].includes(type)) throw new Error('This step needs the shared library. Reconnect to continue.');
  // Persist before showing success. Raw attempted prose is never part of an action.
  await changePending(list=>{
    if(item&&['choice','recall','review'].includes(type)&&list.some(a=>a.itemId===item.id))throw new Error('This item has pending work in another tab. Sync it first; your answer draft is kept.');
    if(type==='lesson'&&list.some(a=>a.type==='lesson'&&(a.sessionId===action.sessionId||a.command==='begin')))throw new Error('This section has pending work. Reconnect and sync before checking it again; your draft is kept.');
    return [...list,action];
  });
  await sync();
  // A flight already in progress may have read the old queue before this write.
  // Re-read persisted state, then drain this action instead of treating it as offline.
  pending=await read('pending')||[];
  if(connected&&pending.some(a=>a.id===action.id))await sync();
  if(lastRejected?.id===action.id)throw new Error(lastRejected.message);
  return action;
}
function shell(content){
 const locked=authMode==='google'&&!lib;
  const sectionViews=['sections','library','sets','add','edit','data','profiles','detail','lab','drill','preferences','course-builder','catalog','admin-catalog'];
 const selected=['account','course-invites'].includes(view)?'':view==='progress'?'progress':sectionViews.includes(view)?'sections':'today';
 const tabs=[['today','Study'],['sections','Library'],['progress','Progress']].map(([k,title])=>'<button data-nav="'+k+'" '+(selected===k?'aria-current="page"':'')+'>'+title+'</button>').join('');
 const message=error?'<div role="alert" id="app-error" tabindex="-1" class="error-box">'+esc(error)+' <button class="text-link" data-do="clear-error">Dismiss</button></div>':'';
 const status=lib&&(pending.length||!connected)?'<p role="status" class="msg">'+(pending.length?pending.length+' changes awaiting sync.':'Offline · saved copy')+' <button class="text-link" data-nav="data">Details</button></p>':'';
 const secondary=sectionViews.includes(view)&&view!=='sections';
 const back=secondary?'<button class="text-link back" data-library-home>‹ Library</button>':'';
 const account=lib?'<button class="text-link account-link" data-nav="account" '+(view==='account'?'aria-current="page"':'')+'>My Account</button>':'<span class="study">Your learning</span>';
 const inLesson=(view==='today'&&activeLesson())||['practice','drill'].includes(view);
 const footer=inLesson?'':'<footer class="initiative-footer">An initiative of <a href="https://allstreetlabs.com/" target="_blank" rel="noopener noreferrer">AllStreet Labs</a></footer>';
 return '<header><span class="brand">LearnLoop</span>'+account+'</header><main tabindex="-1" id="main">'+message+status+back+(secondary?'<div class="utilities">'+content+'</div>':content)+footer+'</main>'+(locked?'':'<nav aria-label="Main"><div class="tabs">'+tabs+'</div></nav>');
}
function spanishWelcome(){
  const action=courseWelcome?.sectionId?'Start learning':courseWelcome?.back==='today'?'Return to lesson':'Back to course';
  return `<article class="card"><div class="kicker">Spanish A1 · First conversations</div><h1>How to practice</h1>
    <p>Read an example, try a few activities, then answer from memory. You can usually say your answer aloud.</p>
    <p>Try ES or EN to switch the instructions. Answers stay in Spanish.</p>
    <div class="passage"><p id="welcome-example"><span lang="en">Choose a greeting.</span><span lang="es" hidden>Elige un saludo.</span></p>
      <button class="passage-toggle" type="button" data-passage="welcome-example" data-source-label="EN" data-source-name="Show the example in English" aria-pressed="false" aria-controls="welcome-example" aria-label="Show the example in Spanish">ES</button></div>
    <button type="button" class="btn primary" data-welcome-continue>${action}</button>
    <details><summary>Instruction language</summary><label for="spanish-instructions">Start new instructions in</label>
      <select id="spanish-instructions">${[['auto','Course default'],['en','English'],['es','Spanish']].map(([id,label])=>`<option value="${id}" ${spanishPreference===id?'selected':''}>${label}</option>`).join('')}</select>
      <p class="small muted">This preference is saved for your account on this device.</p></details></article>`;
}
function flow(stage) { return `<div class="flow" aria-label="Learning progression">${[['review','Review'],['choice','Check'],['repeat','Repeat'],['recall','Recall']].map(([k,v])=>`<span ${stage===k?'class="active" aria-current="step"':''}>${v}</span>`).join('')}</div>`; }
function sources(c) {
  return `<details><summary>Read the source</summary><p class="small muted">${esc(c.basis?.replaceAll('_',' ') || 'Personal note')} · revision ${c.revision}. Sources were checked during authoring; links are not monitored.</p>${c.source_refs.map(ref => { const s = lib.sources.find(s => s.id === ref.source_id); if (!s) return '<p>Source missing. Review this item.</p>'; return `<div class="source">${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>` : `<strong>${esc(s.title)} · unverified note</strong>`}<p>${esc(ref.locator)}</p><p class="muted">${esc(s.version)}${s.checked_on ? ` · checked ${esc(s.checked_on)}` : ''}</p><p class="muted">${esc(s.scope)}</p>${s.excerpt ? `<details><summary>Saved excerpt</summary><p class="preserve">${esc(s.excerpt)}</p></details>` : ''}</div>`; }).join('')}<p class="small muted">${esc(c.variation)}</p></details>`;
}
function row(i) { return `<button class="item-row" data-item="${esc(i.id)}"><span class="item-meta"><span>${esc(i.id.startsWith('DCF-') ? i.id : 'My note')} · ${esc(stageName[i.stage])}</span><span>${esc(status(i))}</span></span><strong>${esc(current(i).prompt)}</strong></button>`; }
function today() {
  const pref=pace(lib.settings),items=lib.items.filter(inSet),q=queue();
  const due=items.filter(i=>i.stage==='recall'&&available(i));
  const learning=items.filter(i=>['choice','repeat'].includes(i.stage)||(i.stage==='recall'&&!i.card));
  const introduced=lib.events.filter(e=>e.kind==='review'&&day(e.at)===day(now())).length;
  const remaining=Math.max(0,pref.newPerDay-introduced);
  const successes=lib.events.filter(e=>e.kind==='recall'&&e.rating!=='Again'&&items.some(i=>i.id===e.itemId));
  const delayed=successes.filter(e=>e.before?.last_review&&+new Date(e.at)-+new Date(e.before.last_review)>=86400000).length;
  const misses=items.map(i=>({i,e:lib.events.filter(e=>e.itemId===i.id&&e.kind==='recall'&&e.contentRevision===current(i).revision).at(-1)})).filter(x=>x.e?.rating==='Again');
  const upcoming=items.filter(i=>!i.suspended&&!conflicts(i).length&&!pending.some(a=>a.itemId===i.id)&&i.stage!=='review').map(i=>({i,at:Math.max(i.card?+new Date(i.card.due):0,!gateOpen(i)?+new Date(i.gate.at)+600000:0)})).filter(x=>x.at>now()).sort((a,b)=>a.at-b.at);
  const otherItems=lib.items.filter(i=>!inSet(i)&&available(i));
  const otherReady=otherItems.filter(i=>i.stage!=='review').length+Math.min(remaining,otherItems.filter(i=>i.stage==='review').length);
  let pause;
  if(pending.length)pause='Some work is pending sync. Keep this device copy until the shared library accepts it.';
  else if(!connected)pause='Using the offline copy. Due recall and extra practice are available; reconnect for new introductions and choice checks.';
  else if(upcoming.length)pause=`Next time-based return: ${date(upcoming[0].at)}. Some introductory checks can open sooner after two other scheduled questions.`;
  else if(pref.newPerDay===0)pause='New introductions are paused in your learning preferences. Existing due work will still return.';
  else if(!remaining)pause=`Today’s new-idea limit is reached. It resets on the next library day (${lib.settings.timeZone}).`;
  else pause=items.length?'You’re caught up in this set for now. Browse your notes, try extra practice, or check another set.':'This set is ready for your first idea.';
  return `${setPicker()}<div class="row between"><p class="eyebrow">Today · ${new Date().toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})}</p><button class="plain small" data-do="preferences">Adjust pace</button></div>
    <div class="card hero"><p class="eyebrow">${esc(activeSetId?lib.sets.find(s=>s.id===activeSetId)?.title:'Your learning, connected')}</p><h1>Learn a little.<br>Remember more.</h1><p>${pref.sessionMinutes} minutes · up to ${pref.sessionAttempts} scheduled practice attempts.</p><p class="small muted">${due.length} recall ready · ${learning.length} being introduced · ${remaining} new ideas left today</p><div class="actions"><button class="btn primary" data-do="start" ${q.length?'':'disabled'}>${due.length?'Review what’s due':q.length?'Start a short session':'Nothing ready in this view'} →</button>${!items.length?'<button class="btn" data-nav="add">Add your first idea</button>':''}</div>${!q.length?`<p class="small section">${esc(pause)}</p>`:''}${otherReady?`<button class="plain" data-do="all-sets">${otherReady} available in other sets · review all sets →</button>`:''}</div>
    <div class="stats"><div class="metric"><strong>${due.length}</strong><span class="small muted">recall ready</span></div><div class="metric"><strong>${remaining}</strong><span class="small muted">new-idea allowance</span></div><div class="metric"><strong>${delayed}</strong><span class="small muted">delayed recall successes</span></div></div>
    ${misses.length?`<section class="section"><h2>Worth revisiting</h2><div class="stack">${misses.slice(0,3).map(({i,e})=>`<div>${row(i)}${e.missed?.length?`<p class="small muted missed-ideas">Missing ideas: ${esc(e.missed.map(n=>current(i).required_points[n]).filter(Boolean).join(' · '))}</p>`:''}</div>`).join('')}</div></section>`:''}
    ${upcoming.length?`<section class="section"><h2>Coming back next</h2><div class="stack">${upcoming.slice(0,3).map(({i,at})=>`<button class="item-row" data-item="${esc(i.id)}"><span class="item-meta">${esc(date(at))} · ${esc(stageName[i.stage])}</span><strong>${esc(current(i).prompt)}</strong></button>`).join('')}</div><p class="small muted section">Based on saved progress. Opening an item here is reading, not a graded recall.</p></section>`:''}
    <section class="section"><div class="row between"><h2>Another way to practise</h2><button class="plain" data-nav="lab">Explore practice →</button></div><p class="muted">Fill a short gap or order a process. These optional checks prepare you for explaining an idea without cues; they do not advance the recall schedule.</p></section>
    <details class="section"><summary>How scheduled learning works</summary><div class="steps"><b>1</b><div><strong>Review the idea</strong><p class="small muted">Read a concise answer, explanation and source.</p></div></div><div class="steps"><b>2</b><div><strong>Check, then revisit</strong><p class="small muted">Guided introduction uses choice checks after other questions or a gap. Recall first skips those checks for new introductions.</p></div></div><div class="steps"><b>3</b><div><strong>Recall without choices</strong><p class="small muted">Type or answer aloud, compare required ideas and self-rate. Missing or guessed ideas mean Again.</p></div></div><p class="small muted">Delayed successes require at least 24 hours after a prior recall attempt. Counts describe history, not proof of learning effectiveness.</p></details>`;
}
function library() {
  const rows = lib.items.filter(i => inSet(i) && (filter==='all'||filter==='recall' && i.stage==='recall'||filter==='attention' && (i.suspended||conflicts(i).length||lib.events.filter(e=>e.itemId===i.id&&e.kind==='recall').at(-1)?.rating==='Again')) && `${current(i).prompt} ${i.subject} ${current(i).section}`.toLowerCase().includes(search.toLowerCase()));
  const sections = [...new Set(rows.map(i=>current(i).section))];
  return `<p class="eyebrow">Your library</p><h1>See the whole flow.</h1><p class="muted">Browse freely. Reading an answer here doesn’t count as a recall attempt.</p>${setPicker()}<label class="sr" for="search">Search your library</label><input id="search" type="search" placeholder="Search prompts or subjects" value="${esc(search)}"><div class="filter">${[['all','All items'],['recall','Recall stage'],['attention','Needs attention']].map(([id,t])=>`<button data-filter="${id}" aria-pressed="${filter===id}">${t}</button>`).join('')}</div>${sections.map(s=>`<section class="section"><p class="eyebrow">${esc(s)}</p><div class="stack">${rows.filter(i=>current(i).section===s).map(row).join('')}</div></section>`).join('')}${!rows.length?'<div class="empty"><p class="muted">No items in this view yet.</p><button class="btn" data-nav="add">Add an idea to this set</button></div>':''}${lib.drafts.length?`<section class="section"><h2>Captured notes</h2><div class="stack">${lib.drafts.map(d=>`<div class="card"><strong>${esc(d.title)}</strong><p class="small preserve">${esc(d.excerpt).slice(0,300)}</p><button class="plain" data-draft="${esc(d.id)}">Turn into a recall item →</button></div>`).join('')}</div></section>`:''}`;
}
function detail() {
  const i=lib.items.find(i=>i.id===selected); if(!i){view='library';return library();}
  const c=current(i); const history=lib.events.filter(e=>e.itemId===i.id).slice(-12).reverse();
  return `<button class="plain" data-nav="library">← Library</button><div class="row between"><p class="eyebrow">${esc(c.section)}</p><span class="pill">${esc(status(i))}</span></div><h1>${esc(c.prompt)}</h1>${flow(i.stage)}${conflicts(i).map(co=>`<div class="error-box"><h3>Two sessions changed this item</h3><p class="small">Preserved ${esc(co.attempted.type)}${co.attempted.rating?' · '+esc(co.attempted.rating):''} attempt at ${esc(date(co.at))}. It has not changed the schedule. The shared library is at version ${i.version}; this attempt started at ${esc(co.expectedVersion)}.</p><div class="actions"><button class="btn" data-resolve="${esc(co.id)}" data-resolution="keep">Keep shared schedule</button><button class="btn" data-resolve="${esc(co.id)}" data-resolution="relearn">Reset for relearning</button></div></div>`).join('')}<div class="card"><p class="eyebrow">Reference answer · reading only</p><p class="answer preserve">${esc(c.answer)}</p><p class="muted preserve">${esc(c.explanation)}</p><h3>Required ideas</h3><ul>${c.required_points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>${sources(c)}</div><div class="actions"><button class="btn primary" data-practice="${esc(i.id)}" ${available(i)?'':'disabled'}>Continue ${esc(stageName[i.stage].toLowerCase())}</button>${lib.sets.find(s=>s.id===i.setId)?.courseDefinition?`<button class="btn" data-builder-edit="${esc(i.setId)}">Edit this course</button>`:`<button class="btn" data-edit="${esc(i.id)}">Correct this item</button>`}${c.practice&&c.practice.kind!=='match'?`<button class="btn" data-drill="${esc(i.id)}">Try extra practice</button>`:''}${i.suspended?'<button class="btn" data-do="resume">Relearn after reviewing</button>':''}</div><p class="small muted section">Corrections preserve older revisions and attempts. This prototype treats every saved correction as a meaning change and restarts learning.</p><details><summary>History &amp; revisions</summary>${history.length?history.map(e=>`<div class="history">${esc(date(e.at))} · ${esc(historyDescription(e))}${e.rating?' · '+esc(e.rating):''}${typeof e.correct==='boolean'?' · '+(e.correct?'correct choice':'incorrect choice'):''} · revision ${esc(e.contentRevision)}</div>`).join(''):'<p class="small muted">No practice attempts yet.</p>'}${i.revisions.slice().reverse().map(r=>`<details><summary>Content revision ${r.revision}</summary><p class="small">${esc(r.changeReason)}</p><p class="small preserve">${esc(r.answer)}</p>${sources(r)}</details>`).join('')}</details>`;
}
function practiceScreen() {
  const p=practice, i=p.item, c=current(i);
  let body='';
  if(p.stage==='review') body=`<p class="eyebrow">Start with the idea</p><h1>${esc(c.prompt)}</h1><div class="answer-box"><p class="answer preserve">${esc(c.answer)}</p></div><p class="preserve muted">${esc(c.explanation)}</p><h3>Look for these connections</h3><ul>${c.required_points.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>${sources(c)}<div class="actions"><button class="btn primary" data-do="reviewed">I’ve reviewed this →</button></div><p class="small muted section">Reading prepares you for practice. It isn’t a recall success.</p>`;
  else if(['choice','repeat'].includes(p.stage)) {
    body=`<p class="eyebrow">${p.stage==='repeat'?'Revisit after a gap':'Check your understanding'}</p><h1>${esc(c.choice.question)}</h1><p class="muted small">Choose the most useful answer for the situation.</p>${p.options.map((o,n)=>`<button class="option ${p.chosen===o.id?'chosen':''}" data-choice="${esc(o.id)}" ${p.chosen?'disabled':''}><span class="letter">${String.fromCharCode(65+n)}</span><span>${esc(o.text)}</span></button>`).join('')}`;
    if(p.chosen){const o=c.choice.options.find(o=>o.id===p.chosen);body+=`<div class="feedback ${o.correct?'':'miss'}"><h3>${o.correct?'That connects the right ideas.':'A useful distinction to revisit.'}</h3><p>${esc(o.feedback)}</p>${!o.correct?`<p><strong>Better answer:</strong> ${esc(c.choice.options.find(o=>o.correct).text)}</p>`:''}<p class="small muted">Recognition check saved. Recall progress hasn’t advanced.</p></div><p class="preserve muted">${esc(c.explanation)}</p>${sources(c)}<div class="actions"><button class="btn primary" data-do="next">Next idea →</button></div>`;}
  } else if(!p.revealed) body=`<p class="eyebrow">In your own words</p><h1>${esc(c.prompt)}</h1><p class="muted">Try to bring the idea back before looking.</p><label for="response">Your answer</label><textarea id="response" placeholder="A few words or sentences is enough…">${esc(p.response)}</textarea><label class="check"><input type="checkbox" id="aloud" ${p.method==='aloud'?'checked':''}>I’ve answered aloud</label><div class="actions"><button class="btn primary" data-do="reveal" ${p.response.trim()||p.method==='aloud'?'':'disabled'}>Check my answer</button><button class="btn" data-do="unknown">I don’t know yet</button></div><p class="small muted section">Self-checked, with no automatic marking or audio recording. Your typed response stays on this device and is cleared after grading.</p>`;
  else body=`<p class="eyebrow">Compare the ideas</p><h1>${esc(c.prompt)}</h1>${p.response.trim()?`<details><summary>Your attempted answer</summary><p class="preserve">${esc(p.response)}</p></details>`:''}<div class="answer-box"><p class="answer preserve">${esc(c.answer)}</p></div><p class="muted preserve">${esc(c.explanation)}</p><fieldset><legend>Which ideas did you retrieve?</legend><p class="small muted">Credit your own wording. Leave an idea unchecked if it was missing, guessed or needed a hint.</p>${c.required_points.map((point,n)=>`<label class="check"><input type="checkbox" data-point="${n}" ${p.points.has(n)?'checked':''} ${p.method==='unknown'?'disabled':''}>${esc(point)}</label>`).join('')}</fieldset><div class="ratings">${[['Again','Missing / guessed'],['Hard','Complete, with effort'],['Good','Complete, ordinary effort'],['Easy','Complete, immediate']].map(([v,t])=>`<button class="btn ${v==='Good'?'primary':''}" data-rating="${v}" ${v!=='Again'&&(p.points.size!==c.required_points.length||p.method==='unknown')?'disabled':''}>${v}<small>${t}</small></button>`).join('')}</div><p class="small muted section">Missing a required idea means Again. Hard still means complete recall. Return time is calculated only after the shared library accepts the attempt.</p>${sources(c)}`;
  return `<div class="row between"><button class="plain" data-do="stop">← Stop for now</button><span class="small muted">${sessionCount} practice attempts</span></div>${flow(p.stage)}<div class="card">${body}</div>`;
}
function endScreen() {
  return `<div class="card hero"><p class="eyebrow">A good place to pause</p><h1>${summary?.dueOnly?(summary.count?'Recall practice saved.':'No recall due right now.'):summary?.count?'You’ve made a start.':'Your next visit is ready.'}</h1><p>${summary?.count || 0} practice attempts this session.</p><p class="muted">${pending.length?`${pending.length} attempts are still pending. Keep this device copy until they sync.`:'Progress accepted by the shared library is saved.'}</p><div class="actions"><button class="btn primary" data-nav="today">Back to Study</button><button class="btn" data-nav="data">Export a backup</button></div></div><p class="section muted">${summary?.dueOnly?'Choose a section for extra practice, or return when another recall is due.':'You can stop here. The next session will bring back due recall first, then continue the introduction sequence.'}</p>`;
}
function editor() {
  const c=formValue||{}; const editing=view==='edit';
  return `<p class="eyebrow">${editing?'Keep the source clear':'Bring something you’re learning'}</p><h1>${editing?'Correct this item.':'Capture one useful idea.'}</h1><p class="muted">Paste a note or passage, add a source link, then write one prompt in your own words. Links are saved as references; pages and PDFs aren’t fetched.</p><form id="item-form" class="card"><label for="sourceTitle">Source or note title</label><input id="sourceTitle" name="sourceTitle" maxlength="300" value="${esc(c.sourceTitle)}" required><label for="url">Source link <span class="muted small">optional</span></label><input id="url" name="url" type="url" placeholder="https://…" value="${esc(c.url)}"><label for="excerpt">Your note or pasted passage</label><textarea id="excerpt" name="excerpt" maxlength="20000">${esc(c.excerpt)}</textarea>${!editing?'<button type="button" class="plain" data-do="capture">Save note for later</button>':''}<hr><label for="item-set">Learning set</label><select id="item-set" name="setId">${lib.sets.map(s=>`<option value="${esc(s.id)}" ${s.id===(c.setId||activeSetId||lib.sets[0].id)?'selected':''}>${esc(s.title)}</option>`).join('')}</select><label for="prompt">Recall prompt</label><textarea id="prompt" name="prompt" maxlength="1500" placeholder="What would you want to recall without looking?" required>${esc(c.prompt)}</textarea><label for="answer">Reference answer</label><textarea id="answer" name="answer" maxlength="6000" required>${esc(c.answer)}</textarea><label for="points">Required ideas <span class="small muted">one per line, 1–3</span></label><textarea id="points" name="points" required>${esc((c.required_points||[]).join('\n'))}</textarea><label for="explanation">Why it matters <span class="muted small">optional</span></label><textarea id="explanation" name="explanation" maxlength="6000">${esc(c.explanation)}</textarea><label for="locator">Page, section or passage</label><input id="locator" name="locator" maxlength="500" value="${esc(c.locator)}">${practiceFields(c)}<label for="changeReason">${editing?'What did you correct?':'Review note'}</label><input id="changeReason" name="changeReason" maxlength="1000" value="${esc(c.changeReason || (editing?'':'Personal note, ready for my review'))}" required><p class="small muted section">${editing?'A new immutable revision will be saved. Learning restarts from Review; old attempts keep their original answers and sources.':'New personal notes start with reading and then recall. Guided choices are available for the starter material and reviewed companion courses.'}</p><div class="actions"><button class="btn primary" type="submit" ${connected?'':'disabled'}>${editing?'Save correction & restart learning':'Save recall item'}</button><button class="btn" type="button" data-nav="library">Cancel</button></div>${!connected?'<p class="small error section">Reconnect to add an item. You can still capture a note for later.</p>':''}</form>`;
}
function dataScreen() {
  return dataView({lib,profile,pending,connected,preview,fileMode,storagePersistent,backupText,importDraft,authMode});
}
let foldState=new Map(),foldOwner='',lastShellView='';
function render(focus=false) {
  const catalogField=!focus&&['catalog','admin-catalog'].includes(view)&&document.activeElement?.matches('input[id],textarea[id],select[id]')?{id:document.activeElement.id,start:document.activeElement.selectionStart,end:document.activeElement.selectionEnd}:null;
  const shelfInput=!focus&&view==='sections'&&document.activeElement?.id==='course-search'?{start:document.activeElement.selectionStart,end:document.activeElement.selectionEnd}:null;
  let content;
  if(authMode==='google'&&!lib)content=signInScreen(publicSignup);
  else if(authMode==='google'&&view==='signout')content=signOutScreen(pending);
  else if(!lib) content='<article class="card"><div class="kicker">Your library</div><h1>LearnLoop</h1><button class="primary" data-do="open">Open local library</button></article>';
  else if(view==='account')content=accountView({profile,connected,authMode,storagePersistent});
  else if(view==='course-invites')content=courseInviteView(inviteState,lib.sets);
  else if(view==='course-welcome')content=spanishWelcome();
  else if(view==='catalog')content=catalogScreen(catalogState||{},subjectCatalog).replace('id="catalog-preview-heading"','id="course-preview-heading"');
  else if(view==='admin-catalog')content=permissions.manageCatalog?adminCatalogScreen(adminCatalogState||{}):'<article class="card"><h1>Admin access unavailable</h1><button data-nav="sections">Back to Library</button></article>';
  else if(view==='course-builder')content=courseEditor?.scope==='catalog'&&!permissions.manageCatalog?'<article class="card"><h1>Admin access unavailable</h1><p>Your device draft is kept. Catalog publishing requires administrator access.</p><button data-nav="sections">Back to Library</button></article>':builderView(lib,builderList?null:courseEditor,subjectCatalog,builderPreview,builderPreviewIndex,courseEditors,{catalog:courseEditor?.scope==='catalog'});
  else content = view==='sections'?sectionsView(lib,sources,{query:shelfQuery,favoritesOnly,connected,pending,subjectId:librarySubjectId,courseId:libraryCourseId,subjects:subjectCatalog,browseGroups,curatedCourseIds}):view==='progress'?progressView(lib,lib.items.filter(i=>i.stage==='recall'&&available(i)).length,{subjects:subjectCatalog,connected,pending,curatedCourseIds}):view==='today'?studyView(lib,activeLesson(),lessonDraft,sources,lib.items.filter(i=>i.stage==='recall'&&available(i)).length,subjectCatalog,spanishPreference):view==='practice'&&practice?practiceScreen():view==='lab'?`${setPicker()}${practiceLibrary({lib,items:lib.items.filter(i=>inSet(i)&&current(i).practice&&current(i).practice.kind!=='match'),pending,connected})}`:view==='drill'&&drill?drillScreen(drill,sources):view==='preferences'?preferencesScreen(lib.settings,paceDraft):view==='sets'?setsScreen():view==='profiles'?profilesScreen():view==='library'?library():view==='detail'?detail():view==='add'||view==='edit'?editor():view==='data'?dataScreen():view==='summary'?endScreen():today();
  if(foldOwner!==ownerId){foldState=new Map();foldOwner=ownerId;}
  else for(const el of app.querySelectorAll('details[data-fold]'))foldState.set(lastShellView+'|'+el.dataset.fold,el.open);
  lastShellView=view;
  if(lib&&view==='sections'&&!libraryCourseId)content=content.replace('<div class="shelf">','<div class="shelf"><div class="catalog-entry"><button data-catalog-action="browse">Browse official courses</button>'+(permissions.manageCatalog?'<button data-catalog-action="admin">Manage official courses · admin</button>':'')+'</div>');
  app.innerHTML=shell(content);
  for(const el of app.querySelectorAll('details[data-fold]')){
    const key=view+'|'+el.dataset.fold;
    if(foldState.has(key)&&!(view==='sections'&&shelfQuery&&el.dataset.fold.startsWith('course-')))el.open=foldState.get(key);
  }
  if(busy) app.querySelectorAll('button').forEach(b=>b.disabled=true);
  if(focus){document.querySelector('#main')?.focus({preventScroll:true});window.scrollTo(0,0);}
  else if(shelfInput){const input=app.querySelector('#course-search');if(input){input.focus({preventScroll:true});if(Number.isInteger(shelfInput.start))input.setSelectionRange(shelfInput.start,shelfInput.end);}}
  else if(catalogField){const input=document.getElementById(catalogField.id);if(input){input.focus({preventScroll:true});if(Number.isInteger(catalogField.start)&&input.type!=='number')input.setSelectionRange(catalogField.start,catalogField.end);}}
  if(error){clearNotice();lessonFocusAfterRender='';const alert=app.querySelector('#app-error');alert?.focus();alert?.scrollIntoView({block:'start'});}
}
async function startItem(i) {
  if(!available(i))throw new Error('This item is not available yet.');
  const saved = await read(`attempt:${i.id}`);
  const same = saved?.epoch===lib.epoch&&saved.version===i.version;
  practice={item:structuredClone(i),stage:i.stage,version:i.version,epoch:lib.epoch,response:same?saved.response||'':'',method:same?saved.method||'typed':'typed',revealed:false,points:new Set(),chosen:null,
    options:current(i).choice?.options.map(o=>({...o,sort:crypto.getRandomValues(new Uint32Array(1))[0]})).sort((a,b)=>a.sort-b.sort)||[]};
  view='practice'; render(true);
}
async function keepAttempt() { if(practice?.stage==='recall')await save({[`attempt:${practice.item.id}`]:{epoch:practice.epoch,version:practice.version,response:practice.response,method:practice.method}}); }
function finish() { summary={count:sessionCount,dueOnly};dueOnly=false;practice=null;view='summary';render(true); }
async function next(exclude) { const p=pace(lib.settings);if(sessionCount>=p.sessionAttempts||sessionStarted&&now()-sessionStarted>p.sessionMinutes*60000)return finish();const i=queue(exclude).filter(i=>!dueOnly||i.stage==='recall')[0];if(i)await startItem(i);else finish(); }
function download(name,obj) { const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000); }
async function navigate(nextView) { await keepAttempt();await keepLessonDraft();await keepCourseEditor();practice=null;drill=null;dueOnly=false;view=nextView;error='';preview=null;if(nextView!=='course-invites')inviteState=null;if(nextView==='add')formValue=await read('editor')||null;if(nextView==='sections'){libraryCourseId='';librarySubjectId='';}await loadLessonDraft();render(true); }

async function openCourseInvites(courseId){
  const requestedOwner=ownerId;
  const generation=accountGeneration;
  const result=await request('/api/course-invites?ownerId='+encodeURIComponent(requestedOwner));
  if(generation!==accountGeneration||ownerId!==requestedOwner)return;
  inviteState={courseId,invites:result.invites};
  await navigate('course-invites');
}

async function actOnCourseInvite(action,details={}){
  const context=inviteState;
  if(!context)throw new Error('Open course invitations first.');
  const codeRevision=context.codeRevision;
  const stale=()=>inviteState!==context||action==='preview'&&context.codeRevision!==codeRevision;
  let result;
  try{result=await request('/api/course-invites',{ownerId,action,...details});}
  catch(error){if(stale())return;throw error;}
  if(stale())return;
  if(result.invites)context.invites=result.invites;
  if(action==='create')context.created=result.invite;
  if(action==='revoke'&&context.created?.id===details.id)context.created=null;
  if(action==='preview'){
    if(result.preview.alreadyAccepted){openSharedCourse(result.preview.courseId);return;}
    context.preview={...result.preview,code:details.code};
  }
  if(action==='accept'){
    await accept(result);
    if(inviteState===context)openSharedCourse(result.courseId);
  }
}

function openSharedCourse(courseId){
  if(!lib?.sets.some(set=>set.id===courseId))throw new Error('This copy is no longer in your library.');
  inviteState=null;
  libraryCourseId=courseId;
  librarySubjectId='';shelfQuery='';favoritesOnly=false;view='sections';
  render(true);
}
function startDrill(item){
  if(pending.some(a=>a.itemId===item.id))throw new Error('Sync this item’s pending work before practising again.');
  drill={item:structuredClone(item),version:item.version,epoch:lib.epoch,response:'',order:current(item).practice.kind==='sequence'?shuffledOrder(current(item).practice.steps.length):[],hintUsed:false,outcome:null,message:''};
  view='drill';render(true);
}
async function checkExtra(reveal=false){
  const d=drill,ex=current(d.item).practice;
  if(!reveal&&ex.kind==='cloze'&&!d.response.trim())throw new Error('Try a term before checking, or choose Show saved answer.');
  const matched=ex.kind==='cloze'?checkCloze(ex,d.response):checkOrder(ex.steps,d.order);
  const outcome=reveal?'revealed':matched?'matched':'review';
  const action=await act('practice',{exerciseKind:ex.kind,outcome,hintUsed:d.hintUsed},d.item,d.version,d.epoch);
  if(conflicts(lib.items.find(i=>i.id===d.item.id)).some(c=>c.id===action.id)){selected=d.item.id;drill=null;view='detail';render(true);return;}
  d.outcome=outcome;d.message=pending.some(a=>a.id===action.id)?'Kept on this device, pending sync.':'Accepted as extra practice.';
  render(true);
}
async function previewJson(file){
  if(JSON.stringify(file).length>12*1024*1024)throw new Error('Use JSON smaller than the 12 MB prototype limit.');
  const mode=fileMode,setId=document.querySelector('#import-set')?.value||undefined;
  const result=await request('/api/preview',{mode,file,setId});preview={mode,file,setId,...result};render();
}
async function openCourseEditor(editor){await keepCourseEditor();courseEditor=structuredClone(editor);if(!subjectCatalog.some(s=>s.id===courseEditor.definition.subjectId&&s.active!==false)){courseEditor.definition.subjectId='other';notify('The original subject is unavailable. This draft uses Other; choose a subject before publishing.');}builderList=false;builderPreview=null;builderPreviewIndex=0;view='course-builder';await persistCourseEditor();render(true);}
async function importCourseDraft(raw){const definition=validateCourse(raw,{draft:true,subjects:subjectCatalog}),local=localEditorFor(definition.id,definition.version);if(local&&!sameCourseDraft(local.definition,definition))throw new Error('A different device draft exists for this course version. Use the saved draft or import a new version; your device draft is kept.');await openCourseEditor(local||{definition,draftVersion:lib.courseDrafts?.find(d=>d.id===definition.id)?.version||0,section:0,idea:0});}
async function openAdminCatalog(){
 if(!permissions.manageCatalog)throw new Error('Administrator access is required.');
 await keepCourseEditor();const data=await request('/api/admin/catalog');
 const deviceDrafts=[];
 for(const [key,d]of Object.entries(courseEditors).filter(([,d])=>d.scope==='catalog')){
  const digest=await courseDigest(d.definition),snapshot=data.publishedVersions?.find(r=>r.id===d.definition.id&&r.version===d.definition.version);
  if(snapshot?.sha256===digest)continue;
  const published=data.courses.find(c=>c.id===d.definition.id);deviceDrafts.push({key,...d,stale:!!published&&(d.definition.version<=published.version||Number.isSafeInteger(d.baseVersion)&&d.baseVersion<published.version)});
 }
 adminCatalogState={...adminCatalogState,...data,deviceDrafts};
 subjectCatalog=data.subjects;view='admin-catalog';builderPreview=null;render(true);
}
async function openCatalogEditor(definition,draftVersion=0,{saved=false,baseVersion=null,baseSha256=null}={}){
 const key='catalog:'+definition.id+'@'+definition.version,local=courseEditors[key];
 if(local&&saved&&!sameCourseDraft(local.definition,definition)){
  const copyKey=key+'@device-'+uuid();courseEditors[copyKey]={...structuredClone(local),cacheKey:copyKey,copyLabel:'Preserved device copy'};
 }
 const editor=!saved&&local?local:{definition:structuredClone(definition),scope:'catalog',cacheKey:key,draftVersion,baseVersion,baseSha256,section:0,idea:0};
 await openCourseEditor(editor);
}
async function importCatalogDraft(raw){
 if(!permissions.manageCatalog)throw new Error('Administrator access is required.');
 const definition=validateCourse(raw,{draft:true,subjects:subjectCatalog});
 const local=courseEditors['catalog:'+definition.id+'@'+definition.version];
 if(local&&!sameCourseDraft(local.definition,definition))throw new Error('A different device catalog draft exists. Reopen it or export a copy before importing.');
 await openCatalogEditor(definition,adminCatalogState?.drafts?.find(d=>d.id===definition.id)?.revision||0);
}
async function courseDigest(definition){
 try{const def=validateCourse(definition,{subjects:[{id:definition.subjectId}]});const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(def)));return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');}catch{return '';}
}
async function saveCatalogEditor(notifySaved=true){
 const result=await request('/api/admin/catalog/draft',{definition:courseEditor.definition,expectedVersion:courseEditor.draftVersion,baseVersion:courseEditor.baseVersion,baseSha256:courseEditor.baseSha256});
 courseEditor.draftVersion=result.result.revision;courseEditor.baseVersion=result.result.baseVersion;courseEditor.baseSha256=result.result.baseSha256;await accept(result);adminCatalogState={...adminCatalogState,...result};await persistCourseEditor();if(notifySaved)notify('Saved draft · Admins only.');
}
async function catalogAction(b){
 clearNotice();
 await keepAttempt();await keepLessonDraft();await keepCourseEditor();
 const action=b.dataset.catalogAction;
 if(action==='browse'){const data=await request('/api/catalog');subjectCatalog=data.subjects;await save({subjectCatalog});catalogState={...catalogState,...data,preview:null,selectedId:''};view='catalog';render(true);return;}
 if(action==='admin'){await openAdminCatalog();return;}
 if(b.dataset.catalogPreview){const id=b.dataset.catalogPreview,result=await request('/api/catalog/preview',{id});if(result.course?.id!==id)throw new Error('The official course preview is unavailable. Browse again.');subjectCatalog=result.subjects;await save({subjectCatalog});catalogState.courses=catalogState.courses.map(c=>c.id===id?{...c,...result.course}:c);if(!catalogMatches(result.course,catalogState.query,catalogState.subjectId)){catalogState.preview=null;catalogState.selectedId='';render(true);notify('Course changed. Adjust filters and preview again.');return;}catalogState.preview=result;catalogState.selectedId=id;lessonFocusAfterRender='builder-preview';render();return;}
 if(action==='cancel'){catalogState.preview=null;catalogState.selectedId='';render(true);return;}
 if(action==='enroll'){
  if(pending.length)throw new Error('Sync pending learning before adding or updating a course.');
  const result=await request('/api/catalog/enroll',{id:catalogState.selectedId,...catalogState.preview,confirmation:'ADD_OR_UPDATE'});await accept(result);catalogState=null;libraryCourseId=result.setId;librarySubjectId='';view='sections';render(true);notify(result.summary.duplicate?'Already saved.':'Course saved.');return;
 }
 if(b.dataset.catalogOpen){libraryCourseId=b.dataset.catalogOpen;librarySubjectId='';view='sections';render(true);return;}
 if(!permissions.manageCatalog)throw new Error('Administrator access is required.');
 if(b.dataset.catalogRecover){const editor=courseEditors[b.dataset.catalogRecover];if(!editor||editor.scope!=='catalog')throw new Error('Device copy unavailable.');const prepared=await request('/api/admin/catalog/recovery',{definition:editor.definition,baseVersion:editor.baseVersion,baseSha256:editor.baseSha256});adminCatalogState.recovery={prepared,editor:structuredClone(editor)};render(true);app.querySelector('#catalog-recovery-heading')?.focus();return;}
 if(action==='export-recovery'){download('learnloop-preserved-device-course.json',adminCatalogState.recovery.editor.definition);return;}
 if(action==='close-recovery'){adminCatalogState.recovery=null;render(true);return;}
 if(action==='open-recovery'){
  const {prepared,editor}=adminCatalogState.recovery;
  if(prepared.mode==='existing'){await openCatalogEditor(prepared.draft.definition,prepared.draft.revision,{saved:true,baseVersion:prepared.draft.baseVersion,baseSha256:prepared.draft.baseSha256});adminCatalogState.recovery=null;return;}
  const def=['conflict','manual'].includes(prepared.mode)?prepared.latestDefinition:prepared.definition,key='catalog:'+def.id+'@'+def.version+'@recovered-'+uuid();
  await openCourseEditor({definition:structuredClone(def),scope:'catalog',cacheKey:key,draftVersion:prepared.expectedVersion,baseVersion:prepared.latestVersion,baseSha256:prepared.latestSha256,section:0,idea:0,copyLabel:prepared.mode==='manual'?'Manual reconciliation copy':'Recovered device changes'});adminCatalogState.recovery=null;return;
 }
 if(action==='new'){const editor=createEditor();await openCatalogEditor(editor.definition);return;}
 if(action==='import'){await importCatalogDraft(JSON.parse(adminCatalogState.json||''));return;}
 if(b.dataset.catalogLocal){const editor=courseEditors[b.dataset.catalogLocal];if(!editor||editor.scope!=='catalog')throw new Error('Device draft unavailable.');await openCourseEditor(editor);return;}
 if(b.dataset.catalogDraft){const draft=adminCatalogState.drafts.find(d=>d.id===b.dataset.catalogDraft);if(!draft)throw new Error('Reload catalog drafts.');const published=adminCatalogState.courses.find(c=>c.id===draft.id);if(published&&draft.definition.version<=published.version){const key='catalog:'+draft.id+'@'+draft.definition.version+'@saved-recovery-'+uuid(),editor={definition:structuredClone(draft.definition),scope:'catalog',cacheKey:key,draftVersion:draft.revision,baseVersion:draft.baseVersion,baseSha256:draft.baseSha256,section:0,idea:0,copyLabel:'Preserved saved admin draft'};courseEditors[key]=editor;await save({courseEditors});const prepared=await request('/api/admin/catalog/recovery',{definition:editor.definition,baseVersion:editor.baseVersion,baseSha256:editor.baseSha256});adminCatalogState.recovery={prepared,editor};render(true);app.querySelector('#catalog-recovery-heading')?.focus();return;}await openCatalogEditor(draft.definition,draft.revision,{saved:true,baseVersion:draft.baseVersion,baseSha256:draft.baseSha256});return;}
 if(b.dataset.catalogEdit){const course=adminCatalogState.courses.find(c=>c.id===b.dataset.catalogEdit);const draft=adminCatalogState.drafts.find(d=>d.id===course.id);if(draft?.definition.version===course.version+1){await openCatalogEditor(draft.definition,draft.revision,{saved:true,baseVersion:draft.baseVersion,baseSha256:draft.baseSha256});return;}const def=structuredClone(course.definition);def.version++;await openCatalogEditor(def,draft?.revision||0,{baseVersion:course.version,baseSha256:course.sha256});return;}
 if(b.dataset.catalogAvailability){const c=adminCatalogState.courses.find(c=>c.id===b.dataset.catalogAvailability);await request('/api/admin/catalog/availability',{id:c.id,version:c.version,sha256:c.sha256,expectedActive:c.active,active:!c.active,confirmation:c.active?'HIDE':'SHOW'});await openAdminCatalog();notify(c.active?'Hidden from future enrollment. Saved courses are kept.':'Course visible in the catalog.');return;}
 let input;
 if(action==='add-subject')input={action:'add',...adminCatalogState.subjectForm};
 else if(b.dataset.catalogRename)input={action:'rename',id:b.dataset.catalogRename,label:adminCatalogState.subjectLabels?.[b.dataset.catalogRename]??adminCatalogState.subjects.find(s=>s.id===b.dataset.catalogRename)?.label};
 else if(b.dataset.catalogArchive)input={action:'archive',id:b.dataset.catalogArchive};
 else if(b.dataset.catalogRestore)input={action:'restore',id:b.dataset.catalogRestore};
 if(input){await request('/api/admin/subjects',{...input,expectedHash:adminCatalogState.subjectsHash});adminCatalogState.subjectForm={};adminCatalogState.subjectLabels={};await openAdminCatalog();notify('Main subjects updated. Learner records are unchanged.');}
}
async function builderAction(action){
 await keepCourseEditor();
 if(courseEditor?.scope==='catalog'&&!permissions.manageCatalog)throw new Error('Catalog administration is unavailable for this account. Your device copy is kept.');
 if(action==='new'){await openCourseEditor(createEditor(librarySubjectId||'other'));return;}
 if(action==='close'&&courseEditor?.scope==='catalog'){await openAdminCatalog();return;}
 if(action==='drafts'||action==='close'){builderList=true;builderPreview=null;view='course-builder';render(true);return;}
 if(action==='import'){await importCourseDraft(JSON.parse(app.querySelector('#course-json').value));return;}
 if(!courseEditor)throw new Error('Open a course draft first.');
 const def=courseEditor.definition;
 if(action==='save'){if(courseEditor.scope==='catalog')await saveCatalogEditor();else{const result=await request('/api/courses/draft',{definition:def,expectedVersion:courseEditor.draftVersion,libraryEpoch:lib.epoch});courseEditor.draftVersion=result.draft.version;await accept(result);notify(result.message);}builderPreview=null;}
 else if(action==='section'){def.sections.push({id:uuid(),title:'',ideas:[newIdea()]});courseEditor.section=def.sections.length-1;courseEditor.idea=0;builderPreview=null;}
 else if(action==='idea'){def.sections[courseEditor.section].ideas.push(newIdea());courseEditor.idea=def.sections[courseEditor.section].ideas.length-1;builderPreview=null;}
 else if(action==='remove-idea'){
  const group=def.sections[courseEditor.section],idea=group.ideas[courseEditor.idea],published=lib.sets.find(s=>s.id===def.id)?.courseDefinition;
  if(group.ideas.length<2||published?.sections.some(s=>s.ideas.some(i=>i.id===idea.id)))throw new Error('Keep published ideas and at least one idea in each section.');
  (courseEditor.undo||=[]).push({kind:'idea',sectionId:group.id,index:courseEditor.idea,value:structuredClone(idea)});group.ideas.splice(courseEditor.idea,1);courseEditor.idea=Math.min(courseEditor.idea,group.ideas.length-1);builderPreview=null;
 }
 else if(action==='remove-section'){
  const group=def.sections[courseEditor.section],published=lib.sets.find(s=>s.id===def.id)?.courseDefinition,ids=new Set(published?.sections.flatMap(s=>s.ideas.map(i=>i.id))||[]);
  if(def.sections.length<2||group.ideas.some(i=>ids.has(i.id)))throw new Error('Keep published sections and at least one section.');
  (courseEditor.undo||=[]).push({kind:'section',index:courseEditor.section,value:structuredClone(group)});def.sections.splice(courseEditor.section,1);courseEditor.section=Math.min(courseEditor.section,def.sections.length-1);courseEditor.idea=0;builderPreview=null;
 }
 else if(action==='undo'){
  const undo=courseEditor.undo?.pop();if(!undo)return;
  if(undo.kind==='section'){def.sections.splice(undo.index,0,undo.value);courseEditor.section=undo.index;courseEditor.idea=0;}else{const index=def.sections.findIndex(s=>s.id===undo.sectionId);if(index<0)throw new Error('Restore the section before restoring this idea.');def.sections[index].ideas.splice(undo.index,0,undo.value);courseEditor.section=index;courseEditor.idea=undo.index;}builderPreview=null;
 }
 else if(action==='export'){download('learnloop-course-'+def.id+'.json',def);return;}
 else if(action==='preview'){if(courseEditor.scope==='catalog'){await saveCatalogEditor(false);builderPreview=await request('/api/admin/catalog/preview',{definition:def,expectedVersion:courseEditor.draftVersion});}else builderPreview=await request('/api/courses/preview',{definition:def});builderPreviewIndex=0;}
 else if(action==='previous'||action==='next'){builderPreviewIndex=Math.max(0,builderPreviewIndex+(action==='next'?1:-1));}
 else if(action==='publish'){
  if(!builderPreview)throw new Error('Preview the current course before publishing.');
  if(courseEditor.scope==='catalog'){
   const result=await request('/api/admin/catalog/publish',{definition:def,expectedVersion:courseEditor.draftVersion,previewHash:builderPreview.previewHash,confirmation:'PUBLISH'});
   await accept(result);adminCatalogState={...adminCatalogState,...result};builderPreview=null;await persistCourseEditor();await openAdminCatalog();notify('Catalog version published. Learner libraries are unchanged.');return;
  }
  const result=await request('/api/courses/publish',{definition:def,previewHash:builderPreview.previewHash,libraryRevision:builderPreview.libraryRevision,libraryEpoch:builderPreview.libraryEpoch,confirmation:'PUBLISH'});
  await accept(result);libraryCourseId=result.setId;librarySubjectId=def.subjectId;def.version++;builderPreview=null;await persistCourseEditor();view='sections';render(true);notify('Personal course published to your Library.');return;
 }
 await persistCourseEditor();render(!['preview','next','previous'].includes(action));
}
app.addEventListener('click',async event=>{
  const b=event.target.closest('button,a[data-nav],a[data-native-backup]');if(!b||b.disabled||busy)return;
  let ownsBusy=false;
  try {
    error='';clearNotice();
    if(b.closest('[data-builder-preview]'))return;
    if(b.hasAttribute('data-course-welcome')){
      if(view==='today'&&activeLesson()){
        for(const toggle of app.querySelectorAll('[data-remember-passage]')){
          const visible=document.getElementById(toggle.dataset.passage)?.querySelector('span:not([hidden])');
          if(visible?.lang)(lessonDraft.languages||={})[toggle.dataset.rememberPassage]=visible.lang;
        }
        await keepLessonDraft();
      }
      courseWelcome={back:view};view='course-welcome';render(true);return;
    }
    if(b.hasAttribute('data-welcome-continue')){
      const welcome=courseWelcome;
      if(welcome?.sectionId){
        busy=true;ownsBusy=true;
        await beginLesson(welcome.sectionId,welcome.mode,welcome.restart,true);
      }else{
        view=welcome?.back==='today'?'today':'sections';
        if(view==='sections')libraryCourseId=spanishStarterId;
        render(true);
      }
      courseWelcome=null;return;
    }
    if(b.hasAttribute('data-open-invites')||b.dataset.inviteRevoke||b.hasAttribute('data-invite-accept')){
      busy=true;ownsBusy=true;
      if(b.hasAttribute('data-open-invites'))await openCourseInvites(b.dataset.openInvites);
      else if(b.dataset.inviteRevoke)await actOnCourseInvite('revoke',{id:b.dataset.inviteRevoke});
      else {
        const shown=app.querySelector('#invitation-code')?.value.trim();
        const preview=inviteState?.preview;
        if(preview&&shown===preview.code)await actOnCourseInvite('accept',{id:preview.id,code:shown,confirm:'ADD_COPY'});
      }
      return;
    }
    if(b.dataset.catalogAction||b.dataset.catalogPreview||b.dataset.catalogOpen||b.dataset.catalogDraft||b.dataset.catalogLocal||b.dataset.catalogRecover||b.dataset.catalogEdit||b.dataset.catalogAvailability||b.dataset.catalogRename||b.dataset.catalogArchive||b.dataset.catalogRestore){busy=true;ownsBusy=true;await catalogAction(b);return;}
    if(b.dataset.builder){busy=true;ownsBusy=true;lessonFocusAfterRender=b.dataset.builder==='preview'?'builder-preview':b.dataset.builder==='next'?'builder-next':b.dataset.builder==='previous'?'builder-previous':'main';app.querySelectorAll('button').forEach(button=>button.disabled=true);await builderAction(b.dataset.builder);return;}
    if(b.dataset.builderLocal||b.dataset.builderDraft){
      await keepCourseEditor();const id=b.dataset.builderDraft,saved=lib.courseDrafts?.find(d=>d.id===id);let editor;
      if(b.dataset.builderLocal)editor=courseEditors[b.dataset.builderLocal];
      else if(saved){const local=localEditorFor(saved.id,saved.definition.version);if(local&&!sameCourseDraft(local.definition,saved.definition)){const key=saved.id+'@'+saved.definition.version+'@device-'+uuid();courseEditors[key]={...structuredClone(local),cacheKey:key,copyLabel:'Preserved device copy'};await save({courseEditors});}editor={definition:structuredClone(saved.definition),draftVersion:saved.version,section:0,idea:0};}
      if(!editor)throw new Error('This draft is no longer available.');await openCourseEditor(editor);return;
    }
    if(b.dataset.builderEdit){const set=lib.sets.find(s=>s.id===b.dataset.builderEdit);if(!set?.courseDefinition)throw new Error('This course has no builder definition.');const definition=structuredClone(set.courseDefinition);definition.version++;await openCourseEditor(localEditorFor(set.id,definition.version)||{definition,draftVersion:lib.courseDrafts?.find(d=>d.id===set.id)?.version||0,section:0,idea:0});return;}
    if(b.dataset.builderSection!==undefined||b.dataset.builderIdea!==undefined){await keepCourseEditor();if(b.dataset.builderSection!==undefined){courseEditor.section=Number(b.dataset.builderSection);courseEditor.idea=0;}else courseEditor.idea=Number(b.dataset.builderIdea);builderPreview=null;await persistCourseEditor();render(true);return;}
    if(b.hasAttribute('data-library-home')||b.dataset.librarySubject||b.dataset.libraryCourse){await keepAttempt();await keepLessonDraft();await keepCourseEditor();libraryCourseId=b.dataset.libraryCourse||'';librarySubjectId=b.dataset.librarySubject||'';shelfQuery='';favoritesOnly=false;view='sections';render(true);if(b.classList.contains('all-sections'))app.querySelector('[data-lesson-resume="'+CSS.escape(lessonSessionId)+'"]')?.focus();return;}
    if(b.dataset.courseResume){await keepLessonDraft();const course=sections(lib).find(c=>c.id===b.dataset.courseResume);if(!course)throw new Error('This course is no longer available.');busy=true;ownsBusy=true;const target=courseTarget(lib,course.id,coursePositions[course.id]);if(target.kind==='resume')await chooseLesson(target.round.id);else if(target.kind==='begin')await beginLesson(target.section.id,'learn',false);else if(target.kind==='empty'){activeSetId=course.id;await save({selectedSet:activeSetId});await navigate('add');}else{libraryCourseId=course.id;librarySubjectId='';view='sections';render(true);}return;}
    if(b.hasAttribute('data-suggest-subject')){const result=await request('/api/subjects/suggest',{label:app.querySelector('#subject-suggestion').value});await accept(result);notify(result.message);return;}
    if(b.hasAttribute('data-native-backup')){event.preventDefault();pending=await read('pending')||[];if(pending.length)throw new Error('Sync pending work or save device recovery first.');window.location.assign(b.href);await save({exportInitiatedAt:new Date().toISOString()});return;}
    if(b.dataset.passage){
      const [original,alternate]=document.getElementById(b.dataset.passage).children;
      const showAlternate=!original.hidden;
      if(b.dataset.rememberPassage){
        if(b.getAttribute('aria-disabled')==='true')return;
        b.setAttribute('aria-disabled','true');
        (lessonDraft.languages||={})[b.dataset.rememberPassage]=(showAlternate?alternate:original).lang;
        try{await keepLessonDraft();}finally{b.removeAttribute('aria-disabled');}
        if(!b.isConnected)return;
      }
      original.hidden=showAlternate;alternate.hidden=!showAlternate;
      b.setAttribute('aria-pressed',String(showAlternate));
      b.textContent=b.dataset.originalLabel||(b.dataset.originalLabel=b.textContent);
      b.dataset.originalName||=b.getAttribute('aria-label');
      if(showAlternate){b.textContent=b.dataset.sourceLabel||'Original';b.setAttribute('aria-label',b.dataset.sourceName||'Original passage');}else b.setAttribute('aria-label',b.dataset.originalName);
      return;
    }
    if(b.hasAttribute('data-read-next')){
      busy=true;ownsBusy=true;await lessonCommand('check');await lessonCommand('continue');return;
    }
    if(b.hasAttribute('data-direct-choice')){
      busy=true;ownsBusy=true;await lessonCommand('check',{optionId:b.dataset.directChoice});return;
    }
    if(b.hasAttribute('data-spoken')){
      lessonDraft.method='aloud';lessonDraft.revealed=true;lessonDraft.points||=[];await keepLessonDraft();render(true);return;
    }
    if(b.dataset.nav){event.preventDefault();await navigate(b.dataset.nav);return;}
    if(b.dataset.courseFilter){favoritesOnly=b.dataset.courseFilter==='favorites';render();app.querySelector('[data-course-filter="'+b.dataset.courseFilter+'"]')?.focus();return;}
    if(b.dataset.favoriteSet){const set=lib.sets.find(s=>s.id===b.dataset.favoriteSet);if(!set)throw new Error('This course is no longer available. Refresh Sections.');busy=true;ownsBusy=true;await act('favoriteSet',{setId:set.id,favorite:set.favorite!==true});shelfFocusAfterRender=set.id;return;}
    if(b.dataset.filter){filter=b.dataset.filter;render();app.querySelector(`[data-filter="${filter}"]`)?.focus();return;}
    if(b.dataset.lessonSection){busy=true;ownsBusy=true;await beginLesson(b.dataset.lessonSection,b.dataset.lessonMode,b.dataset.restart==='true');return;}
    if(b.dataset.lessonResume){await chooseLesson(b.dataset.lessonResume);return;}
    if(b.dataset.lessonTile!==undefined){const value=Number(b.dataset.lessonTile);if((lessonDraft.order||[]).includes(value))return;lessonDraft.order=[...(lessonDraft.order||[]),value];render();(app.querySelector('[data-lesson-tile]')||app.querySelector('[data-lesson-command=check]'))?.focus();await keepLessonDraft();return;}
    if(b.dataset.lessonRemove!==undefined){const removed=lessonDraft.order.splice(Number(b.dataset.lessonRemove),1)[0];render();(app.querySelector('[data-lesson-tile="'+removed+'"]')||app.querySelector('[data-lesson-remove]')||app.querySelector('[data-lesson-command=check]'))?.focus();await keepLessonDraft();return;}
    if(b.dataset.lessonRating){busy=true;ownsBusy=true;const step=activeLesson().plan[activeLesson().cursor],c=current(lib.items.find(i=>i.id===step.itemId));await lessonCommand('check',{rating:b.dataset.lessonRating,method:lessonDraft.method||'typed',missed:selfCheckPoints(step,c,extraFor(lib.items.find(i=>i.id===step.itemId))).map((_,n)=>n).filter(n=>!(lessonDraft.points||[]).includes(n))});return;}
    if(b.dataset.lessonCommand){
      const command=b.dataset.lessonCommand;
      if(command==='reveal'||command==='unknown'){
        if(command==='reveal'&&!lessonDraft.response?.trim()&&lessonDraft.method!=='aloud')throw new Error('Try an answer or choose I don’t know yet.');
        lessonDraft.revealed=true;lessonDraft.points||=[];if(command==='unknown'){lessonDraft.method='unknown';lessonDraft.points=[];}await keepLessonDraft();render(true);return;
      }
      busy=true;ownsBusy=true;const step=activeLesson().plan[activeLesson().cursor];
      await lessonCommand(command==='skip'?'check':command,command==='skip'?{skip:true}:command==='check'?{optionId:lessonDraft.optionId,selection:step.kind==='exercise'?(lessonDraft.order?.length?lessonDraft.order:lessonDraft.matches):undefined}:{});return;
    }
    if(b.dataset.set){activeSetId=b.dataset.set;await save({selectedSet:activeSetId});view='library';render(true);return;}
    if(b.dataset.profile){busy=true;ownsBusy=true;await activateProfile({profileId:b.dataset.profile});return;}
    if(b.dataset.drill){await keepAttempt();practice=null;startDrill(lib.items.find(i=>i.id===b.dataset.drill));return;}
    if(b.dataset.move){const n=Number(b.dataset.position),target=n+(b.dataset.move==='up'?-1:1);if(!drill.outcome&&target>=0&&target<drill.order.length){[drill.order[n],drill.order[target]]=[drill.order[target],drill.order[n]];render();app.querySelector(`[data-position="${target}"]:not(:disabled)`)?.focus();}return;}
    if(b.dataset.item){selected=b.dataset.item;view='detail';render(true);return;}
    if(b.dataset.edit){selected=b.dataset.edit;const i=lib.items.find(i=>i.id===selected),c=current(i),r=c.source_refs[0],s=lib.sources.find(s=>s.id===r.source_id);formValue={...c,setId:i.setId,subject:i.subject,sourceTitle:s.title,url:s.url,excerpt:s.excerpt||'',locator:r.locator,changeReason:'',baseVersion:i.version};view='edit';render(true);return;}
    if(b.dataset.draft){const d=lib.drafts.find(d=>d.id===b.dataset.draft);formValue={sourceTitle:d.title,excerpt:d.excerpt,url:d.url};view='add';render(true);return;}
    if(b.dataset.practice){sessionCount=0;sessionStarted=now();await startItem(lib.items.find(i=>i.id===b.dataset.practice));return;}
    if(b.dataset.choice){const p=practice;busy=true;ownsBusy=true;const a=await act('choice',{optionId:b.dataset.choice},p.item,p.version,p.epoch);if(pending.some(x=>x.id===a.id)){practice=null;view='data';}else if(conflicts(lib.items.find(i=>i.id===p.item.id)).length){selected=p.item.id;practice=null;view='detail';}else{p.chosen=b.dataset.choice;sessionCount++;}render();return;}
    if(b.dataset.rating){const p=practice,c=current(p.item);busy=true;ownsBusy=true;await act('recall',{rating:b.dataset.rating,method:p.method,missed:c.required_points.map((_,n)=>n).filter(n=>!p.points.has(n))},p.item,p.version,p.epoch);await save({[`attempt:${p.item.id}`]:null});sessionCount++;practice=null;await next(p.item.id);return;}
    if(b.dataset.resolve){busy=true;ownsBusy=true;await act('resolve',{conflictId:b.dataset.resolve,resolution:b.dataset.resolution},lib.items.find(i=>i.id===selected));render();return;}
    switch(b.dataset.do){
      case 'clear-course-search':shelfQuery='';render();app.querySelector('#course-search')?.focus();break;
      case 'reset-course-shelf':shelfQuery='';favoritesOnly=false;libraryCourseId='';librarySubjectId='';render();app.querySelector('#course-search')?.focus();break;
      case 'google-login':await rawSave({nextOfflineConsent:!!document.querySelector('#offline-consent')?.checked});window.location.assign('/auth/google/start');break;
      case 'signout':await keepAttempt();pending=await read('pending')||[];view='signout';render(true);break;
      case 'confirm-signout':pending=await read('pending')||[];if(pending.length)throw new Error('Sync pending work before clearing this device.');busy=true;ownsBusy=true;await request('/api/logout',{});accountChannel?.postMessage('signed-out');lockHosted();await new Promise((resolve,reject)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').clear();t.oncomplete=resolve;t.onerror=()=>reject(t.error);}).catch(()=>{});window.location.replace('/');break;
      case 'open': busy=true;ownsBusy=true;await activateProfile({profileId:ownerId});break;
      case 'sets':view='sets';render(true);break;
      case 'profiles':profiles=(await request('/api/profiles')).profiles;view='profiles';render(true);break;
      case 'preferences':paceDraft=null;paceDraftVersion=lib.settingsVersion||0;view='preferences';render(true);break;
      case 'all-sets':activeSetId='';await save({selectedSet:activeSetId});view='today';render(true);break;
      case 'add-examples':{busy=true;ownsBusy=true;const a=await act('examples');activeSetId=lib.events.find(e=>e.id===a.id)?.setId||'';await save({selectedSet:activeSetId});view='lab';render(true);notify('Examples ready in their own set. Review their sources and adapt them.');break;}
      case 'extra-hint':drill.hintUsed=true;render();break;
      case 'check-extra':busy=true;ownsBusy=true;await checkExtra(false);break;
      case 'reveal-extra':busy=true;ownsBusy=true;await checkExtra(true);break;
      case 'view-backup':pending=await read('pending')||[];if(pending.length)throw new Error('Sync pending work first or save device recovery.');backupText=JSON.stringify(await request('/api/backup?ownerId='+encodeURIComponent(ownerId)),null,2);render();break;
      case 'copy-backup':try{await navigator.clipboard.writeText(backupText);notify('Backup JSON copied. Save it somewhere private and verify the copy.');}catch{document.querySelector('#backup-json')?.select();notify('Select the JSON and copy it manually.');}break;
      case 'clear-error':error='';render();break;
      case 'start':dueOnly=false;sessionCount=0;sessionStarted=now();await next();break;
      case 'start-due':activeSetId='';await save({selectedSet:''});dueOnly=true;sessionCount=0;sessionStarted=now();await next();break;
      case 'stop':await keepAttempt();finish();break;
      case 'reviewed':{const p=practice;busy=true;ownsBusy=true;await act('review',{},p.item,p.version,p.epoch);practice=null;const i=lib.items.find(i=>i.id===p.item.id);if(available(i))await startItem(i);else await next(p.item.id);break;}
      case 'next':{const id=practice.item.id;practice=null;await next(id);break;}
      case 'reveal':practice.method=practice.method==='aloud'?'aloud':'typed';practice.revealed=true;await keepAttempt();render(true);break;
      case 'unknown':practice.method='unknown';practice.points.clear();practice.revealed=true;await keepAttempt();render(true);break;
      case 'resume':await act('resume',{},lib.items.find(i=>i.id===selected));render();break;
      case 'reconnect':await refresh(false);render();notify(connected?'Connected. Pending work was checked.':'Still offline. Your pending work is kept.');break;
      case 'export':{pending=await read('pending')||[];if(pending.length)throw new Error('Sync pending work first, or save a device recovery file.');download(`learnloop-backup-${new Date().toISOString().slice(0,10)}.json`,await request('/api/backup'));await save({exportInitiatedAt:new Date().toISOString()});notify('Download initiated. Check that the file was saved.');break;}
      case 'pending-export':pending=await read('pending')||[];download('learnloop-device-recovery.json',{schema:'learnloop.device-recovery/1',exportedAt:new Date().toISOString(),library:lib,pending,editor:await read('editor'),rejected:await read('rejected'),setAside:await read('setAside')});notify('Device recovery download initiated. This file needs manual reconciliation, not full-backup restore.');break;
      case 'set-aside':{if(!confirm('Have you saved a device recovery file? Old pending actions will be set aside on this device, not applied.'))break;let old=[];await changePending(list=>{old=list.filter(a=>a.epoch!==lib.epoch);return list.filter(a=>a.epoch===lib.epoch);});await save({setAside:[...(await read('setAside')||[]),...old]});render();break;}
      case 'attention':filter='attention';view='library';render(true);break;
      case 'persist':storagePersistent=await navigator.storage?.persist?.()||false;render();break;
      case 'capture':{busy=true;ownsBusy=true;const f=new FormData(document.querySelector('#item-form'));await act('draft',{title:f.get('sourceTitle')||'Untitled note',excerpt:f.get('excerpt'),url:f.get('url')});await save({editor:null});formValue=null;view='library';render(true);notify(pending.length?'Note kept on device, pending sync.':'Note captured.');break;}
      case 'apply-file':{
        busy=true;ownsBusy=true;pending=await read('pending')||[];if(pending.length)throw new Error('Sync or preserve pending work before replacing the library.');
        const result=await request(`/api/${preview.mode}`,{...preview,confirmation:document.querySelector('#restore-confirm')?.value});
        await accept(result);preview=null;backupText='';importDraft='';render(true);notify(result.message);break;
      }
    }
  }catch(e){error=e.message;render();}
  finally{if(ownsBusy){busy=false;render();if(lessonFocusAfterRender){const focus=lessonFocusAfterRender==='feedback'?'.lesson-card .feedback':lessonFocusAfterRender==='builder-preview'?'#course-preview-heading':lessonFocusAfterRender==='builder-next'?'[data-builder=next]':lessonFocusAfterRender==='builder-previous'?'[data-builder=previous]':'#main';const target=app.querySelector(focus),destination=target&&!target.disabled?target:app.querySelector('#course-preview-heading')||app.querySelector('#main');destination?.focus();if(lessonFocusAfterRender.startsWith('builder-'))destination?.scrollIntoView({block:'center'});lessonFocusAfterRender='';}if(shelfFocusAfterRender){(app.querySelector('[data-favorite-set="'+CSS.escape(shelfFocusAfterRender)+'"]')||app.querySelector('[data-course-filter="favorites"]'))?.focus();shelfFocusAfterRender='';}}}
});
app.addEventListener('input',async e=>{
  try{
    if(e.target.id==='invitation-code'&&inviteState){
      inviteState.code=e.target.value;
      inviteState.codeRevision=(inviteState.codeRevision||0)+1;
      inviteState.preview=null;
      app.querySelector('[data-invite-preview]')?.remove();
      return;
    }
    if(e.target.id==='catalog-search'){catalogState.query=e.target.value;catalogState.preview=null;catalogState.selectedId='';const start=e.target.selectionStart;render();const input=app.querySelector('#catalog-search');input.focus();input.setSelectionRange(start,start);return;}
    if(e.target.id==='catalog-json'){adminCatalogState.json=e.target.value;return;}
    if(e.target.id==='catalog-subject-id'||e.target.id==='catalog-subject-label'){adminCatalogState.subjectForm||={};adminCatalogState.subjectForm[e.target.id==='catalog-subject-id'?'id':'label']=e.target.value;return;}
    if(e.target.dataset.subjectLabel){(adminCatalogState.subjectLabels||={})[e.target.dataset.subjectLabel]=e.target.value;return;}
    if(e.target.closest('#course-builder-form')){if(['practiceKind','choiceEnabled'].includes(e.target.name))return;collectEditor(courseEditor,app.querySelector('#course-builder-form'));builderPreview=null;app.querySelector('[data-builder="publish"]')?.setAttribute('disabled','');await persistCourseEditor();return;}
    if(e.target.id==='course-search'){shelfQuery=e.target.value;render();}
    else if(e.target.id==='lesson-response'){lessonDraft.response=e.target.value;const compare=app.querySelector('[data-lesson-command=reveal]');if(compare)compare.disabled=!lessonDraft.response.trim();await keepLessonDraft();}
    else if(e.target.closest('#set-form')){setDraft=Object.fromEntries(new FormData(e.target.form));await save({setDraft});}
    else if(e.target.id==='gap-response'){drill.response=e.target.value;const b=app.querySelector('[data-do=check-extra]');if(b)b.disabled=!drill.response.trim();}
    else if(e.target.id==='pasted-json'){importDraft=e.target.value;preview=null;app.querySelector('[data-do=apply-file]')?.setAttribute('disabled','');}
    else if(e.target.id==='response'){practice.response=e.target.value;await keepAttempt();const b=app.querySelector('[data-do=reveal]');if(b)b.disabled=!(practice.response.trim()||practice.method==='aloud');}
    else if(e.target.id==='search'){search=e.target.value;const start=e.target.selectionStart;render();const input=document.querySelector('#search');input.focus();input.setSelectionRange(start,start);}
    else if(e.target.closest('#item-form')){const f=new FormData(e.target.form);const obj=Object.fromEntries(f);obj.required_points=String(obj.points||'').split('\n').map(p=>p.trim()).filter(Boolean);formValue={...formValue,...obj};if(view==='add')await save({editor:formValue});}
  }catch(e){notify('Device storage could not save this draft. Keep a copy before leaving.');}
});
app.addEventListener('change',async e=>{
  if(e.target.id==='spanish-instructions'&&['auto','en','es'].includes(e.target.value)){
    spanishPreference=e.target.value;await save({spanishPreference});return;
  }
  try{
    if(e.target.id==='catalog-subject'){catalogState.subjectId=e.target.value;catalogState.preview=null;catalogState.selectedId='';render();app.querySelector('#catalog-subject')?.focus();return;}
    if(e.target.id==='catalog-file'){const file=e.target.files[0];if(!file)return;if(file.size>1000000)throw new Error('Choose course JSON under1MB.');await importCatalogDraft(JSON.parse(await file.text()));return;}
    if(e.target.id==='course-file'){const file=e.target.files[0];if(!file)return;if(file.size>1000000)throw new Error('Choose a course JSON file smaller than 1 MB.');await importCourseDraft(JSON.parse(await file.text()));return;}
    if(e.target.closest('#course-builder-form')){collectEditor(courseEditor,app.querySelector('#course-builder-form'));builderPreview=null;await persistCourseEditor();if(['choiceEnabled','practiceKind'].includes(e.target.name)){const name=e.target.name;render();app.querySelector('[name="'+name+'"]')?.focus();}return;}
    if(e.target.name==='lesson-choice'){lessonDraft.optionId=e.target.value;await keepLessonDraft();app.querySelector('[data-lesson-command=check]').disabled=false;}
    if(e.target.dataset.lessonMatch!==undefined){lessonDraft.matches||=[];lessonDraft.matches[Number(e.target.dataset.lessonMatch)]=e.target.value===''?null:Number(e.target.value);await keepLessonDraft();const fields=[...app.querySelectorAll('[data-lesson-match]')];app.querySelector('[data-lesson-command=check]').disabled=fields.some(f=>f.value==='');}
    if(e.target.id==='lesson-aloud'){lessonDraft.method=e.target.checked?'aloud':'typed';await keepLessonDraft();}
    if(e.target.dataset.lessonPoint!==undefined){const n=Number(e.target.dataset.lessonPoint),points=new Set(lessonDraft.points||[]);e.target.checked?points.add(n):points.delete(n);lessonDraft.points=[...points];await keepLessonDraft();const focus=e.target.dataset.lessonPoint;render();app.querySelector('[data-lesson-point="'+focus+'"]')?.focus();}
    if(e.target.id==='set-picker'){activeSetId=e.target.value;await save({selectedSet:activeSetId});render();}
    if(e.target.id==='exercise-kind'){for(const block of app.querySelectorAll('[data-exercise-fields]'))block.hidden=block.dataset.exerciseFields!==e.target.value;}
    if(e.target.id==='aloud'){practice.method=e.target.checked?'aloud':'typed';await keepAttempt();const b=app.querySelector('[data-do=reveal]');b.disabled=!(practice.response.trim()||practice.method==='aloud');}
    if(e.target.dataset.point!==undefined){const n=Number(e.target.dataset.point);e.target.checked?practice.points.add(n):practice.points.delete(n);for(const b of app.querySelectorAll('[data-rating]'))b.disabled=b.dataset.rating!=='Again'&&(practice.points.size!==current(practice.item).required_points.length||practice.method==='unknown');}
    if(e.target.id==='file-mode'){fileMode=e.target.value;preview=null;render();}
    if(e.target.id==='import-set'){preview=null;}
    if(e.target.id==='data-file'){
      const file=e.target.files[0];if(!file)return;if(file.size>12*1024*1024)throw new Error('Choose a file smaller than 12 MB.');
      await previewJson(JSON.parse(await file.text()));
    }
  }catch(e){error=e.message;preview=null;render();}
});
app.addEventListener('submit',async e=>{
  if(e.target.id==='account-name-form'){
    e.preventDefault();if(busy)return;
    const input=e.target.elements.displayName;
    const name=input.value;
    try{
      busy=true;error='';
      const result=await request('/api/account/name',{ownerId,name,expectedName:e.target.dataset.savedName});
      if(result.profile?.id!==ownerId)throw new Error('Reopen your account to save changes.');
      profile=result.profile;
      await save({profile});
      notify('Display name saved.');
    }catch(e){error=e.message;}
    finally{
      busy=false;render();
      if(error&&lib&&view==='account'){
        const field=app.querySelector('#account-display-name');
        if(field)field.value=name;
      }
    }
    return;
  }
  if(['invite-create-form','invite-preview-form'].includes(e.target.id)){
    e.preventDefault();if(busy||!inviteState)return;
    const data=new FormData(e.target);
    try{
      busy=true;error='';
      if(e.target.id==='invite-create-form')await actOnCourseInvite('create',{courseId:inviteState.courseId,confirm:data.has('copyConsent')?'SHARE_COPY':''});
      else{
        inviteState.preview=null;
        inviteState.code=String(data.get('inviteCode')||'');
        app.querySelector('[data-invite-preview]')?.remove();
        await actOnCourseInvite('preview',{code:inviteState.code.trim()});
      }
    }catch(e){error=e.message;}
    finally{busy=false;render();}
    return;
  }
  if(e.target.id==='preferences-form'){
    e.preventDefault();if(busy)return;
    try{busy=true;const f=Object.fromEntries(new FormData(e.target));paceDraft={newPerDay:Number(f.newPerDay),sessionMinutes:Number(f.sessionMinutes),sessionAttempts:Number(f.sessionAttempts),introMode:f.introMode};validatePace(paceDraft);await act('settings',{preferences:paceDraft,settingsVersion:paceDraftVersion});paceDraft=null;view='today';render(true);notify('Learning pace saved. Existing return times are unchanged.');}catch(e){error=e.message;paceDraftVersion=lib.settingsVersion||0;render();}finally{busy=false;render();}return;
  }
  if(e.target.id==='json-preview-form'){
    e.preventDefault();if(busy)return;
    try{busy=true;importDraft=new FormData(e.target).get('json');await previewJson(JSON.parse(importDraft));}catch(e){error=e.message;preview=null;render();}finally{busy=false;render();}return;
  }
  if(['set-form','profile-form'].includes(e.target.id)){
    e.preventDefault();if(busy)return;
    try{busy=true;const input=Object.fromEntries(new FormData(e.target));
      if(e.target.id==='set-form'){const action=await act('createSet',input);activeSetId=lib.events.find(e=>e.id===action.id)?.setId||'';setDraft={};await save({selectedSet:activeSetId,setDraft});view='library';render(true);notify('Learning set created. Add your first idea.');}
      else await activateProfile({createName:input.name});
    }catch(e){error=e.message;render();}finally{busy=false;render();}return;
  }
  if(e.target.id!=='item-form')return;e.preventDefault();if(busy)return;
  try{
    busy=true;const input=Object.fromEntries(new FormData(e.target));input.required_points=input.points.split('\n').map(p=>p.trim()).filter(Boolean);input.practice=exerciseFromForm(input);delete input.points;
    const item=view==='edit'?lib.items.find(i=>i.id===selected):null;
    await act('saveItem',{content:input},item,item?formValue.baseVersion:undefined);
    if(pending.length){view='data';render();return;}
    if(!item)await save({editor:null});formValue=null;view='library';render(true);notify(item?'Correction saved as a new revision.':'Item saved. Begin with Review.');
  }catch(e){error=e.message;render();}finally{busy=false;render();}
});
window.addEventListener('online',()=>refresh(!practice));
window.addEventListener('offline',()=>{connected=false;if(!practice&&!drill)render();else notify('Offline. Attempts will be kept on this device.');});
window.addEventListener('focus',()=>refresh(!practice));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(!practice);});
setInterval(()=>{if(!document.hidden&&!busy)refresh(!practice);},15000);
try{
  await migrateDeviceCache();let info=null;
  try{info=await request('/api/auth');}catch{}
  publicSignup=info?.publicSignup===true;
  initialSubjectId=info?.firstSubjectId||'';
  authMode=info?.mode||await rawRead('authMode')||(['127.0.0.1','localhost'].includes(location.hostname)?'local':'google');
  await rawSave({authMode});
  const savedOwner=await rawRead('activeOwner');ownerId=info?.authenticated?info.profile.id:savedOwner||'local-owner';
  sessionExpiresAt=info?.sessionExpiresAt||await read('sessionExpiresAt')||0;
  if(authMode==='google'){
    if(info?.authenticated){
      await rawSave({activeOwner:ownerId});await save({sessionExpiresAt,authDenied:false});
      const consent=await rawRead('nextOfflineConsent');if(consent!==undefined&&consent!==null){await save({offlineConsent:consent===true});await rawSave({nextOfflineConsent:null});}
    }else if(info||!canOpenOffline({mode:authMode,consent:await read('offlineConsent'),owner:savedOwner,expires:sessionExpiresAt,authenticatedFailure:await read('authDenied')===true})){
      if(info)await save({authDenied:true});
      lockHosted();render();
      if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
      throw Object.assign(new Error('Sign in required.'),{accountLocked:true});
    }
    hostedUnlocked=true;
  }
  [lib,pending,device]=await Promise.all([read('library'),read('pending'),read('device')]);pending=pending||[];device=device||uuid();await save({device});
  if(lib)initialSubjectId='';
  lessonSessionId=await read('selectedLesson')||'';setDraft=await read('setDraft')||{};await loadLessonDraft();
  profile=await read('profile')||{id:ownerId,name:ownerId==='local-owner'?'My personal library':'Saved local profile'};
  activeSetId=await read('selectedSet')||'';ensureSets();
  storagePersistent=await navigator.storage?.persisted?.()||false;
  await loadCourseEditors();render();await refresh(true);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>notify('Offline shell unavailable. Online learning still works.'));
}catch(e){if(!e.accountLocked)error='Device storage could not open. Allow browser site storage to save learning safely.';render();}
