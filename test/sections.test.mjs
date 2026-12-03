import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {seedLibrary,applyAction,makeBackup,validateBackup,validateLibrary,current} from '../lib/domain.mjs';
import {sections,lessonPlan,extraFor,sectionEvidence} from '../public/sections.js';
import {studyView,sectionsView} from '../public/section-screens.js';
import {createApp} from '../server.mjs';
const time='2026-12-02T15:00:00.000Z';
const perform=(l,extra,when=time)=>applyAction(l,{id:randomUUID(),epoch:l.epoch,type:'lesson',device:'synthetic',...extra},when);
function begin(l,section=sections(l)[0].sections[0],extra={}){perform(l,{command:'begin',sectionId:section.id,...extra});return l.lessonSessions.at(-1);}
function check(l,s,input={},when=time){return perform(l,{command:'check',sessionId:s.id,sessionVersion:s.version,...input},when);}
function next(l,s){return perform(l,{command:'continue',sessionId:s.id,sessionVersion:s.version});}
function correct(l,s){const step=s.plan[s.cursor],i=l.items.find(i=>i.id===step.itemId),ex=extraFor(i);return check(l,s,step.kind==='choice'?{optionId:'correct'}:step.kind==='exercise'&&['sequence','match'].includes(ex.kind)?{selection:Array.from({length:ex.steps?.length||ex.pairs.length},(_,n)=>n)}:['recall','explain','exercise'].includes(step.kind)?{rating:'Good',method:'typed',missed:[]}:{});}
function untilRecall(l,s){while(s.plan[s.cursor].kind!=='recall'){correct(l,s);next(l,s);}}

