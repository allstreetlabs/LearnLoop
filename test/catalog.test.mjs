import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createApp} from '../server.mjs';
import {readConfig} from '../lib/config.mjs';
import {hash,makeBackup,validateBackup} from '../lib/domain.mjs';
import {sections,sectionEvidence} from '../public/sections.js';
import {captureData} from '../scripts/capture-data.mjs';
import {prepareRecovery} from '../scripts/prepare-recovery.mjs';

const base=process.env.LEARNLOOP_TEST_ROOT||tmpdir();
export function fictionalCourse(){
 const id='fictional-course-'+randomUUID();
 return {schema:'learnloop.course/1',id,version:1,title:'Fictional catalog course',description:'Synthetic local QA only.',subjectId:'industry',sections:[{id:'section-one',title:'One small procedure',ideas:[0,1].map(n=>({id:id+'-idea-'+n,readingTitle:'Fictional step '+(n+1),prompt:'What is fictional step '+(n+1)+'?',answer:'Confirm fictional step '+(n+1)+'.',explanation:'Synthetic example, not real advice.',required_points:['Confirm step '+(n+1)],recallMode:'aloud',choice:null,practice:null,presentation:{},source:{title:'Fictional note',url:'https://example.com/fictional',locator:'Step '+(n+1),excerpt:'Synthetic source for isolated tests.'}}))}]};
}
async function fixture(){
 mkdirSync(base,{recursive:true});const dataDir=mkdtempSync(join(base,'catalog-'));let clock=Date.parse('2026-12-07T12:00:00Z');
 const app=await createApp({dataDir,config:readConfig({LEARNLOOP_ADMIN_OWNERS:'["local-owner"]'}),now:()=>new Date(clock).toISOString()});
 await new Promise((r,j)=>{app.server.once('error',j);app.server.listen(0,'127.0.0.1',r);});const origin='http://127.0.0.1:'+app.server.address().port;
 const call=async(path,cookie,data,headers={})=>{const res=await fetch(origin+path,{method:data===undefined?'GET':'POST',headers:{...(cookie?{cookie}:{}),...(data===undefined?{}:{origin,'content-type':'application/json'}),...headers},...(data===undefined?{}:{body:JSON.stringify(data)})});return {status:res.status,cookie:res.headers.get('set-cookie')?.split(';')[0],body:await res.json()};};
 const admin=await call('/api/session',null,{}),learner=await call('/api/session',null,{createName:'Fictional learner'}),other=await call('/api/session',null,{createName:'Other fictional learner'});
 const publish=async def=>{const saved=await call('/api/admin/catalog/draft',admin.cookie,{definition:def,expectedVersion:(await call('/api/admin/catalog',admin.cookie)).body.drafts.find(d=>d.id===def.id)?.revision||0});assert.equal(saved.status,200,JSON.stringify(saved.body));const input={definition:def,expectedVersion:saved.body.result.revision};const preview=await call('/api/admin/catalog/preview',admin.cookie,input);assert.equal(preview.status,200,JSON.stringify(preview.body));const published=await call('/api/admin/catalog/publish',admin.cookie,{...input,previewHash:preview.body.previewHash,confirmation:'PUBLISH'});assert.equal(published.status,200,JSON.stringify(published.body));return {input,preview:preview.body,published:published.body};};
 const enroll=async(id,cookie=learner.cookie)=>{const preview=await call('/api/catalog/preview',cookie,{id});assert.equal(preview.status,200,JSON.stringify(preview.body));const result=await call('/api/catalog/enroll',cookie,{id,...preview.body,confirmation:'ADD_OR_UPDATE'});assert.equal(result.status,200,JSON.stringify(result.body));return result.body;};
 return {app,dataDir,call,admin,learner,other,publish,enroll,advance:ms=>clock+=ms,clock:()=>clock,close:()=>new Promise(r=>app.server.close(r))};
}

