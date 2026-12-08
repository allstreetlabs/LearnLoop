// Shared course content only. Learner libraries are changed by explicit enrollment.
import {checkedCourse,publishCourse} from './courses.mjs';
import {seedLibrary,hash,Problem} from './domain.mjs';
import {initializePublicCatalog} from './public-catalog.mjs';

export function initializeCatalog(store,now){
 store.transaction(()=>{
  initializePublicCatalog(store,now);
  store.db.exec(`CREATE TABLE IF NOT EXISTS curated_course_drafts(id TEXT PRIMARY KEY,revision INTEGER NOT NULL,definition_json TEXT NOT NULL,updated_at TEXT NOT NULL,actor_id TEXT NOT NULL,base_version INTEGER,base_sha256 TEXT);
   CREATE TABLE IF NOT EXISTS curated_course_revisions(course_id TEXT NOT NULL,version INTEGER NOT NULL,definition_json TEXT NOT NULL,sha256 TEXT NOT NULL,published_at TEXT NOT NULL,actor_id TEXT NOT NULL,PRIMARY KEY(course_id,version));`);
  const draftColumns=store.db.prepare('PRAGMA table_info(curated_course_drafts)').all().map(c=>c.name);
  if(!draftColumns.includes('base_version'))store.db.exec('ALTER TABLE curated_course_drafts ADD COLUMN base_version INTEGER');
  if(!draftColumns.includes('base_sha256'))store.db.exec('ALTER TABLE curated_course_drafts ADD COLUMN base_sha256 TEXT');
  for(const row of store.db.prepare('SELECT * FROM public_course_catalog').all()){
   let def;try{const raw=JSON.parse(row.definition_json);def=checkedCourse(raw,{subjects:[{id:raw.subjectId}]});}catch{continue;}
   const existing=store.db.prepare('SELECT sha256 FROM curated_course_revisions WHERE course_id=? AND version=?').get(def.id,def.version);
   if(existing&&existing.sha256!==hash(def))throw new Error('Published catalog version was changed.');
   store.db.prepare('INSERT OR IGNORE INTO curated_course_revisions VALUES(?,?,?,?,?,?)').run(def.id,def.version,JSON.stringify(def),hash(def),row.updated_at,'system');
  }
 });
}
const current=(store,id)=>store.db.prepare('SELECT * FROM public_course_catalog WHERE id=?').get(id);
const definition=row=>row?JSON.parse(row.definition_json):null;
export function catalogMembership(store,lib){
 return lib.sets.filter(set=>{
  const def=set.courseDefinition;if(!def)return false;
  const revision=store.db.prepare('SELECT sha256 FROM curated_course_revisions WHERE course_id=? AND version=?').get(set.id,def.version);
  return revision?.sha256===hash(def);
 }).map(set=>set.id);
}
function previewLibrary(def,previous,subjects,now){
 let lib=seedLibrary(now,'catalog-preview');lib.items=[];lib.sources=[];lib.sets=[];
 if(previous)lib=publishCourse(lib,previous,now,[{id:previous.subjectId,active:true}],{allowInitialVersion:true}).library;
 return publishCourse(lib,def,now,subjects);
}
export function catalogList(store,lib,{admin=false}={}){
 const rows=store.db.prepare('SELECT * FROM public_course_catalog '+(admin?'':'WHERE active=1')+' ORDER BY rowid').all();
 return rows.map(row=>{
  let def;try{const raw=definition(row);def=checkedCourse(raw,{subjects:[{id:raw.subjectId}]});}catch{throw new Problem('Published course data is unavailable. Existing saved learning is kept.',503);}
  const set=lib?.sets.find(s=>s.id===row.id),installed=set?.courseDefinition;
  const revision=installed&&store.db.prepare('SELECT sha256 FROM curated_course_revisions WHERE course_id=? AND version=?').get(row.id,installed.version);
  const managed=!!revision&&revision.sha256===hash(installed),same=managed&&installed.version===row.version;
  return {id:row.id,title:def.title,description:def.description,subjectId:def.subjectId,version:row.version,sha256:hash(def),sections:def.sections.length,ideas:def.sections.reduce((n,s)=>n+s.ideas.length,0),active:!!row.active,updatedAt:row.updated_at,status:!set?'available':!managed?'personal-conflict':same?'added':'update',installedVersion:managed?installed.version:null,...(admin?{definition:def,requiredStarter:!!row.auto_enroll}:{})};
 });
}
export function adminCatalog(store){
 return {courses:catalogList(store,null,{admin:true}),drafts:store.db.prepare('SELECT * FROM curated_course_drafts ORDER BY rowid DESC').all().map(row=>{
  let publishedSnapshot=false;try{const def=checkedCourse(definition(row),{subjects:[{id:definition(row).subjectId}]});publishedSnapshot=store.db.prepare('SELECT sha256 FROM curated_course_revisions WHERE course_id=? AND version=?').get(row.id,def.version)?.sha256===hash(def);}catch{}
  return {id:row.id,revision:row.revision,definition:definition(row),updatedAt:row.updated_at,publishedSnapshot,baseVersion:row.base_version??null,baseSha256:row.base_sha256??null};
 }),publishedVersions:store.db.prepare('SELECT course_id AS id,version,sha256 FROM curated_course_revisions ORDER BY rowid').all(),subjects:store.subjects(),subjectsHash:hash(store.subjects())};
}
const ordered=value=>Array.isArray(value)?value.map(ordered):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,ordered(value[key])])):value;
const same=(a,b)=>JSON.stringify(ordered(a))===JSON.stringify(ordered(b));
function recoverFields(base,ours,latest,path,conflicts){
 if(same(ours,base))return structuredClone(latest);
 if(same(latest,base)||same(ours,latest))return structuredClone(ours);
 if([base,ours,latest].every(v=>v&&typeof v==='object'&&!Array.isArray(v))){
  return Object.fromEntries([...new Set([...Object.keys(base),...Object.keys(ours),...Object.keys(latest)])].map(key=>[key,recoverFields(base[key],ours[key],latest[key],path?path+'.'+key:key,conflicts)]));
 }
 if([base,ours,latest].every(Array.isArray)&&base.length===ours.length&&base.length===latest.length&&base.every((v,n)=>v?.id&&v.id===ours[n]?.id&&v.id===latest[n]?.id))return base.map((v,n)=>recoverFields(v,ours[n],latest[n],path+'['+n+']',conflicts));
 conflicts.push(path||'Course');return structuredClone(latest);
}
export function prepareCatalogRecovery(store,input){
 const original=checkedCourse(input.definition,{draft:true,subjects:[{id:input.definition?.subjectId}]}),row=current(store,original.id);
 if(!row)throw new Problem('The published course is unavailable. Export this device copy before preparing a new course.',409);
 const latest=definition(row),saved=store.db.prepare('SELECT * FROM curated_course_drafts WHERE id=?').get(original.id),next=structuredClone(latest);next.version++;
 const common={originalVersion:original.version,baseVersion:input.baseVersion??null,latestVersion:latest.version,latestSha256:hash(latest),expectedVersion:saved?.revision||0,latestDefinition:next};
 if(saved&&definition(saved).version>latest.version)return {...common,mode:'existing',draft:{definition:definition(saved),revision:saved.revision,baseVersion:saved.base_version??null,baseSha256:saved.base_sha256??null},conflicts:[]};
 const base=Number.isSafeInteger(input.baseVersion)&&input.baseVersion>0&&input.baseVersion<original.version?store.db.prepare('SELECT definition_json,sha256 FROM curated_course_revisions WHERE course_id=? AND version=?').get(original.id,input.baseVersion):null;
 if(!base||base.sha256!==input.baseSha256)return {...common,mode:'manual',conflicts:[],reason:'The original editing baseline is unavailable. No automatic merge was attempted.'};
 const ours=structuredClone(original);ours.version=latest.version;const old=definition(base);old.version=latest.version;
 const conflicts=[],recovered=recoverFields(old,ours,latest,'',conflicts);recovered.version=next.version;
 return {...common,mode:conflicts.length?'conflict':'recovered',definition:checkedCourse(recovered,{draft:true,subjects:[{id:recovered.subjectId}]}),conflicts};
}
export function saveCatalogDraft(store,input,actor,now){
 const def=checkedCourse(input.definition,{draft:true,subjects:store.subjects()});
 const old=store.db.prepare('SELECT * FROM curated_course_drafts WHERE id=?').get(def.id);
 let baseVersion=input.baseVersion??null,baseSha256=input.baseSha256??null;
 if(baseVersion===null&&baseSha256===null&&old&&input.expectedVersion===old.revision&&same(definition(old),def)){baseVersion=old.base_version??null;baseSha256=old.base_sha256??null;}
 if(baseVersion!==null||baseSha256!==null){const base=Number.isSafeInteger(baseVersion)&&baseVersion>0&&baseVersion<def.version?store.db.prepare('SELECT sha256 FROM curated_course_revisions WHERE course_id=? AND version=?').get(def.id,baseVersion):null;if(!base||base.sha256!==baseSha256)throw new Problem('The editing baseline differs from published history. Preserve this device copy and reload or recover the draft.',409);}
 const published=current(store,def.id);
 if(published&&def.version<=published.version){
  const snapshot=store.db.prepare('SELECT definition_json FROM curated_course_revisions WHERE course_id=? AND version=?').get(def.id,def.version);
  if(snapshot&&old&&same(checkedCourse(definition(snapshot),{draft:true,subjects:[{id:def.subjectId}]}),def)&&same(definition(old),def))return {id:def.id,revision:old.revision,definition:def,baseVersion:old.base_version??null,baseSha256:old.base_sha256??null};
  throw new Problem('Published versions are read-only. Close the editor and recover the device copy against the latest version.',409);
 }
 if(published&&baseVersion!==null&&baseVersion!==published.version)throw new Problem('The official course changed since editing began. Preserve this device copy and recover against the latest version.',409);
 if(old&&hash(definition(old))===hash(def)&&old.base_version===baseVersion&&old.base_sha256===baseSha256)return {id:def.id,revision:old.revision,definition:def,baseVersion,baseSha256};
 if(input.expectedVersion!==(old?.revision||0))throw new Problem('Catalog draft changed elsewhere. Export this copy, then reload the saved draft.',409);
 if(!old&&store.db.prepare('SELECT count(*) n FROM curated_course_drafts').get().n>=100)throw new Problem('Keep at most100 catalog drafts.');
 const revision=(old?.revision||0)+1;
 store.db.prepare('INSERT INTO curated_course_drafts(id,revision,definition_json,updated_at,actor_id,base_version,base_sha256) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,definition_json=excluded.definition_json,updated_at=excluded.updated_at,actor_id=excluded.actor_id,base_version=excluded.base_version,base_sha256=excluded.base_sha256').run(def.id,revision,JSON.stringify(def),now,actor,baseVersion,baseSha256);
 return {id:def.id,revision,definition:def,baseVersion,baseSha256};
}
function previewContext(store,input,now){
 const def=checkedCourse(input.definition,{subjects:store.subjects()}),draft=store.db.prepare('SELECT * FROM curated_course_drafts WHERE id=?').get(def.id),old=current(store,def.id);
 if(!draft||draft.revision!==input.expectedVersion||hash(checkedCourse(definition(draft),{subjects:store.subjects()}))!==hash(def))throw new Problem('Save the current catalog draft before previewing.',409);
 if(old&&draft.base_version!==null&&draft.base_version!==old.version)throw new Problem('The official course changed since editing began. Recover the draft before previewing.',409);
 const result=previewLibrary(def,definition(old),store.subjects(),now);
 const previewHash=hash({definition:def,draftRevision:draft.revision,previous:old?hash(old):null,subjects:store.subjects()});
 return {def,old,result,previewHash};
}
export function previewCatalog(store,input,now){
 const {result,previewHash}=previewContext(store,input,now);
 return {previewLibrary:result.library,summary:result.summary,setId:result.setId,previewHash};
}
export function publishCatalog(store,input,actor,now){
 const def=checkedCourse(input.definition,{subjects:store.subjects()}),existing=current(store,def.id);
 if(existing&&hash(definition(existing))===hash(def))return {id:def.id,version:def.version,duplicate:true};
 const {old,previewHash}=previewContext(store,input,now);
 if(input.previewHash!==previewHash||input.confirmation!=='PUBLISH')throw new Problem('Catalog, draft or subjects changed. Preview again and confirm Publish to catalog.',409);
 store.db.prepare('INSERT INTO curated_course_revisions VALUES(?,?,?,?,?,?)').run(def.id,def.version,JSON.stringify(def),hash(def),now,actor);
 store.db.prepare('INSERT INTO public_course_catalog VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET version=excluded.version,definition_json=excluded.definition_json,updated_at=excluded.updated_at').run(def.id,def.version,JSON.stringify(def),old?.active??1,old?.auto_enroll??0,now);
 return {id:def.id,version:def.version,duplicate:false};
}
export function catalogAvailability(store,input,now){
 const row=current(store,input.id);
 if(!row||row.version!==input.version||hash(definition(row))!==input.sha256||typeof input.active!=='boolean'||input.confirmation!==(input.active?'SHOW':'HIDE'))throw new Problem('Catalog changed. Reload before changing availability.',409);
 if(!input.active&&row.auto_enroll)throw new Problem('This required starter must stay available to new learners. It cannot be hidden; publish a reviewed next version to improve it.');
 if(!!row.active===input.active)return {id:input.id,active:input.active,duplicate:true};
 if(input.expectedActive!==!!row.active)throw new Problem('Course availability changed elsewhere. Reload the catalog.',409);
 if(input.active)checkedCourse(definition(row),{subjects:store.subjects()});
 store.db.prepare('UPDATE public_course_catalog SET active=?,updated_at=? WHERE id=?').run(input.active?1:0,now,input.id);
 return {id:input.id,active:input.active};
}
export function subjectAction(store,input){
 if(input.expectedHash!==hash(store.subjects()))throw new Problem('Subjects changed elsewhere. Reload before saving.',409);
 if(!['add','rename','archive','restore'].includes(input.action)||typeof input.id!=='string'||!/^[a-z][a-z0-9-]{0,49}$/.test(input.id))throw new Problem('Choose a stable subject identifier.');
 const old=store.subjects().find(s=>s.id===input.id),label=typeof input.label==='string'?input.label.trim():'';
 if(['add','rename'].includes(input.action)&&(!label||label.length>80||store.subjects().some(s=>s.id!==input.id&&s.label.toLowerCase()===label.toLowerCase())))throw new Problem('Use a unique subject label of1–80 characters.');
 if(input.action==='add'){
  if(old)throw new Problem('This subject identifier already exists.',409);
  store.db.prepare('INSERT INTO subject_registry VALUES(?,?,1)').run(input.id,label);
 }else{
  if(!old)throw new Problem('Subject not found.',404);
  if(input.action==='archive'){
   if(input.id==='other'||store.db.prepare('SELECT definition_json FROM public_course_catalog WHERE active=1 OR auto_enroll=1').all().some(r=>definition(r).subjectId===input.id))throw new Problem('Keep Other, required starter subjects and subjects with visible official courses. Hide optional courses before archiving.');
   store.db.prepare('UPDATE subject_registry SET active=0 WHERE id=?').run(input.id);
  }else if(input.action==='restore')store.db.prepare('UPDATE subject_registry SET active=1 WHERE id=?').run(input.id);
  else store.db.prepare('UPDATE subject_registry SET label=? WHERE id=?').run(label,input.id);
 }
 return {subjects:store.subjects(),subjectsHash:hash(store.subjects())};
}
function enrollment(store,lib,id,now){
 const row=current(store,id);if(!row?.active)throw new Problem('This course is no longer available to add or update. Your saved course is kept.',404);
 const def=checkedCourse(definition(row),{subjects:store.subjects()}),set=lib.sets.find(s=>s.id===id);
 if(set){
  const previous=set.courseDefinition,revision=previous&&store.db.prepare('SELECT sha256 FROM curated_course_revisions WHERE course_id=? AND version=?').get(id,previous.version);
  if(!revision||revision.sha256!==hash(previous))throw new Problem('A personal course uses this ID or has personal edits. It will not be overwritten.',409);
 }
 const result=publishCourse(lib,def,now,store.subjects(),{allowInitialVersion:true,allowVersionJump:true});
 const subject=store.subjects().find(s=>s.id===def.subjectId);
 const course={id:def.id,title:def.title,description:def.description,version:def.version,sha256:hash(def),subjectId:def.subjectId,subjectLabel:subject?.label||'Other',sections:def.sections.length,ideas:def.sections.reduce((n,s)=>n+s.ideas.length,0),status:result.summary.duplicate?'added':set?'update':'available',installedVersion:set?.courseDefinition.version||null};
 return {...result,course,version:def.version,catalogHash:hash(def),previewHash:hash({owner:lib.ownerId,library:hash(lib),course:hash(def),subject})};
}
export function previewEnrollment(store,lib,input,now){
 const {library,...preview}=enrollment(store,lib,input.id,now);return {...preview,subjects:store.subjects(),libraryRevision:lib.revision,libraryEpoch:lib.epoch};
}
export function enrollCatalog(store,lib,input,now){
 const result=enrollment(store,lib,input.id,now);
 if(result.summary.duplicate)return {library:lib,summary:result.summary,setId:input.id};
 if(input.previewHash!==result.previewHash||input.libraryRevision!==lib.revision||input.libraryEpoch!==lib.epoch||input.confirmation!=='ADD_OR_UPDATE')throw new Problem('The course or your library changed. Preview the add or update again.',409);
 return result;
}