test('24 existing items form six direct-access sections, with source-bound ordering and matching',()=>{
 const l=seedLibrary(time),module=sections(l)[0];assert.equal(module.sections.length,6);assert(module.sections.every(s=>s.items.length===4));
 const s=begin(l,module.sections[5]);assert.equal(s.plan[0].itemId,'DCF-21');assert.equal(l.items.length,24);assert.equal(l.events.length,0);
 assert.equal(extraFor(l.items[0]).kind,'sequence');assert.equal(extraFor(l.items[8]).kind,'match');
 assert(lessonPlan(module.sections[0]).findIndex(s=>s.kind==='recall')>6);
});
test('explicit checks retain submitted order until Continue; malformed and repeated checks do not advance',()=>{
 const l=seedLibrary(time),s=begin(l);correct(l,s);next(l,s);correct(l,s);next(l,s);
 assert.equal(s.plan[s.cursor].kind,'exercise');const version=s.version;
 assert.throws(()=>check(l,s,{selection:[0,0,1,2]}),/Complete/);assert.equal(s.version,version);
 check(l,s,{selection:[3,2,1,0]});assert.equal(s.cursor,2);assert.equal(s.results[2].outcome,'review');assert.deepEqual(s.results[2].selection,[3,2,1,0]);
 assert.throws(()=>check(l,s,{selection:[0,1,2,3]}),/already checked/);
 const html=studyView(l,s,{},()=>'<p>Source fixture</p>');assert.match(html,/Your order/);assert.match(html,/Correct order/);assert.match(html,/aria-label="Incorrect"/);assert.match(html,/Continue/);
 assert(l.items.every(i=>i.card===null));assert.equal(l.events.length,0);next(l,s);assert.equal(s.cursor,3);
});
test('coverage differs from recall, skipped activities remain weak, and revision corrections start fresh',()=>{
 const l=seedLibrary(time),section=sections(l)[0].sections[0],s=begin(l);check(l,s,{skip:true});next(l,s);
 assert.equal(sectionEvidence(l,section).covered,0);assert.deepEqual(sectionEvidence(l,section).weak,['DCF-01']);
 untilRecall(l,s);assert.equal(sectionEvidence(l,section).recalled,0);correct(l,s);next(l,s);
 assert(sectionEvidence(l,section).weak.includes('DCF-01'));assert.equal(sectionEvidence(l,section).recalled,1);
 const i=l.items[0],old=current(i);i.revisions.push({...old,revision:2,changeReason:'Synthetic correction'});
 assert.throws(()=>check(l,s,{skip:true}),/corrected or moved/);
 begin(l,sections(l)[0].sections[0]);assert.equal(l.lessonSessions.length,2);assert.equal(l.lessonSessions[0].results.length,10);
 assert.equal(sectionEvidence(l,sections(l)[0].sections[0]).recalled,0);
});
test('only spaced uncued checkpoints affect FSRS, obey the existing daily limit, and never claim delayed recall',()=>{
 const l=seedLibrary(time),s=begin(l);untilRecall(l,s);assert(l.items.every(i=>i.card===null));
 while(s.cursor<s.plan.length){correct(l,s);next(l,s);}
 const recalls=l.events.filter(e=>e.kind==='recall');assert.equal(recalls.length,3);assert(recalls.every(e=>e.learningContext==='section_same_session'));
 assert.equal(l.events.filter(e=>e.kind==='review').length,3);assert.equal(l.items[3].card,null);
 assert.equal(s.results.at(-1).scheduled,false);assert.match(s.results.at(-1).scheduleReason,/limit/);validateLibrary(l);
 const before=l.items[0].card;const weak=begin(l,sections(l)[0].sections[0],{restart:true});untilRecall(l,weak);correct(l,weak);assert.deepEqual(l.items[0].card,before);
});
test('a one-item round and skipped recall cannot immediately set or alter a schedule',()=>{
 const l=seedLibrary(time);l.items=l.items.slice(0,1);const s=begin(l);untilRecall(l,s);correct(l,s);
 assert.equal(s.results.at(-1).scheduled,false);assert.match(s.results.at(-1).scheduleReason,/intervening/);assert.equal(l.items[0].card,null);
 next(l,s);const weak=begin(l,sections(l)[0].sections[0],{restart:true});untilRecall(l,weak);check(l,weak,{skip:true});assert.equal(l.items[0].card,null);
});
test('rounds are optimistic-versioned, backup-safe and do not persist attempted prose',()=>{
 const l=seedLibrary(time),s=begin(l),version=s.version;correct(l,s);
 assert.throws(()=>perform(l,{command:'continue',sessionId:s.id,sessionVersion:version}),/another tab/);
 const restored=validateBackup(makeBackup(l));assert.deepEqual(restored.lessonSessions,l.lessonSessions);
 restored.lessonSessions[0].results[0].typedAnswer='private';assert.throws(()=>validateLibrary(restored),/Unexpected section answer/);
 assert(!JSON.stringify(l.lessonSessions).includes('typedAnswer'));assert.match(sectionsView(l,()=>'',{courseId:l.sets[0].id}),/1 of 13 activities/);
});
test('real API shares section cursor between sessions, deduplicates checks, isolates owners, survives restart and exports backup',async()=>{
 const dataDir=mkdtempSync(join(tmpdir(),'learnloop-sections-'));let app=await createApp({dataDir,now:()=>time});let origin;
 async function listen(){await new Promise(r=>app.server.listen(0,'127.0.0.1',r));origin=`http://127.0.0.1:${app.server.address().port}`;}
 async function call(path,cookie,data){const r=await fetch(origin+path,{method:data?'POST':'GET',headers:{...(cookie?{cookie}:{}),...(data?{origin,'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],body:await r.json()};}
 try{
  await listen();const one=await call('/api/session',null,{}),two=await call('/api/session',null,{}),l=one.body.library;
  const start={id:randomUUID(),epoch:l.epoch,type:'lesson',command:'begin',sectionId:sections(l)[0].sections[0].id};
  const started=await call('/api/action',one.cookie,start),s=started.body.library.lessonSessions[0];assert.equal(started.status,200);
  const action={id:randomUUID(),epoch:l.epoch,type:'lesson',command:'check',sessionId:s.id,sessionVersion:s.version};
  assert.equal((await call('/api/action',one.cookie,action)).status,200);assert.equal((await call('/api/action',two.cookie,action)).body.duplicate,true);
  assert.equal((await call('/api/state',two.cookie)).body.library.lessonSessions[0].results.length,1);
  const other=await call('/api/session',null,{createName:'Other synthetic owner'});assert.equal(other.status,200);assert.equal(other.body.library.lessonSessions,undefined);
  assert.equal((await call('/api/action',other.cookie,{...action,id:randomUUID(),epoch:other.body.library.epoch})).status,400);
  const backup=(await call('/api/backup',one.cookie)).body;assert.equal(validateBackup(backup).lessonSessions.length,1);
  const preview=(await call('/api/preview',one.cookie,{mode:'restore',file:backup})).body;
  const restored=await call('/api/restore',one.cookie,{...preview,file:backup,confirmation:'RESTORE'});assert.equal(restored.status,200);assert.deepEqual(restored.body.library.lessonSessions,backup.library.lessonSessions);
  await new Promise(r=>app.server.close(r));app=await createApp({dataDir,now:()=>time});await listen();
  assert.equal((await call('/api/state',two.cookie)).body.library.lessonSessions[0].version,2);
 }finally{await new Promise(r=>app.server.close(r));assert(resolve(dataDir).startsWith(resolve(tmpdir())+sep+'learnloop-sections-'));rmSync(dataDir,{recursive:true,force:true});}
});

test('matches give individual correct and incorrect feedback even when meanings are reused',()=>{
 const l=seedLibrary(time),section=sections(l)[0].sections[2],s=begin(l,section);correct(l,s);next(l,s);correct(l,s);next(l,s);
 check(l,s,{selection:[0,0]});assert.equal(s.results.at(-1).outcome,'review');
 const html=studyView(l,s,{},()=>'<p>Source fixture</p>');assert.match(html,/<strong>UPS<\/strong><br>[^<]+<svg class="answer-mark correct"/);assert.match(html,/<strong>Generator<\/strong><br>[^<]+<svg class="answer-mark incorrect"/);assert.match(html,/Continue/);
});

function resumedRoundFixture(){
 const l=seedLibrary(time),section=sections(l)[0].sections[0],original=begin(l);
 correct(l,original);next(l,original);correct(l,original);next(l,original);check(l,original,{selection:[3,2,1,0]});next(l,original);
 const weak=begin(l,section,{mode:'weak',restart:true});untilRecall(l,weak);check(l,weak,{rating:'Good',method:'typed',missed:[]},'2026-12-02T15:01:00.000Z');next(l,weak);
 while(original.plan[original.cursor].kind!=='recall'){check(l,original,{skip:true});next(l,original);}
 check(l,original,{rating:'Again',method:'unknown',missed:[0,1,2]},'2026-12-02T15:02:00.000Z');
 return {l,section,original,weak};
}
test('a newer miss in an older resumed round wins across Progress and relearning; a subsequent success wins too',()=>{
 const {l,section,original,weak}=resumedRoundFixture();
 let e=sectionEvidence(l,section);assert.equal(e.recalled,0);assert.equal(e.weak.length,4);assert(e.weak.includes('DCF-01'));
 assert.equal(l.lessonSessions.length,2);assert.equal(weak.completedAt,time);assert.equal(original.results.at(-1).outcome,'review');
 const fresh=begin(l,section,{mode:'weak',restart:true});untilRecall(l,fresh);check(l,fresh,{rating:'Good',method:'typed',missed:[]},'2026-12-02T15:03:00.000Z');
 e=sectionEvidence(l,section);assert.equal(e.recalled,1);assert(!e.weak.includes('DCF-01'));assert.equal(l.lessonSessions.length,3);validateLibrary(l);
});
test('legacy round evidence uses answer timestamps rather than session order, with conservative deterministic ties',()=>{
 const {l,section,original,weak}=resumedRoundFixture();delete l.lessonSequence;for(const s of l.lessonSessions)for(const r of s.results)delete r.acceptedSeq;
 assert.equal(sectionEvidence(l,section).recalled,0);l.lessonSessions.reverse();assert.equal(sectionEvidence(l,section).recalled,0);
 original.results.at(-1).at=weak.results.at(-1).at;assert.equal(sectionEvidence(l,section).recalled,0);
 l.lessonSessions.reverse();assert.equal(sectionEvidence(l,section).recalled,0);
});

test('accepted ordering resolves equal timestamps and clock drift; backup preserves its unique sequence',()=>{
 const {l,section,original}=resumedRoundFixture();for(const s of l.lessonSessions)for(const r of s.results)r.at=time;
 assert.equal(sectionEvidence(l,section).recalled,0);l.lessonSessions.reverse();assert.equal(sectionEvidence(l,section).recalled,0);
 const quick=begin(l,section,{mode:'quick'});check(l,quick,{rating:'Good',method:'typed',missed:[]},'2026-12-02T14:59:00.000Z');
 assert.equal(sectionEvidence(l,section).recalled,1);assert(!sectionEvidence(l,section).weak.includes('DCF-01'));
 const restored=validateBackup(makeBackup(l));assert.equal(restored.lessonSequence,l.lessonSequence);assert.deepEqual(restored.lessonSessions,l.lessonSessions);
 const results=restored.lessonSessions.flatMap(s=>s.results);results.at(-1).acceptedSeq=results[0].acceptedSeq;assert.throws(()=>validateLibrary(restored),/acceptance sequence/);
});
test('section quick review is recall-only, independently resumable, returns round history and never reschedules',()=>{
 const l=seedLibrary(time),section=sections(l)[0].sections[0],full=begin(l);untilRecall(l,full);while(full.cursor<full.plan.length){correct(l,full);next(l,full);}
 const before=structuredClone(l.items),eventCount=l.events.length,quick=begin(l,section,{mode:'quick'});
 assert.equal(quick.plan.length,4);assert(quick.plan.every(s=>s.kind==='recall'&&section.items.some(i=>i.id===s.itemId)));
 const resumed=perform(l,{command:'begin',sectionId:section.id,mode:'quick'});assert.equal(resumed.sessionId,quick.id);assert.equal(l.lessonSessions.length,2);
 const initial=studyView(l,quick,{},()=>'<p>Source fixture</p>');assert.match(initial,/Quick review/);assert(!initial.includes('Saved reference'));assert(!initial.includes('Source fixture'));
 while(quick.cursor<quick.plan.length){correct(l,quick);assert.equal(quick.results.at(-1).scheduled,false);next(l,quick);}
 assert.deepEqual(l.items,before);assert.equal(l.events.length,eventCount);assert.equal(sectionEvidence(l,section).recalled,4);assert.equal(sectionEvidence(l,section).weak.length,0);
 const complete=studyView(l,quick,{},()=>'<p>Source fixture</p>');assert.match(complete,/Quick review/);assert.match(complete,/Review history/);assert.match(complete,/4 of 4 ideas recalled/);assert.match(complete,/data-lesson-mode="quick"/);validateLibrary(l);
});
test('the section shelf shows rounded coverage, its denominator and an observable goal; correct ordering has one list',()=>{
 const l=seedLibrary(time),section=sections(l)[0].sections[0],s=begin(l);correct(l,s);next(l,s);correct(l,s);next(l,s);correct(l,s);
 const html=sectionsView(l,()=>'',{courseId:l.sets[0].id}),feedback=studyView(l,s,{},()=>''),e=sectionEvidence(l,section);assert.equal(e.percent,23);
 assert.match(html,/23% covered/);assert.match(html,/3 of 13 activities covered/);assert.match(html,/Order the project stages and explain a dependency/);
 assert(!feedback.includes('Correct order'));assert.match(feedback,/Your order/);assert.match(feedback,/<svg class="answer-mark correct"/);
});