test('catalog authority, private drafts, CAS/idempotent publishing and opt-in owner isolation',async()=>{
 const f=await fixture();try{
  assert.equal(f.admin.body.permissions.manageCatalog,true);assert.equal(f.learner.body.permissions.manageCatalog,false);
  assert.equal((await f.call('/api/admin/catalog')).status,401);
  for(const path of ['/api/admin/catalog','/api/admin/catalog/draft','/api/admin/catalog/preview','/api/admin/catalog/publish','/api/admin/catalog/availability','/api/admin/subjects'])assert.equal((await f.call(path,f.learner.cookie,path==='/api/admin/catalog'?undefined:{manageCatalog:true,ownerId:'local-owner'})).status,403);
  const def=fictionalCourse(),before=hash((await f.call('/api/state',f.learner.cookie)).body.library);
  const draft=await f.call('/api/admin/catalog/draft',f.admin.cookie,{definition:def,expectedVersion:0});assert.equal(draft.status,200);
  assert(!(await f.call('/api/catalog',f.learner.cookie)).body.courses.some(c=>c.id===def.id));
  assert.equal((await f.call('/api/state',f.learner.cookie)).body.library.courseDrafts,undefined);
  const stale=structuredClone(def);stale.title+=' elsewhere';assert.equal((await f.call('/api/admin/catalog/draft',f.admin.cookie,{definition:stale,expectedVersion:0})).status,409);
  const input={definition:def,expectedVersion:draft.body.result.revision};const preview=await f.call('/api/admin/catalog/preview',f.admin.cookie,input);assert.equal(preview.status,200);
  assert.equal(hash((await f.call('/api/state',f.admin.cookie)).body.library),hash(f.admin.body.library));assert.equal(hash((await f.call('/api/state',f.learner.cookie)).body.library),before);
  assert.equal((await f.call('/api/admin/catalog/publish',f.admin.cookie,{...input,previewHash:'wrong',confirmation:'PUBLISH'})).status,409);
  const valid={...input,previewHash:preview.body.previewHash,confirmation:'PUBLISH'};assert.equal((await f.call('/api/admin/catalog/publish',f.admin.cookie,valid)).status,200);assert.equal((await f.call('/api/admin/catalog/publish',f.admin.cookie,valid)).body.result.duplicate,true);
  const listed=(await f.call('/api/catalog',f.learner.cookie)).body.courses.find(c=>c.id===def.id);assert.equal(listed.status,'available');assert.equal(listed.definition,undefined);assert.equal(listed.actor_id,undefined);
  assert.equal(hash((await f.call('/api/state',f.learner.cookie)).body.library),before);
  const previewAdd=(await f.call('/api/catalog/preview',f.learner.cookie,{id:def.id})).body;
  const state=(await f.call('/api/state',f.learner.cookie)).body.library;await f.call('/api/action',f.learner.cookie,{id:randomUUID(),epoch:state.epoch,type:'favoriteSet',setId:state.sets[0].id,favorite:true});
  assert.equal((await f.call('/api/catalog/enroll',f.learner.cookie,{id:def.id,...previewAdd,confirmation:'ADD_OR_UPDATE'})).status,409);
  const saved=await f.enroll(def.id);assert.equal(saved.library.items.filter(i=>i.setId===def.id).length,2);assert(saved.curatedCourseIds.includes(def.id));
  const dup=await f.enroll(def.id);assert.equal(dup.summary.duplicate,true);assert.equal(hash(dup.library),hash(saved.library));assert.equal(hash((await f.call('/api/state',f.other.cookie)).body.library),hash(f.other.body.library));
  const backup=(await f.call('/api/backup',f.learner.cookie)).body;validateBackup(backup);assert(!JSON.stringify(backup).includes('curated_course_drafts'));assert.equal(backup.permissions,undefined);
 }finally{await f.close();}
});

test('saved editor-format gap/order/matching drafts preview and publish after normalizing exercise property order',async()=>{
 const f=await fixture();try{
  for(const practice of [
   {kind:'cloze',question:'Complete the fictional step.',hint:'',template:'Confirm the [[step]].',aliases:[]},
   {kind:'sequence',question:'Order the fictional steps.',hint:'',steps:['Plan','Prepare','Check']},
   {kind:'match',question:'Match the fictional terms.',hint:'',pairs:[['Plan','Decide first'],['Check','Verify last']]}
  ]){const def=fictionalCourse();def.sections[0].ideas[0].practice=practice;const result=await f.publish(def);assert.equal(result.preview.summary.added,2);const enrolled=await f.enroll(def.id);assert.equal(enrolled.library.items.find(i=>i.id===def.sections[0].ideas[0].id).revisions.at(-1).practice.kind,practice.kind);}
 }finally{await f.close();}
});

