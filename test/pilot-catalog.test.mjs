import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {loadPilotCatalog,addPilotCatalog,provisionPilotCatalog} from '../lib/pilot-catalog.mjs';
import {seedLibrary,applyAction,makeBackup,validateBackup,validateLibrary,current} from '../lib/domain.mjs';
import {openStore} from '../lib/storage.mjs';
import {sections,lessonPlan,extraFor,lessonContent} from '../public/sections.js';
import {writtenSteps,studyView} from '../public/section-screens.js';
const at='2026-12-03T11:00:00.000Z',catalog=loadPilotCatalog();
const act=(l,type,extra)=>applyAction(l,{id:randomUUID(),epoch:l.epoch,type,...extra},at);
test('complete pilot catalog provides 76 items, 23 guided sections and a12-section Colombian B1 course with one late written default per section',()=>{
 const original=seedLibrary(at),{library:l}=addPilotCatalog(original,catalog,at);assert.equal(l.items.length,76);assert.equal(l.sets.length,3);assert.equal(original.items.length,24);assert.deepEqual(l.items.slice(0,24),original.items);
 const courses=sections(l),all=courses.flatMap(c=>c.sections),b1=courses.find(c=>c.title.startsWith('Spanish B1'));assert.equal(all.length,23);assert.equal(b1.sections.length,12);
 let questions=0,typed=0;
 for(const s of all){const plan=lessonPlan(s),r={id:'synthetic',sectionId:s.id,plan,mode:'learn',results:[]},written=writtenSteps(l,r);questions+=plan.filter(x=>x.kind!=='read').length;typed+=written.size;assert.equal(plan[0].kind,'read');assert.equal(plan[1].kind,'choice');}
 assert.equal(questions,199);assert.equal(typed,23);
 for(const s of b1.sections){const plan=lessonPlan(s),r={id:'synthetic',sectionId:s.id,plan,mode:'learn',results:[]};assert.equal(plan.length,12);assert.equal(writtenSteps(l,r).size,1);assert.equal(plan.slice(0,-4).filter(x=>x.kind==='read').length,3);assert(plan.slice(-3).every(x=>x.kind==='recall'));assert(s.items.some(i=>extraFor(i)?.kind==='sequence'));assert(s.items.some(i=>extraFor(i)?.kind==='match'));assert(s.items.some(i=>extraFor(i)?.kind==='cloze'));
  for(const i of s.items){assert(lessonContent(current(i)).choice);const one=lessonPlan(s,[i.id]);assert.equal(one[0].kind,'read');assert.equal(one[1].kind,'choice');}
  for(const step of plan){r.cursor=plan.indexOf(step);const html=studyView(l,r,{order:[],matches:[]},()=>'<details><summary>Read the source</summary></details>');if(step.kind==='read'){assert.match(html,/English translation for example/);assert.match(html,/English translation for explanation/);}if(step.kind==='choice'){assert.match(html,/English translation for context/);assert.match(html,/English translation for question/);}}
 }
 validateBackup(makeBackup(l));
});
test('catalog preserves existing learning, notes and source history and remains a no-op after a learner edits an installed item',()=>{
 const l=seedLibrary(at);act(l,'review',{itemId:'DCF-01',version:l.items[0].version,contentRevision:1});
 act(l,'saveItem',{content:{setId:l.sets[0].id,prompt:'SYNTHETIC private note',answer:'Private reference',required_points:['Private reference'],sourceTitle:'Private source'}});
 const original=structuredClone(l),first=addPilotCatalog(l,catalog,at).library;
 assert.deepEqual(first.items.slice(0,l.items.length),original.items);assert.deepEqual(first.sources.slice(0,l.sources.length),original.sources);assert.deepEqual(first.events.slice(0,l.events.length),original.events);assert.deepEqual(first.drafts,original.drafts);
 const b1=first.items.find(i=>i.subject.startsWith('Spanish B1'));b1.revisions.push({...current(b1),revision:2,answer:'SYNTHETIC learner correction',changeReason:'My correction'});b1.version++;
 const again=addPilotCatalog(first,catalog,at);assert.equal(again.changed,false);assert.deepEqual(again.library,first);assert.deepEqual(validateBackup(makeBackup(first)),first);
 const bad=structuredClone(first);bad.pilotCatalogReceipts[0].rawAnswer='must never be accepted';assert.throws(()=>validateLibrary(bad),/catalog receipt/);
});
test('existing unreceipted imports are adopted without duplication and changed catalog versions fail safely',()=>{
 const l=addPilotCatalog(seedLibrary(at),catalog,at).library;delete l.pilotCatalogReceipts;const count=l.items.length;
 const adopted=addPilotCatalog(l,catalog,at);assert.equal(adopted.library.items.length,count);assert(adopted.changes.every(c=>c.added===0));assert.equal(adopted.library.pilotCatalogReceipts.length,3);
 assert.throws(()=>addPilotCatalog(adopted.library,catalog.map(c=>({...c,sha256:'0'.repeat(64)})),at),/explicit upgrade/);
});
test('two-owner provisioning preview is non-mutating, guards concurrent change and atomically applies without touching sessions or dedupe',async()=>{
 const root=process.env.LEARNLOOP_TEST_ROOT||tmpdir();mkdirSync(root,{recursive:true});const dir=mkdtempSync(join(root,'learnloop-catalog-')),store=await openStore(dir,()=>at);
 try{const owners=store.profiles().map(p=>p.id);store.createProfile('synthetic-second','Synthetic second');owners.push('synthetic-second');
  const before=owners.map(o=>store.get(o)),tables=['users','sessions','accepted_actions'],access=tables.map(t=>store.db.prepare('SELECT * FROM '+t).all());
  const preview=provisionPilotCatalog(store,owners,catalog);assert.equal(preview.mode,'preview');assert.deepEqual(owners.map(o=>store.get(o)),before);
  const changed=store.get(owners[0]);changed.settings.newPerDay=4;changed.revision++;store.transaction(()=>store.put(changed));
  assert.throws(()=>provisionPilotCatalog(store,owners,catalog,{apply:true,expectedFingerprint:preview.libraryFingerprint}),/changed since preview/);assert.equal(store.get(owners[1]).items.length,24);
  const fresh=provisionPilotCatalog(store,owners,catalog);const done=provisionPilotCatalog(store,owners,catalog,{apply:true,expectedFingerprint:fresh.libraryFingerprint});assert(done.profiles.every(p=>p.itemsAfter===76));assert.deepEqual(tables.map(t=>store.db.prepare('SELECT * FROM '+t).all()),access);
  const prior=owners.map(o=>store.get(o));const repeat=provisionPilotCatalog(store,owners,catalog);provisionPilotCatalog(store,owners,catalog,{apply:true,expectedFingerprint:repeat.libraryFingerprint});assert.deepEqual(owners.map(o=>store.get(o)),prior);
  assert.throws(()=>provisionPilotCatalog(store,[owners[0],'missing-owner'],catalog),/Unknown pilot owner/);
 }finally{store.close();}
});
test('catalog refusal for a second owner leaves the first untouched and malformed assets fail before any apply',async()=>{
 const root=process.env.LEARNLOOP_TEST_ROOT||tmpdir();mkdirSync(root,{recursive:true});const dir=mkdtempSync(join(root,'learnloop-catalog-refuse-')),store=await openStore(dir,()=>at);
 try{const a=store.profiles()[0].id;store.createProfile('synthetic-second','Second');const b=store.get('synthetic-second');b.pilotCatalogReceipts=[{key:catalog[0].key,version:1,sha256:'0'.repeat(64),setId:b.sets[0].id,itemIds:[],installedAt:at}];store.transaction(()=>store.put(b));const prior=store.get(a);
  assert.throws(()=>provisionPilotCatalog(store,[a,b.ownerId],catalog),/explicit upgrade/);assert.deepEqual(store.get(a),prior);
 }finally{store.close();}
 const bad=mkdtempSync(join(root,'learnloop-bad-catalog-'));writeFileSync(join(bad,'manifest.json'),JSON.stringify({schema:'learnloop.pilot-catalog/1',entries:[]}));assert.throws(()=>loadPilotCatalog(new URL('file:///'+bad.replaceAll('\\','/')+'/')),/Incomplete/);
});
