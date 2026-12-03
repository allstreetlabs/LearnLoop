import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {seedLibrary,hash,makeBackup,validateBackup,applyAction} from '../lib/domain.mjs';
import {publishCourse,saveCourseDraft,checkedCourse} from '../lib/courses.mjs';
import {DEFAULT_SUBJECTS,validateCourse,newCourse} from '../public/course-schema.js';
import {sections,lessonPlan,sessionCurrent,sectionEvidence,lessonContent,extraFor} from '../public/sections.js';
import {pilotCards} from '../public/pilot-guidance.js';
import {sectionsView,studyView,progressView} from '../public/section-screens.js';
import {createApp} from '../server.mjs';
const now='2026-12-03T20:00:00.000Z';
export function fixture(){const c=newCourse('industry');c.title='Synthetic lumen course';c.sections[0].title='Fictional symbols';c.sections[0].ideas=[0,1,2].map(n=>({id:randomUUID(),prompt:'Recall synthetic symbol '+n,answer:'Fictional answer '+n,required_points:['Point '+n],explanation:'Synthetic testing only.',readingTitle:'Reading '+n,recallMode:'auto',presentation:{answerAlternative:'A simpler synthetic reading.'},source:{title:'Fictional local fixture',url:'https://example.test/source',locator:'Example '+n,excerpt:'Synthetic only'},choice:{question:'Choose symbol '+n,options:[{id:'yes',text:'Synthetic correct '+n,correct:true,feedback:'Matches this fictional fixture.'},{id:'no',text:'Synthetic distractor '+n,correct:false,feedback:'This does not match the fixture.'}]},practice:n===0?{kind:'match',question:'Match fictional letters',pairs:[['A','Alpha'],['B','Beta']]}:n===1?{kind:'sequence',question:'Order fictional symbols',steps:['One','Two','Three']}:{kind:'cloze',question:'Recall the fictional value',template:'The symbol is [[C]].',aliases:[]}}));return c;}
test('course document is data-only, refuses injected publisher/unknown subjects, and accepts native guided formats',()=>{
 const c=fixture();assert.equal(validateCourse(c).sections[0].ideas.length,3);
 assert.throws(()=>validateCourse({...c,publisher:'learnloop'}),/Publisher/);
 assert.throws(()=>validateCourse({...c,subjectId:'user-made'}),/admin-managed/);
 const invalid=structuredClone(c);invalid.sections[0].ideas[0].source.url='javascript:alert(1)';assert.throws(()=>validateCourse(invalid),/HTTPS/);
 const lib=seedLibrary(now),before=hash(lib),p=publishCourse(lib,c,now,DEFAULT_SUBJECTS);assert.equal(hash(lib),before);assert.equal(p.summary.added,3);
 const s=sections(p.library).find(s=>s.id===c.id).sections[0],plan=lessonPlan(s);assert.equal(plan.length,12);assert.equal(plan.filter(s=>s.kind==='choice').length,3);assert.equal(plan.filter(s=>s.kind==='exercise').length,3);
 assert.deepEqual(validateBackup(makeBackup(p.library)).sets.find(s=>s.id===c.id).courseDefinition,checkedCourse(c,{subjects:DEFAULT_SUBJECTS}));
 const broken=structuredClone(p.library);broken.sets.find(s=>s.id===c.id).courseDefinition.sections[0].ideas[0].id='missing-idea';assert.throws(()=>validateBackup(makeBackup(broken)),/Broken course idea/);
 const repeated=publishCourse(p.library,c,now,DEFAULT_SUBJECTS);assert.equal(repeated.summary.duplicate,true);assert.equal(hash(repeated.library),hash(p.library));
});
test('draft conflicts and course revisions retain unrelated evidence, source versions and stable course/section identities',()=>{
 const base=seedLibrary(now),c=fixture();let saved=saveCourseDraft(base,c,0,now,DEFAULT_SUBJECTS);assert.equal(saved.draft.version,1);
 const edit=structuredClone(c);edit.title='Changed draft';assert.throws(()=>saveCourseDraft(saved.library,edit,0,now,DEFAULT_SUBJECTS),/another device/);
 assert.equal(saveCourseDraft(saved.library,c,0,now,DEFAULT_SUBJECTS).draft.version,1);
 let lib=publishCourse(base,c,now,DEFAULT_SUBJECTS).library;const section=sections(lib).find(s=>s.id===c.id).sections[0];
 applyAction(lib,{id:randomUUID(),epoch:lib.epoch,type:'lesson',command:'begin',sectionId:section.id},now);const round=lib.lessonSessions.at(-1);
 applyAction(lib,{id:randomUUID(),epoch:lib.epoch,type:'lesson',command:'check',sessionId:round.id,sessionVersion:round.version},now);
 const originalItems=structuredClone(lib.items.slice(0,24)),priorSources=structuredClone(lib.sources),firstRevision=structuredClone(lib.items.find(i=>i.id===c.sections[0].ideas[0].id).revisions[0]);
 const v2=structuredClone(c);v2.version=2;v2.subjectId='technology';v2.title='Moved synthetic course';const moved=publishCourse(lib,v2,now,DEFAULT_SUBJECTS);assert.equal(moved.summary.changed,0);assert(sessionCurrent(moved.library,moved.library.lessonSessions.at(-1)));assert.equal(sections(moved.library).find(s=>s.id===c.id).sections[0].id,section.id);
 const v3=structuredClone(v2);v3.version=3;v3.sections[0].ideas[0].answer='Corrected fictional answer';const result=publishCourse(moved.library,v3,now,DEFAULT_SUBJECTS);assert.equal(result.summary.changed,1);assert.equal(result.summary.unchanged,2);assert.deepEqual(result.library.items.slice(0,24),originalItems);assert.deepEqual(result.library.sources.slice(0,priorSources.length),priorSources);assert.deepEqual(result.library.items.find(i=>i.id===c.sections[0].ideas[0].id).revisions[0],firstRevision);assert(!sessionCurrent(result.library,result.library.lessonSessions.at(-1)));assert.equal(sectionEvidence(result.library,sections(result.library).find(s=>s.id===c.id).sections[0]).recalled,0);
 const removed=structuredClone(v3);removed.version=4;removed.sections[0].ideas.pop();assert.throws(()=>publishCourse(result.library,removed,now,DEFAULT_SUBJECTS),/Removing published/);
});
test('new course data never inherits compiled pilot choices or extras from an exact-text collision',()=>{
 const [prompt,card]=Object.entries(pilotCards)[0],c=fixture(),idea=c.sections[0].ideas[0];Object.assign(idea,{prompt,answer:card.answer,choice:null,practice:null,presentation:{}});
 const lib=publishCourse(seedLibrary(now),c,now,DEFAULT_SUBJECTS).library,item=lib.items.find(i=>i.id===idea.id);
 assert.equal(lessonContent(item.revisions[0]).choice,null);assert.equal(extraFor(item),null);
});
test('subject/card navigation and actual preview renderer keep bars, native matching and data-based helpers',()=>{
 const c=fixture(),lib=publishCourse(seedLibrary(now),c,now,DEFAULT_SUBJECTS).library;
 assert.match(sectionsView(lib,()=>''),/<h1>Subjects/);assert.match(sectionsView(lib,()=>'',{subjectId:'industry'}),/View sections/);
 assert.match(sectionsView(lib,()=>'',{courseId:c.id}),/Course activities covered/);
 const section=sections(lib).find(s=>s.id===c.id).sections[0];applyAction(lib,{id:randomUUID(),epoch:lib.epoch,type:'lesson',command:'begin',sectionId:section.id},now);const r=lib.lessonSessions.at(-1);
 const reading=studyView(lib,r,{},()=>'<details><summary>Read the source</summary></details>');assert.match(reading,/A simpler synthetic reading/);assert.match(reading,/All sections/);assert.ok(reading.indexOf('course-breadcrumbs')>reading.indexOf('</article>'));
 applyAction(lib,{id:randomUUID(),epoch:lib.epoch,type:'lesson',command:'check',sessionId:r.id,sessionVersion:r.version},now);const feedback=studyView(lib,r,{},()=>'<details><summary>Read the source</summary></details>');assert.match(feedback,/<progress/);assert.match(progressView(lib),/View sections/);
});
test('HTTP course workflow is owner-isolated, previewed, atomic, idempotent and supports cross-client drafts without deployment',async()=>{
 const dataDir=mkdtempSync(join(tmpdir(),'learnloop-course-'));const app=await createApp({dataDir});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+app.server.address().port;
 const call=async(path,cookie,data)=>{const r=await fetch(origin+path,{method:data===undefined?'GET':'POST',headers:{...(cookie?{cookie}:{}),...(data===undefined?{}:{origin,'content-type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)})});return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],body:await r.json()};};
 try{
  assert.equal((await call('/api/courses/preview',null,{definition:fixture()})).status,401);
  const a=await call('/api/session',null,{}),b=await call('/api/session',null,{createName:'Fictional second owner'}),secondBefore=hash(b.body.library),c=fixture();
  const draft=await call('/api/courses/draft',a.cookie,{definition:c,expectedVersion:0,libraryEpoch:a.body.library.epoch});assert.equal(draft.status,200);
  const otherClient=await call('/api/session',null,{});assert.equal(otherClient.body.library.courseDrafts[0].definition.id,c.id);
  assert.equal((await call('/api/state',b.cookie)).body.library.courseDrafts,undefined);
  const before=await call('/api/state',a.cookie),preview=await call('/api/courses/preview',a.cookie,{definition:c});assert.equal(preview.status,200);assert.equal(hash((await call('/api/state',a.cookie)).body.library),hash(before.body.library));
  assert.equal((await call('/api/courses/publish',b.cookie,{...preview.body,definition:c,confirmation:'PUBLISH'})).status,409);
  const published=await call('/api/courses/publish',a.cookie,{...preview.body,definition:c,confirmation:'PUBLISH'});assert.equal(published.status,200);
  assert.equal((await call('/api/courses/publish',a.cookie,{...preview.body,definition:c,confirmation:'PUBLISH'})).body.summary.duplicate,true);
  const first=published.body.library.items.find(i=>i.id===c.sections[0].ideas[0].id);
  assert.equal((await call('/api/action',a.cookie,{id:randomUUID(),epoch:published.body.library.epoch,type:'saveItem',itemId:first.id,version:first.version,contentRevision:1,content:{setId:c.id}})).status,400);
  assert.deepEqual((await call('/api/courses/export?id='+c.id,a.cookie)).body,checkedCourse(c,{subjects:DEFAULT_SUBJECTS}));assert.equal((await call('/api/courses/export?id='+c.id,b.cookie)).status,404);
  assert.equal(hash((await call('/api/state',b.cookie)).body.library),secondBefore);
  const duplicatePreview=await call('/api/courses/preview',a.cookie,{definition:c});assert.equal(duplicatePreview.body.summary.duplicate,true);
  assert.equal((await call('/api/subjects',a.cookie,{id:'made-up',label:'Injected'})).status,404);assert.equal((await call('/api/subjects',a.cookie)).body.subjects.length,4);
  assert.equal((await call('/api/subjects/suggest',a.cookie,{label:'Fictional category'})).status,200);assert.equal((await call('/api/subjects',a.cookie)).body.subjects.length,4);
  const invalid=structuredClone(c);invalid.id=randomUUID();invalid.sections[0].ideas[2].practice={kind:'match',question:'Invalid',pairs:[['A','same'],['B','same']]};const snapshot=hash((await call('/api/state',a.cookie)).body.library);assert.equal((await call('/api/courses/preview',a.cookie,{definition:invalid})).status,400);assert.equal(hash((await call('/api/state',a.cookie)).body.library),snapshot);
  const next=structuredClone(c);next.version=2;next.description='Stale-preview fixture';const stale=await call('/api/courses/preview',a.cookie,{definition:next});const current=(await call('/api/state',a.cookie)).body.library;await call('/api/action',a.cookie,{id:randomUUID(),epoch:current.epoch,type:'favoriteSet',setId:c.id,favorite:true});assert.equal((await call('/api/courses/publish',a.cookie,{...stale.body,definition:next,confirmation:'PUBLISH'})).status,409);
 }finally{await new Promise(r=>app.server.close(r));assert(resolve(dataDir).startsWith(resolve(tmpdir())+sep+'learnloop-course-'));rmSync(dataDir,{recursive:true,force:true});}
});
