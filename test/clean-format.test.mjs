import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {seedLibrary,importContent,applyAction,validateLibrary,validateBackup,makeBackup,current} from '../lib/domain.mjs';
import {sections,lessonPlan,lessonContent,extraFor,sessionCurrent} from '../public/sections.js';
import {studyView,sectionsView,writtenSteps,esc} from '../public/section-screens.js';
const time='2026-12-02T22:00:00.000Z';
const base=new URL('../docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/approved-local-format/',import.meta.url);
function fixture(){const l=seedLibrary(time);for(const name of ['cybersecurity.json','data-center-air.json','spanish-b2.json'])importContent(l,JSON.parse(readFileSync(new URL(name,base),'utf8')),time);return l;}
function start(l,s){return {id:randomUUID(),sectionId:s.id,title:s.title,version:1,planVersion:1,plan:lessonPlan(s),cursor:0,results:[],createdAt:time,mode:'learn'};}
const action=(l,data)=>applyAction(l,{id:randomUUID(),epoch:l.epoch,type:'lesson',...data},time);

test('approved fixtures retain the first 24 items and provide 15 guided sections with 15/123 default written questions',()=>{
 const l=fixture(),seed=seedLibrary(time);assert.equal(l.items.length,52);assert.equal(l.sets.length,3);assert.deepEqual(l.items.slice(0,24).map(i=>({...i,setId:null})),seed.items.map(i=>({...i,setId:null})));
 const all=sections(l).flatMap(c=>c.sections);assert.equal(all.length,15);let questions=0,written=0;
 for(const s of all){const r=start(l,s),typed=writtenSteps(l,r);questions+=r.plan.filter(x=>x.kind!=='read').length;written+=typed.size;
  assert.equal(r.plan[0].kind,'read');assert.equal(r.plan[1].kind,'choice');assert(!r.plan.some(x=>x.kind==='explain'));
  assert(s.items.some(i=>['sequence','match'].includes(extraFor(i)?.kind)));
  const firstLate=r.plan.findIndex(x=>x.kind==='recall'||x.kind==='exercise'&&extraFor(l.items.find(i=>i.id===x.itemId))?.kind==='cloze');
  assert(r.plan.slice(firstLate).every(x=>x.kind!=='read'&&x.kind!=='choice'));
  for(const id of typed)assert(r.plan.findIndex(x=>x.id===id)>=firstLate);
 }
 assert.equal(questions,123);assert.equal(written,15);assert(written/questions>=.1&&written/questions<=.2);validateLibrary(l);
 for(const s of all)for(const i of s.items){const plan=lessonPlan(s,[i.id]);assert.equal(plan[0].kind,'read');assert.equal(plan[1].kind,'choice');assert(!plan.some(x=>x.kind==='explain'));}
});
test('authored guidance is exact-text and revision bound, respects existing choices, and never mutates item revisions',()=>{
 const l=fixture(),i=l.items[24],c=current(i),before=structuredClone(c),guided=lessonContent(c);
 assert(guided.choice);assert.equal(guided.choice.options.filter(o=>o.correct).length,1);assert.deepEqual(c,before);
 assert.equal(lessonContent({...c,revision:2}).choice,null);assert.equal(lessonContent({...c,answer:c.answer+' revised'}).choice,null);
 const own={...c,choice:{question:'My authored check',options:[]}};assert.equal(lessonContent(own).choice,own.choice);
 assert(!JSON.stringify(c).includes('guided-'));assert.equal(current(l.items[0]).choice,lessonContent(current(l.items[0])).choice);
});
test('Spanish situation/question and example/explanation have separate passage helpers without translating choices',()=>{
 const l=fixture(),s=sections(l).flatMap(c=>c.sections).find(s=>s.title==='Buscar alojamiento'),r=start(l,s);
 const reading=studyView(l,r,{},()=>''),before=structuredClone(l);assert.match(reading,/aria-controls="passage-example"/);assert.match(reading,/aria-controls="passage-explanation"/);
 let found=false;for(const step of r.plan.filter(x=>x.kind==='choice')){r.cursor=r.plan.indexOf(step);const html=studyView(l,r,{},()=>''),c=lessonContent(current(l.items.find(i=>i.id===step.itemId)));if(html.includes('aria-controls="passage-context"')&&html.includes('aria-controls="passage-question"')){found=true;assert.match(html,/English translation for context/);assert.match(html,/English translation for question/);for(const o of c.choice.options)assert(html.includes('>'+esc(o.text)+'</button>'));}}
 assert(found);assert.deepEqual(l,before);
});
test('legacy written-round plans and drafts remain usable, while fresh rounds are guided and backup-safe',()=>{
 const l=fixture(),s=sections(l).flatMap(c=>c.sections).find(s=>s.title==='Protect accounts'),r=start(l,s),i=s.items[0],revision=current(i).revision;
 r.plan=['read','explain','recall'].map(kind=>({id:`${i.id}:${revision}:${kind}`,itemId:i.id,revision,kind}));l.lessonSessions=[r];
 action(l,{command:'check',sessionId:r.id,sessionVersion:r.version});action(l,{command:'continue',sessionId:r.id,sessionVersion:r.version});assert(sessionCurrent(l,r));
 const html=studyView(l,r,{response:'SYNTHETIC preserved draft'},()=>''),saved=validateBackup(makeBackup(l));assert.match(html,/SYNTHETIC preserved draft/);assert.match(html,/Saved earlier round/);assert.match(html,/data-restart="true"/);assert.deepEqual(saved.lessonSessions,l.lessonSessions);
 const begun=action(l,{command:'begin',sectionId:s.id,mode:'learn',restart:true});const fresh=l.lessonSessions.find(r=>r.id===begun.sessionId);assert.equal(fresh.plan[1].kind,'choice');assert.equal(l.lessonSessions.length,2);assert.equal(l.lessonSessions[0].plan[1].kind,'explain');
});
test('accepted guided checks survive backup/correction and do not alter recall scheduling',()=>{
 const l=fixture(),s=sections(l).flatMap(c=>c.sections).find(s=>s.title==='Buscar alojamiento');const begun=action(l,{command:'begin',sectionId:s.id}),r=l.lessonSessions.find(r=>r.id===begun.sessionId),before=structuredClone(l.items);
 action(l,{command:'check',sessionId:r.id,sessionVersion:r.version});action(l,{command:'continue',sessionId:r.id,sessionVersion:r.version});const step=r.plan[r.cursor],i=l.items.find(i=>i.id===step.itemId),c=current(i),option=lessonContent(c).choice.options.find(o=>o.correct);
 action(l,{command:'check',sessionId:r.id,sessionVersion:r.version,optionId:option.id});assert.deepEqual(l.items,before);assert.equal(l.events.filter(e=>e.kind==='recall').length,0);
 i.revisions.push({...c,revision:2,answer:c.answer+' (corrected)',changeReason:'Synthetic correction'});assert(!sessionCurrent(l,r));validateLibrary(l);assert.deepEqual(validateBackup(makeBackup(l)).lessonSessions,l.lessonSessions);
});
test('Library tools retain the three real destinations and a one-question note defaults to spoken recall',()=>{
 const l=fixture(),html=sectionsView(l,()=>''),tools=html.slice(html.indexOf('data-fold="library-tools"'));
 for(const nav of ['library','add','data'])assert(tools.includes('data-nav="'+nav+'"'));
 const s=sections(l)[0].sections[0],r={...start(l,s),plan:[{id:'one',itemId:s.items[0].id,revision:1,kind:'recall'}]};assert.equal(writtenSteps(l,r).size,0);
});