test('catalog updates preserve genuine due progress through renames/version jumps and reset only corrected ideas',async()=>{
 const f=await fixture();try{
  const def=fictionalCourse();await f.publish(def);let state=await f.enroll(def.id);const user=f.learner.cookie;
  const action=async input=>{f.advance(20*60000);const r=await f.call('/api/action',user,{id:randomUUID(),epoch:state.library.epoch,...input});assert.equal(r.status,200,JSON.stringify(r.body));state=r.body;};
  const section=sections(state.library).find(c=>c.id===def.id).sections[0];await action({type:'lesson',command:'begin',sectionId:section.id});const roundId=state.library.lessonSessions.at(-1).id;
  while(true){let round=state.library.lessonSessions.find(r=>r.id===roundId);if(round.completedAt)break;const step=round.plan[round.cursor];await action({type:'lesson',command:'check',sessionId:round.id,sessionVersion:round.version,...(step.kind==='recall'?{rating:'Good',method:'typed',missed:[]}:{})});round=state.library.lessonSessions.find(r=>r.id===roundId);await action({type:'lesson',command:'continue',sessionId:round.id,sessionVersion:round.version});}
  const ideaId=def.sections[0].ideas[0].id;let item=state.library.items.find(i=>i.id===ideaId);assert(item.card);f.advance(Math.max(0,Date.parse(item.card.due)-f.clock())+60000);
  await action({type:'recall',itemId:ideaId,version:item.version,contentRevision:item.revisions.at(-1).revision,rating:'Good',method:'typed',missed:[]});assert.equal(state.library.events.at(-1).kind,'recall');
  const before=structuredClone(state.library),otherBefore=hash((await f.call('/api/state',f.other.cookie)).body.library);
  const renamed=structuredClone(def);renamed.version=2;renamed.sections[0].title='Renamed section';await f.publish(renamed);
  const third=structuredClone(renamed);third.version=3;third.description='Metadata-only third version';await f.publish(third);
  assert.equal(hash((await f.call('/api/state',user)).body.library),hash(before));state=await f.enroll(def.id);
  assert.deepEqual(state.library.items,before.items);assert.deepEqual(state.library.events,before.events);assert.deepEqual(state.library.lessonSessions,before.lessonSessions);assert.deepEqual(state.library.sources,before.sources);
  assert.equal(sectionEvidence(state.library,sections(state.library).find(c=>c.id===def.id).sections[0]).covered,4);
  const corrected=structuredClone(third);corrected.version=4;corrected.sections[0].ideas[0].answer='Corrected fictional reference.';await f.publish(corrected);state=await f.enroll(def.id);
  item=state.library.items.find(i=>i.id===ideaId);assert.equal(item.stage,'review');assert.equal(item.card,null);assert.equal(item.revisions.length,2);assert.deepEqual(state.library.events,before.events);assert.deepEqual(state.library.items.filter(i=>i.id!==ideaId),before.items.filter(i=>i.id!==ideaId));
  assert.equal(hash((await f.call('/api/state',f.other.cookie)).body.library),otherBefore);validateBackup(makeBackup(state.library));
  const illegal=structuredClone(corrected);illegal.version=5;illegal.sections[0].ideas.pop();const d=await f.call('/api/admin/catalog/draft',f.admin.cookie,{definition:illegal,expectedVersion:4});assert.equal(d.status,200);assert.equal((await f.call('/api/admin/catalog/preview',f.admin.cookie,{definition:illegal,expectedVersion:d.body.result.revision})).status,400);
 }finally{await f.close();}
});

