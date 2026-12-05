import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {randomUUID} from 'node:crypto';
import {openStore} from '../lib/storage.mjs';import {initializePublicCatalog,starterLibrary} from '../lib/public-catalog.mjs';
import {loadPilotCatalog} from '../lib/pilot-catalog.mjs';import {applyAction,current,validateLibrary} from '../lib/domain.mjs';
import {sections,extraFor,lessonContent} from '../public/sections.js';import {studyView,writtenSteps} from '../public/section-screens.js';
const now='2026-12-05T18:00:00.000Z';
test('public starter retains the exact reviewed B1 answers, sources, guidance and all144 activities without learner activity',async()=>{
 const root=mkdtempSync(join(tmpdir(),'learnloop-public-b1-')),store=await openStore(root);
 try{initializePublicCatalog(store,now);const lib=starterLibrary(store,'fictional-public-one',now),before=JSON.stringify(lib);validateLibrary(lib);
 assert.equal(lib.sets.length,2);assert.equal(lib.items.length,72);assert.deepEqual(lib.events,[]);assert.equal(lib.lessonSessions?.length||0,0);assert(lib.items.every(i=>i.stage==='review'&&i.card===null));
 const catalog=loadPilotCatalog().find(c=>c.key==='spanish-b1'),course=sections(lib).find(c=>c.title===catalog.pack.title);assert.equal(course.sections.length,12);assert.match(course.description,/B1 conversational practice in Colombian Spanish/);assert(!course.description.includes('awaiting personal review'));
 assert.deepEqual(course.sections.flatMap(s=>s.items).map(i=>current(i).prompt),catalog.pack.items.map(i=>i.prompt));
 for(const raw of catalog.pack.items){const item=lib.items.find(i=>current(i).prompt===raw.prompt),c=current(item),source=lib.sources.find(s=>s.id===c.source_refs[0].source_id),original=catalog.pack.sources.find(s=>s.id===raw.source_refs[0].source_id);assert.equal(c.answer,raw.answer);assert.equal(c.explanation,raw.explanation);assert.deepEqual(c.required_points,raw.required_points);assert.equal(source.url,original.url);assert.equal(source.excerpt,original.excerpt);assert.equal(c.source_refs[0].locator,raw.source_refs[0].locator);assert.equal(lessonContent(c).choice.options.length,3);}
 const kinds={read:0,choice:0,recall:0,cloze:0,sequence:0,match:0};let screens=0;
 for(const section of course.sections){const copy=structuredClone(lib);applyAction(copy,{id:randomUUID(),epoch:copy.epoch,type:'lesson',command:'begin',sectionId:section.id,device:'fictional'},now);const round=copy.lessonSessions.at(-1);assert.equal(round.plan.length,12);assert.equal(writtenSteps(copy,round).size,1);
  for(let cursor=0;cursor<round.plan.length;cursor++){round.cursor=cursor;const step=round.plan[cursor],item=copy.items.find(i=>i.id===step.itemId),kind=step.kind==='exercise'?extraFor(item).kind:step.kind;kinds[kind]++;screens++;const html=studyView(copy,round,{},()=>'<details><summary>Read the source</summary></details>');assert(!html.includes('This section has a correction.'));assert.match(html,/Section activity progress/);
   if(kind==='read'){assert.match(html,/passage-example/);assert.match(html,/passage-explanation/);}
   if(kind==='choice'){assert.match(html,/passage-context/);assert.match(html,/passage-question/);assert.equal((html.match(/data-direct-choice=/g)||[]).length,3);}
   if(kind==='recall')assert.match(html,/English translation for question/);
   if(['cloze','sequence','match'].includes(kind))assert.match(html,/English translation for question/);
  }
 }
 assert.equal(screens,144);assert.deepEqual(kinds,{read:36,choice:36,recall:36,cloze:12,sequence:12,match:12});assert.equal(JSON.stringify(lib),before);
 const other=starterLibrary(store,'fictional-public-two',now);assert.notEqual(other.ownerId,lib.ownerId);assert.equal(other.items.length,72);assert.deepEqual(other.events,[]);assert.equal(other.lessonSessions?.length||0,0);assert.notEqual(other.sets[1].id,lib.sets[1].id);assert(!other.sets.some(s=>/cyber|data.center/i.test(s.title)));
 }finally{store.close();rmSync(root,{recursive:true,force:true});}
});