test('gap self-check asks about the supplied gap, and remains practice without recall or schedule credit',()=>{
 const l=fixture(),s=sections(l).flatMap(c=>c.sections).find(s=>s.title==='Buscar alojamiento');
 const begun=action(l,{command:'begin',sectionId:s.id}),r=l.lessonSessions.find(r=>r.id===begun.sessionId);
 while(!(r.plan[r.cursor].kind==='exercise'&&extraFor(l.items.find(i=>i.id===r.plan[r.cursor].itemId))?.kind==='cloze')){
  action(l,{command:'check',sessionId:r.id,sessionVersion:r.version,skip:true});action(l,{command:'continue',sessionId:r.id,sessionVersion:r.version});
 }
 const html=studyView(l,r,{revealed:true,response:'SYNTHETIC gap',method:'typed',points:[]},()=>''),before=structuredClone(l.items);
 assert.match(html,/I supplied the missing word or phrase before checking/);assert.equal((html.match(/data-lesson-point=/g)||[]).length,1);
 assert(!html.includes('Indica qué buscas.'));
 action(l,{command:'check',sessionId:r.id,sessionVersion:r.version,rating:'Good',method:'typed',missed:[]});
 assert.match(studyView(l,r,{},()=>''),/<strong>dé<\/strong>/);assert.equal(r.results.at(-1).outcome,'matched');assert.deepEqual(l.items,before);assert.equal(l.events.filter(e=>e.kind==='recall').length,0);validateBackup(makeBackup(l));
});

test('CF-01 reconstructs the authored gap sentence in comparison and correct/missed feedback, retaining the parent example only in source context',()=>{
 for(const rating of ['Good','Again']){
  const l=fixture(),s=sections(l).flatMap(c=>c.sections).find(s=>s.title==='Buscar alojamiento');
  const begun=action(l,{command:'begin',sectionId:s.id}),r=l.lessonSessions.find(r=>r.id===begun.sessionId);
  while(!(r.plan[r.cursor].kind==='exercise'&&extraFor(l.items.find(i=>i.id===r.plan[r.cursor].itemId))?.kind==='cloze')){
   action(l,{command:'check',sessionId:r.id,sessionVersion:r.version,skip:true});action(l,{command:'continue',sessionId:r.id,sessionVersion:r.version});
  }
  const c=current(l.items.find(i=>i.id===r.plan[r.cursor].itemId)),source=()=>'<details><summary>Read the source</summary><a href="https://example.org/source">Source</a></details>';
  const compare=studyView(l,r,{revealed:true,response:'SYNTHETIC gap',method:'typed',points:[]},source);
  const before=structuredClone(l.items);
  action(l,{command:'check',sessionId:r.id,sessionVersion:r.version,rating,method:'typed',missed:rating==='Good'?[]:[0]});
  const feedback=studyView(l,r,{},source);
  for(const html of [compare,feedback]){
   assert.match(html,/<div class="answer-box">Quiero una habitación que <strong>dé<\/strong> al patio\.<\/div>/);
   assert(!html.slice(html.indexOf('<div class="answer-box">'),html.indexOf('</div>',html.indexOf('<div class="answer-box">'))).includes(esc(c.answer)));
   assert(html.slice(html.indexOf('<summary>Read the source</summary>')).includes('<p>Lesson example · '+esc(c.answer)+'</p>'));
  }
  assert.match(feedback,/Continue/);assert.deepEqual(l.items,before);assert.equal(l.events.filter(e=>e.kind==='recall').length,0);validateBackup(makeBackup(l));
 }
});
