// Curated public content is separate from every learner's private library.
import {readFileSync} from 'node:fs';import {createHash,randomUUID} from 'node:crypto';
import {seedLibrary,validateLibrary} from './domain.mjs';import {loadPilotCatalog,addPilotCatalog} from './pilot-catalog.mjs';import {checkedCourse,publishCourse} from './courses.mjs';
const starterBytes=readFileSync(new URL('../content/spanish-first-conversations/course.json',import.meta.url));
if(createHash('sha256').update(starterBytes).digest('hex')!=='b2ec0125e4ab7ce0bb8eb75c3be5d4c2f860be52bc86cad5946ee5e416aaa79f')throw new Error('Reviewed public starter content changed.');
const starter=JSON.parse(starterBytes);
// Enroll only the reviewed public B1 course; never copy an invited learner or
// provision the technical pilot courses. Keep revision-bound B1 guidance intact.
const publicB1=loadPilotCatalog().find(entry=>entry.key==='spanish-b1');
if(publicB1?.sha256!=='df7a8bc668506dc7b8b676a38544523d21cf16d15822afa1eb82b108875e6c33')throw new Error('Reviewed public B1 content changed.');
// Public release metadata only. Keep all reviewed learning targets unchanged.
starter.version=2;starter.description=starter.description.replace('Local review candidate, not a complete A1 qualification.','An introductory course, not a complete A1 qualification.');
export function hasPublicCatalog(store){return !!store.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='public_course_catalog'").get();}
export function initializePublicCatalog(store,now){
 if(hasPublicCatalog(store))return;
 store.db.exec('CREATE TABLE public_course_catalog(id TEXT PRIMARY KEY,version INTEGER NOT NULL,definition_json TEXT NOT NULL,active INTEGER NOT NULL CHECK(active IN (0,1)),auto_enroll INTEGER NOT NULL CHECK(auto_enroll IN (0,1)),updated_at TEXT NOT NULL)');
 const definition=checkedCourse(starter,{subjects:store.subjects()});store.db.prepare('INSERT INTO public_course_catalog VALUES(?,?,?,?,?,?)').run(definition.id,definition.version,JSON.stringify(definition),1,1,now);
}
export function publicCatalog(store,{includeRequired=false}={}){if(!hasPublicCatalog(store))return[];try{return store.db.prepare('SELECT * FROM public_course_catalog WHERE active=1'+(includeRequired?' OR auto_enroll=1':'')+' ORDER BY rowid').all().map(row=>({definition:checkedCourse(JSON.parse(row.definition_json),{subjects:store.subjects()}),autoEnroll:!!row.auto_enroll,updatedAt:row.updated_at}));}catch{throw new Error('Curated starter content is unavailable.');}}
export function starterLibrary(store,owner,now){
 let lib=seedLibrary(now,owner);lib.items=[];lib.sources=[];lib.sets=[];
 for(const {definition,autoEnroll}of publicCatalog(store,{includeRequired:true}))if(autoEnroll)lib=publishCourse(lib,definition,now,store.subjects(),{allowInitialVersion:true}).library;
 lib=addPilotCatalog(lib,[publicB1],now,{record:false}).library;
 lib.sets.find(set=>set.id===lib.pilotCatalogReceipts.find(receipt=>receipt.key==='spanish-b1').setId).description='B1 conversational practice in Colombian Spanish. For learners who can already manage simple everyday conversations; not a complete B1 qualification.';
 if(!lib.sets.length)lib.sets=[{id:randomUUID(),title:'My notes',description:'',createdAt:now}];validateLibrary(lib);return lib;
}
