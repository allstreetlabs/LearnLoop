import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {seedLibrary,hash,makeBackup,validateBackup,applyAction} from '../lib/domain.mjs';
import {publishCourse,saveCourseDraft,checkedCourse} from '../lib/courses.mjs';
import {DEFAULT_SUBJECTS,SPECIFIC_SUBJECTS,validateCourse,newCourse,newIdea} from '../public/course-schema.js';
import {sections,lessonPlan,sessionCurrent,sectionEvidence,lessonContent,extraFor} from '../public/sections.js';
import {pilotCards} from '../public/pilot-guidance.js';
import {sectionsView,studyView,progressView} from '../public/section-screens.js';
import {createApp} from '../server.mjs';
import {courseTarget} from '../public/library-navigation.js';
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
test('authored translation/plain helpers, option-specific feedback and session-position names survive checked choice rendering',()=>{
 const c=fixture(),first=c.sections[0].ideas[0];first.answer='El círculo indica la entrada.';first.presentation={answerAlternative:'The circle marks the entrance.',helperKind:'translation',sourceLanguage:'es',helperLanguage:'en'};first.choice.options[0].feedback='Correct option explanation UNIQUE';first.choice.options[1].feedback='Wrong option explanation UNIQUE <script>';
 const incomplete=structuredClone(c);delete incomplete.sections[0].ideas[0].presentation.helperLanguage;assert.doesNotThrow(()=>validateCourse(incomplete,{draft:true}));assert.throws(()=>validateCourse(incomplete),/both original and translation/);const invalid=structuredClone(c);invalid.sections[0].ideas[0].presentation.sourceLanguage='es" onclick="bad';assert.throws(()=>validateCourse(invalid),/language code/);
 const lib=publishCourse(seedLibrary(now),c,now,DEFAULT_SUBJECTS).library,section=sections(lib).find(s=>s.id===c.id).sections[0];
 assert.deepEqual(validateBackup(makeBackup(lib)).sets.find(s=>s.id===c.id).courseDefinition.sections[0].ideas[0].presentation,first.presentation);
 const act=data=>applyAction(lib,{id:randomUUID(),epoch:lib.epoch,type:'lesson',...data},now);
 act({command:'begin',sectionId:section.id});let r=lib.lessonSessions.at(-1);let html=studyView(lib,r,{},()=>'<details><summary>Read the source</summary></details>');assert.match(html,/lang="es">El círculo/);assert.match(html,/lang="en" hidden>The circle/);assert.match(html,/English translation for example/);assert.match(html,/>EN<\/button>/);
 act({command:'check',sessionId:r.id,sessionVersion:r.version});act({command:'continue',sessionId:r.id,sessionVersion:r.version});html=studyView(lib,r,{},()=>'<p>Source</p>');assert.match(html,/aria-label="Section activity progress"/);assert.match(html,/aria-valuetext="Activity 2 of/);
 act({command:'check',sessionId:r.id,sessionVersion:r.version,optionId:'no'});html=studyView(lib,r,{},()=>'<p>Source</p>');assert.match(html,/Wrong option explanation UNIQUE &lt;script&gt;/);assert(!html.includes('<script>'));assert.match(html,/aria-valuetext="Activity 2 of/);assert.equal(sectionEvidence(lib,section).recalled,0);assert.equal(lib.events.length,0);
 act({command:'begin',sectionId:section.id,restart:true});r=lib.lessonSessions.at(-1);act({command:'check',sessionId:r.id,sessionVersion:r.version});act({command:'continue',sessionId:r.id,sessionVersion:r.version});act({command:'check',sessionId:r.id,sessionVersion:r.version,optionId:'yes'});assert.match(studyView(lib,r,{},()=>'<p>Source</p>'),/Correct option explanation UNIQUE/);
 const english=fixture();english.sections[0].ideas[0].presentation={answerAlternative:'A simpler technical explanation.',helperKind:'plain',sourceLanguage:'en',helperLanguage:'en'};const enLib=publishCourse(seedLibrary(now),english,now,DEFAULT_SUBJECTS).library,enSection=sections(enLib).find(s=>s.id===english.id).sections[0];applyAction(enLib,{id:randomUUID(),epoch:enLib.epoch,type:'lesson',command:'begin',sectionId:enSection.id},now);html=studyView(enLib,enLib.lessonSessions.at(-1),{},()=>'<p>Source</p>');assert.match(html,/Plain English for example/);assert.match(html,/>Simpler<\/button>/);
});
test('global search/favorites use library headings and clearing the query restores the originating subject',()=>{
 const lib=seedLibrary(now);assert.match(sectionsView(lib,()=>'',{subjectId:'language',query:'data center'}),/<h1>Search results<\/h1>/);assert.doesNotMatch(sectionsView(lib,()=>'',{subjectId:'language',query:'data center'}),/<h1>Language<\/h1>/);assert.match(sectionsView(lib,()=>'',{subjectId:'language'}),/<h1>Language<\/h1>/);assert.match(sectionsView(lib,()=>'',{subjectId:'language',favoritesOnly:true}),/<h1>Favorite courses<\/h1>/);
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
  const expectedSubjects=[...DEFAULT_SUBJECTS,...SPECIFIC_SUBJECTS].map(s=>s.id);
  assert.equal((await call('/api/subjects',a.cookie,{id:'made-up',label:'Injected'})).status,404);assert.deepEqual((await call('/api/subjects',a.cookie)).body.subjects.map(s=>s.id),expectedSubjects);
  assert.equal((await call('/api/subjects/suggest',a.cookie,{label:'Fictional category'})).status,200);assert.deepEqual((await call('/api/subjects',a.cookie)).body.subjects.map(s=>s.id),expectedSubjects);
  const invalid=structuredClone(c);invalid.id=randomUUID();invalid.sections[0].ideas[2].practice={kind:'match',question:'Invalid',pairs:[['A','same'],['B','same']]};const snapshot=hash((await call('/api/state',a.cookie)).body.library);assert.equal((await call('/api/courses/preview',a.cookie,{definition:invalid})).status,400);assert.equal(hash((await call('/api/state',a.cookie)).body.library),snapshot);
  const next=structuredClone(c);next.version=2;next.description='Stale-preview fixture';const stale=await call('/api/courses/preview',a.cookie,{definition:next});const current=(await call('/api/state',a.cookie)).body.library;await call('/api/action',a.cookie,{id:randomUUID(),epoch:current.epoch,type:'favoriteSet',setId:c.id,favorite:true});assert.equal((await call('/api/courses/publish',a.cookie,{...stale.body,definition:next,confirmation:'PUBLISH'})).status,409);
 }finally{await new Promise(r=>app.server.close(r));assert(resolve(dataDir).startsWith(resolve(tmpdir())+sep+'learnloop-course-'));rmSync(dataDir,{recursive:true,force:true});}
});
test('completed two-section evidence and a genuine due-queue Good survive renames, ordering and unchanged-idea moves',async()=>{
 const dataDir=mkdtempSync(join(tmpdir(),'learnloop-course-'));let clock=Date.parse(now);
 const app=await createApp({dataDir,now:()=>new Date(clock).toISOString()});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+app.server.address().port;let cookie;
 const call=async(path,data)=>{const r=await fetch(origin+path,{method:data===undefined?'GET':'POST',headers:{...(cookie?{cookie}:{}),...(data===undefined?{}:{origin,'content-type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)})});const body=await r.json();assert.equal(r.status,200,JSON.stringify(body));if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return body;};
 try{
  let state=await call('/api/session',{}),c=fixture();const ideas=c.sections[0].ideas;for(const [n,idea]of ideas.entries()){idea.practice=null;if(n!==0)idea.choice=null;}
  const firstId=c.sections[0].id,secondId=randomUUID();c.sections[0].ideas=ideas.slice(0,2);c.sections.push({id:secondId,title:'Other synthetic section',ideas:ideas.slice(2)});
  const publish=async definition=>{const preview=await call('/api/courses/preview',{definition});const saved=await call('/api/courses/publish',{definition,...preview,confirmation:'PUBLISH'});return {preview,saved};};
  ({saved:state}=await publish(c));assert.equal(courseTarget(state.library,c.id).kind,'begin');
  const action=async data=>{clock+=20*60000;state=await call('/api/action',{id:randomUUID(),epoch:state.library.epoch,...data});return state;};
  for(const group of sections(state.library).find(s=>s.id===c.id).sections){
   await action({type:'lesson',command:'begin',sectionId:group.id});const id=state.library.lessonSessions.at(-1).id;assert.equal(courseTarget(state.library,c.id).kind,'resume');
   while(true){let round=state.library.lessonSessions.find(s=>s.id===id);if(round.completedAt)break;const step=round.plan[round.cursor],item=state.library.items.find(i=>i.id===step.itemId);
    const input=step.kind==='choice'?{optionId:item.revisions.at(-1).choice.options.find(o=>o.correct).id}:step.kind==='recall'?{rating:'Good',method:'typed',missed:[]}:{};
    await action({type:'lesson',command:'check',sessionId:id,sessionVersion:round.version,...input});round=state.library.lessonSessions.find(s=>s.id===id);await action({type:'lesson',command:'continue',sessionId:id,sessionVersion:round.version});
   }
  }
  assert.equal(courseTarget(state.library,c.id).kind,'results');const itemId=ideas[0].id;let item=state.library.items.find(i=>i.id===itemId);assert(item.card);
  clock=Math.max(clock,Date.parse(item.card.due))+60000;state=await call('/api/state');assert(state.available.includes(itemId));item=state.library.items.find(i=>i.id===itemId);
  await action({type:'recall',itemId,version:item.version,contentRevision:item.revisions.at(-1).revision,rating:'Good',method:'typed',missed:[]});
  assert.equal(state.library.events.at(-1).kind,'recall');assert.notEqual(state.library.events.at(-1).learningContext,'section_same_session');assert.equal(state.library.events.at(-1).rating,'Good');
  const before=structuredClone(state.library),beforeSections=sections(before).find(s=>s.id===c.id).sections,counts=beforeSections.map(s=>sectionEvidence(before,s));assert.deepEqual(counts.map(e=>[e.covered,e.total]),[[5,5],[2,2]]);
  const renamed=structuredClone(c);renamed.version=2;renamed.sections[0].title='Renamed display label';let result=await publish(renamed);assert.equal(result.preview.summary.changed,0);assert.equal(result.preview.summary.unchanged,3);state=result.saved;
  assert.deepEqual(state.library.items,before.items);assert.deepEqual(state.library.sources,before.sources);assert.deepEqual(state.library.events,before.events);assert.deepEqual(state.library.lessonSessions,before.lessonSessions);
  const afterSections=sections(state.library).find(s=>s.id===c.id).sections;assert.equal(afterSections[0].title,'Renamed display label');assert.deepEqual(afterSections.map(s=>sectionEvidence(state.library,s)),counts);assert(state.library.lessonSessions.every(s=>sessionCurrent(state.library,s)));assert.equal(courseTarget(state.library,c.id).kind,'results');
  const reordered=structuredClone(renamed);reordered.version=3;reordered.title='Renamed course label';reordered.description='Metadata only';reordered.subjectId='technology';reordered.sections.reverse();reordered.sections.find(s=>s.id===firstId).ideas.reverse();result=await publish(reordered);assert.equal(result.preview.summary.changed,0);state=result.saved;
  assert.deepEqual(state.library.items.map(({subject,...i})=>i),before.items.map(({subject,...i})=>i));assert.deepEqual(state.library.events,before.events);
  const moved=structuredClone(reordered);moved.version=4;const from=moved.sections.find(s=>s.id===firstId),to=moved.sections.find(s=>s.id===secondId);const movedIdea=from.ideas.pop();to.ideas.push(movedIdea);result=await publish(moved);assert.equal(result.preview.summary.changed,0);state=result.saved;
  assert.deepEqual(state.library.items.map(({subject,...i})=>i),before.items.map(({subject,...i})=>i));const evidence=sections(state.library).find(s=>s.id===c.id).sections.map(s=>sectionEvidence(state.library,s));assert.equal(evidence.reduce((n,e)=>n+e.covered,0),7);assert.equal(evidence.reduce((n,e)=>n+e.total,0),7);assert.equal(evidence.reduce((n,e)=>n+e.recalled,0),3);assert(sections(state.library).find(s=>s.id===c.id).sections.find(s=>s.id===JSON.stringify([c.id,secondId])).items.some(i=>i.id===movedIdea.id));
  const corrected=structuredClone(moved);corrected.version=5;corrected.sections.flatMap(s=>s.ideas).find(i=>i.id===itemId).answer='Substantively corrected answer';result=await publish(corrected);assert.equal(result.preview.summary.changed,1);state=result.saved;item=state.library.items.find(i=>i.id===itemId);assert.equal(item.stage,'review');assert.equal(item.card,null);assert.equal(item.revisions.length,2);assert.deepEqual(state.library.events,before.events);assert.deepEqual(state.library.items.filter(i=>i.id!==itemId).map(({subject,...i})=>i),before.items.filter(i=>i.id!==itemId).map(({subject,...i})=>i));validateBackup(makeBackup(state.library));
 }finally{await new Promise(r=>app.server.close(r));assert(resolve(dataDir).startsWith(resolve(tmpdir())+sep+'learnloop-course-'));rmSync(dataDir,{recursive:true,force:true});}
});

test('SC-09 added ideas have a continuation plan without repeating completed material or changing prior due/history evidence',async()=>{
 const dataDir=mkdtempSync(join(tmpdir(),'learnloop-expanded-'));let clock=Date.parse(now),cookie;
 const app=await createApp({dataDir,now:()=>new Date(clock).toISOString()});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+app.server.address().port;
 const call=async(path,data)=>{const r=await fetch(origin+path,{method:data===undefined?'GET':'POST',headers:{...(cookie?{cookie}:{}),...(data===undefined?{}:{origin,'content-type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)})});const body=await r.json();assert.equal(r.status,200,JSON.stringify(body));if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return body;};
 try{
  let state=await call('/api/session',{}),c=fixture();const ideas=c.sections[0].ideas;for(const [n,i]of ideas.entries()){i.practice=null;if(n)i.choice=null;}
  c.sections[0].ideas=ideas.slice(0,2);c.sections.push({id:randomUUID(),title:'Second section',ideas:ideas.slice(2)});
  const publish=async definition=>{const preview=await call('/api/courses/preview',{definition});state=await call('/api/courses/publish',{definition,...preview,confirmation:'PUBLISH'});return preview;};
  const action=async data=>{clock+=20*60000;state=await call('/api/action',{id:randomUUID(),epoch:state.library.epoch,...data});};
  async function finish(id){while(true){let r=state.library.lessonSessions.find(s=>s.id===id);if(r.completedAt)return;const step=r.plan[r.cursor],i=state.library.items.find(i=>i.id===step.itemId);await action({type:'lesson',command:'check',sessionId:id,sessionVersion:r.version,...(step.kind==='choice'?{optionId:i.revisions.at(-1).choice.options.find(o=>o.correct).id}:step.kind==='recall'?{rating:'Good',method:'aloud',missed:[]}: {})});r=state.library.lessonSessions.find(s=>s.id===id);await action({type:'lesson',command:'continue',sessionId:id,sessionVersion:r.version});}}
  await publish(c);for(const s of sections(state.library).find(s=>s.id===c.id).sections){await action({type:'lesson',command:'begin',sectionId:s.id});await finish(state.library.lessonSessions.at(-1).id);}
  const dueId=ideas[0].id;clock=Math.max(clock,Date.parse(state.library.items.find(i=>i.id===dueId).card.due))+60000;state=await call('/api/state');assert(state.available.includes(dueId));let item=state.library.items.find(i=>i.id===dueId);await action({type:'recall',itemId:dueId,version:item.version,contentRevision:item.revisions.at(-1).revision,rating:'Good',method:'aloud',missed:[]});
  const before=structuredClone(state.library),addition=newIdea();Object.assign(addition,{readingTitle:'New material',answer:'Fictional added answer',prompt:'Recall added material',required_points:['Added idea'],recallMode:'aloud',source:{title:'Synthetic source',url:'https://example.test/new',locator:'New',excerpt:'Fictional only'}});const next=structuredClone(c);next.version=2;next.sections[0].ideas.push(addition);const preview=await publish(next);assert.deepEqual(preview.summary,{added:1,changed:0,unchanged:3,duplicate:false});
  assert.deepEqual(state.library.items.filter(i=>i.id!==addition.id),before.items);assert.deepEqual(state.library.events,before.events);assert.deepEqual(state.library.lessonSessions,before.lessonSessions);assert.deepEqual(state.library.sources.slice(0,before.sources.length),before.sources);
  let s=sections(state.library).find(s=>s.id===c.id).sections;assert.deepEqual(s.map(s=>{const e=sectionEvidence(state.library,s);return[e.covered,e.total];}),[[5,7],[2,2]]);assert.equal(courseTarget(state.library,c.id).label,'Continue course');assert.match(sectionsView(state.library,()=>'',{courseId:c.id}),/class="row-action">Continue/);assert.match(progressView(state.library),/Continue course/);
  await action({type:'lesson',command:'begin',sectionId:s[0].id});let round=state.library.lessonSessions.at(-1);assert.deepEqual(round.plan.map(p=>[p.itemId,p.kind]),[[addition.id,'read'],[addition.id,'recall']]);assert.equal(courseTarget(state.library,c.id).label,'Resume');await finish(round.id);assert.deepEqual(state.library.items.filter(i=>i.id!==addition.id),before.items);assert.deepEqual(state.library.lessonSessions.slice(0,before.lessonSessions.length),before.lessonSessions);
  s=sections(state.library).find(s=>s.id===c.id).sections;assert.deepEqual(s.map(s=>{const e=sectionEvidence(state.library,s);return[e.covered,e.total];}),[[7,7],[2,2]]);assert.equal(courseTarget(state.library,c.id).label,'View results');assert.match(progressView(state.library),/View results/);const count=state.library.lessonSessions.length;sectionsView(state.library,()=>'',{courseId:c.id});assert.equal(state.library.lessonSessions.length,count);
  await action({type:'lesson',command:'begin',sectionId:s[0].id,restart:true});round=state.library.lessonSessions.at(-1);assert.equal(round.plan.length,7);assert(round.plan.some(p=>p.itemId===ideas[0].id));
 }finally{await new Promise(r=>app.server.close(r));rmSync(dataDir,{recursive:true,force:true});}
});
