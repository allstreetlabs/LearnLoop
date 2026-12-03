import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openStore} from '../lib/storage.mjs';
import {hash} from '../lib/domain.mjs';
import {newCourse} from '../public/course-schema.js';
import {sectionsView} from '../public/section-screens.js';
const root=fileURLToPath(new URL('..',import.meta.url));
const run=(script,args)=>JSON.parse(execFileSync(process.execPath,[join(root,'scripts',script),...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
test('operator registry changes labels without touching learning, and portable unknown subjects remain visible in Other',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'learnloop-course-tools-'));let store;try{
  store=await openStore(dir);const owner=store.profiles()[0].id,before=hash(store.get(owner));store.close();store=null;
  const science=run('subjects.mjs',['--data-dir',dir,'--action','add','--id','science','--label','Science']);assert(science.subjects.some(s=>s.id==='science'));
  run('subjects.mjs',['--data-dir',dir,'--action','rename','--id','science','--label','Natural science']);
  assert.throws(()=>run('subjects.mjs',['--data-dir',dir,'--action','archive','--id','other']));
  assert.throws(()=>run('subjects.mjs',['--data-dir',dir,'--action','add','--id','duplicate','--label','Language']));
  store=await openStore(dir);assert.equal(hash(store.get(owner)),before);const lib=store.get(owner);lib.sets[0].subjectId='unavailable-custom-category';assert.match(sectionsView(lib,()=>''),/data-library-subject="other"/);assert.match(sectionsView(lib,()=>'',{subjectId:'other'}),/View sections/);
 }finally{store?.close();assert(resolve(dir).startsWith(resolve(tmpdir())+sep+'learnloop-course-tools-'));rmSync(dir,{recursive:true,force:true});}
});
test('programmatic course importer shares validators, requires matching preview fingerprint and deduplicates data-only publication',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'learnloop-course-tools-'));let store;
 try{
  store=await openStore(dir);const owner=store.profiles()[0].id;store.close();store=null;
  const c=newCourse('other');c.title='Fictional operator fixture';c.sections[0].title='Synthetic section';Object.assign(c.sections[0].ideas[0],{prompt:'Recall a fictional value',answer:'Fictional answer',required_points:['Fictional idea'],source:{title:'Fictional source',url:'',excerpt:'',locator:''}});
  const file=join(dir,'course.json');writeFileSync(file,JSON.stringify(c));const args=['--data-dir',dir,'--owner',owner,'--file',file];
  const preview=run('course-tool.mjs',args);assert.equal(preview.mode,'preview');assert.equal(preview.summary.added,1);
  assert.throws(()=>run('course-tool.mjs',[...args,'--apply','--expected-library-sha','changed']));
  const applied=run('course-tool.mjs',[...args,'--apply','--expected-library-sha',preview.librarySha]);assert.equal(applied.summary.added,1);
  const repeat=run('course-tool.mjs',args);assert.equal(repeat.summary.duplicate,true);assert.equal(repeat.summary.added,0);
  store=await openStore(dir);assert.equal(store.get(owner).items.length,25);
 }finally{store?.close();assert(resolve(dir).startsWith(resolve(tmpdir())+sep+'learnloop-course-tools-'));rmSync(dir,{recursive:true,force:true});}
});
