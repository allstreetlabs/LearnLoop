import {randomUUID} from 'node:crypto';
import {validateCourse} from '../public/course-schema.js';
import {validateExercise} from '../public/learning.js';
import {validateLibrary,hash,Problem} from './domain.mjs';
export function checkedCourse(input,options){
 try{const course=validateCourse(input,options);for(const s of course.sections)for(const i of s.ideas)if(i.practice&&!options?.draft)i.practice=validateExercise(i.practice);return course;}catch(e){throw new Problem(e.message);}
}
export function saveCourseDraft(input,definition,expectedVersion,now,subjects){
 const def=checkedCourse(definition,{draft:true,subjects});const lib=structuredClone(input);
 const drafts=lib.courseDrafts||[],old=drafts.find(d=>d.id===def.id);
 if(old&&hash(old.definition)===hash(def))return {library:lib,draft:old};
 if(expectedVersion!==(old?.version||0))throw new Problem('This course draft changed on another device. Export your local copy and reload the saved draft.',409);
 if(!old&&drafts.length>=100)throw new Problem('Keep at most 100 saved course drafts.');
 const draft={id:def.id,version:(old?.version||0)+1,definition:def,updatedAt:now};
 lib.courseDrafts=[...drafts.filter(d=>d.id!==def.id),draft];lib.revision++;validateLibrary(lib);return {library:lib,draft};
}
export function publishCourse(input,definition,now,subjects,{allowInitialVersion=false,allowVersionJump=false}={}){
 const def=checkedCourse(definition,{subjects});const lib=structuredClone(input);
 const set=lib.sets.find(s=>s.id===def.id);
 if(set&&!set.courseDefinition)throw new Problem('This identifier belongs to an existing library set. Import as a new course.');
 if(set&&hash(set.courseDefinition)===hash(def))return {library:lib,summary:{added:0,changed:0,unchanged:lib.items.filter(i=>i.setId===set.id).length,duplicate:true},setId:set.id};
 if(set?(allowVersionJump?def.version<=set.courseDefinition.version:def.version!==set.courseDefinition.version+1):(def.version!==1&&!allowInitialVersion))throw new Problem('Course version changed. Export the current course before preparing the next version.',409);
 const previous=set?.courseDefinition.sections.flatMap(s=>s.ideas)||[];
 const proposed=def.sections.flatMap(s=>s.ideas);
 if(previous.some(i=>!proposed.some(p=>p.id===i.id)))throw new Problem('Keep published ideas in this version. Removing published learning history is not supported.');
 if(lib.items.some(i=>proposed.some(p=>p.id===i.id)&&i.setId!==def.id))throw new Problem('An idea identifier belongs to another course.');
 const target=set||{id:def.id,createdAt:now,publisher:'private'};
 const summary={added:0,changed:0,unchanged:0,duplicate:false};let order=lib.items.length;
 for(const section of def.sections)for(const idea of section.ideas){
  const item=lib.items.find(i=>i.id===idea.id);
  const old=previous.find(i=>i.id===idea.id);
  // Titles, order and section membership belong to the course definition, not
  // an idea's content revision. Never discard evidence for reorganizing it.
  if(item&&old&&hash(old)===hash(idea)){summary.unchanged++;continue;}
  const sourceId=randomUUID();lib.sources.push({id:sourceId,title:idea.source.title,url:idea.source.url,version:'Course '+def.version,scope:'Author supplied; check against its source.',excerpt:idea.source.excerpt,checked_on:''});
  const revision=(item?.revisions.at(-1).revision||0)+1;
  const content={courseSchema:def.schema,revision,createdAt:now,prompt:idea.prompt,answer:idea.answer,explanation:idea.explanation,required_points:idea.required_points,section:section.title,sectionId:section.id,readingTitle:idea.readingTitle,recallMode:idea.recallMode,presentation:idea.presentation,choice:idea.choice,practice:idea.practice,mode:'recall',status:'personal_prototype',basis:'personal_note',variation:'Author supplied course; not expert verified.',source_refs:[{source_id:sourceId,locator:idea.source.locator}],changeReason:'Course version '+def.version};
  if(item){item.revisions.push(content);item.version++;item.stage='review';item.card=null;item.gate=null;item.lastRecall=null;item.lapseDates=[];summary.changed++;}
  else{lib.items.push({id:idea.id,setId:def.id,subject:def.title,order:order++,version:1,revisions:[content],stage:'review',suspended:false,card:null,gate:null,lastRecall:null,lapseDates:[]});summary.added++;}
 }
 target.title=def.title;target.description=def.description;target.subjectId=def.subjectId;target.courseDefinition=def;target.updatedAt=now;
 for(const item of lib.items)if(item.setId===def.id)item.subject=def.title;
 if(!set)lib.sets.push(target);
 lib.revision++;validateLibrary(lib);return {library:lib,summary,setId:def.id};
}