test('subjects and retirement are admin-controlled, CAS guarded and retain saved courses; personal collisions are refused',async()=>{
 const f=await fixture();try{
  const def=fictionalCourse();await f.publish(def);const enrolled=await f.enroll(def.id),before=hash(enrolled.library);
  let admin=(await f.call('/api/admin/catalog',f.admin.cookie)).body;const subjectHash=admin.subjectsHash;
  assert.equal((await f.call('/api/admin/subjects',f.admin.cookie,{action:'add',id:'science',label:'Science',expectedHash:subjectHash})).status,200);
  assert.equal((await f.call('/api/admin/subjects',f.admin.cookie,{action:'rename',id:'science',label:'Sciences',expectedHash:subjectHash})).status,409);
  admin=(await f.call('/api/admin/catalog',f.admin.cookie)).body;assert.equal((await f.call('/api/admin/subjects',f.admin.cookie,{action:'archive',id:'industry',expectedHash:admin.subjectsHash})).status,400);
  const c=admin.courses.find(c=>c.id===def.id);const hide={id:c.id,version:c.version,sha256:c.sha256,expectedActive:true,active:false,confirmation:'HIDE'};assert.equal((await f.call('/api/admin/catalog/availability',f.admin.cookie,hide)).status,200);
  assert(!(await f.call('/api/catalog',f.other.cookie)).body.courses.some(c=>c.id===def.id));assert.equal(hash((await f.call('/api/state',f.learner.cookie)).body.library),before);assert.equal((await f.call('/api/catalog/preview',f.other.cookie,{id:def.id})).status,404);
  assert.equal((await f.call('/api/admin/catalog/availability',f.admin.cookie,{...hide,expectedActive:false,active:true,confirmation:'SHOW'})).status,200);
  const privateDef=structuredClone(def);privateDef.title='Private modified copy';const p=(await f.call('/api/courses/preview',f.other.cookie,{definition:privateDef})).body;assert.equal((await f.call('/api/courses/publish',f.other.cookie,{definition:privateDef,...p,confirmation:'PUBLISH'})).status,200);
  assert.equal((await f.call('/api/catalog/preview',f.other.cookie,{id:def.id})).status,409);
  const beforePublish=(await f.call('/api/admin/catalog',f.admin.cookie)).body;const second=structuredClone(def);second.version=2;second.title='Next title';const draft=(await f.call('/api/admin/catalog/draft',f.admin.cookie,{definition:second,expectedVersion:1})).body;const input={definition:second,expectedVersion:draft.result.revision};const preview=(await f.call('/api/admin/catalog/preview',f.admin.cookie,input)).body;
  await f.call('/api/admin/subjects',f.admin.cookie,{action:'rename',id:'science',label:'Natural science',expectedHash:beforePublish.subjectsHash});assert.equal((await f.call('/api/admin/catalog/publish',f.admin.cookie,{...input,previewHash:preview.previewHash,confirmation:'PUBLISH'})).status,409);
 }finally{await f.close();}
});

test('SQLite capture/recovery preserves catalog versions, private drafts and subjects; config grants no default admin',async()=>{
 assert.deepEqual(readConfig({}).adminOwners,[]);assert.throws(()=>readConfig({LEARNLOOP_ADMIN_OWNERS:'["bad id"]'}));assert.throws(()=>readConfig({LEARNLOOP_ADMIN_OWNERS:'["x","x"]'}));
 const f=await fixture();let closed=false;try{
  const def=fictionalCourse();await f.publish(def);const v2=structuredClone(def);v2.version=2;v2.title='Private next draft';await f.call('/api/admin/catalog/draft',f.admin.cookie,{definition:v2,expectedVersion:1});await f.enroll(def.id);await f.close();closed=true;
  const dest=mkdtempSync(join(base,'catalog-backup-'));const capture=await captureData({source:join(f.dataDir,'learnloop.sqlite'),destination:dest,releaseSha:'a'.repeat(40)});
  const receipt=await prepareRecovery({source:join(capture.directory,'learnloop.sqlite'),destination:join(dest,'recovered'),sha256:capture.files[0].sha256});assert.equal(receipt.requiresFreshSignIn,true);
  const input=new DatabaseSync(join(capture.directory,'learnloop.sqlite'),{readOnly:true}),output=new DatabaseSync(join(dest,'recovered','learnloop.sqlite'),{readOnly:true});
  try{for(const table of ['public_course_catalog','curated_course_drafts','curated_course_revisions','subject_registry'])assert.deepEqual(output.prepare('SELECT * FROM '+table+' ORDER BY rowid').all(),input.prepare('SELECT * FROM '+table+' ORDER BY rowid').all());assert.equal(output.prepare('SELECT count(*) n FROM sessions').get().n,0);}finally{input.close();output.close();}
 }finally{if(!closed)await f.close();}
});
