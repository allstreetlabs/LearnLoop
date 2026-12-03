import {findSection,lessonPlan,gradeLesson,extraFor,sessionCurrent,sectionEvidence,lessonContent,remainingLearningItems} from '../public/sections.js';
const insist=(ok,message)=>{if(!ok)throw new Error(message);};
export function lessonAction(lib,a,now,schedule){
  const sessions=lib.lessonSessions||[];
  if(a.command==='begin'){
    const section=findSection(lib,a.sectionId);insist(section,'Choose a section in this library.');
    const mode=a.mode||'learn';insist(['learn','weak','quick'].includes(mode),'Choose a supported section mode.');
    const existing=sessions.findLast(s=>s.sectionId===a.sectionId&&s.mode===mode&&!s.completedAt&&sessionCurrent(lib,s));
    if(existing&&!a.restart)return {sessionId:existing.id,message:'Section resumed.'};
    insist(sessions.length<1000,'Export a backup before starting more than 1,000 section rounds.');
    const weak=mode==='weak'?sectionEvidence(lib,section).weak:null;
    insist(!weak||weak.length,'No weak items recorded for this section.');
    const remaining=mode==='learn'&&!a.restart?remainingLearningItems(lib,section):null;
    const session={id:a.id,sectionId:section.id,title:section.title,version:1,planVersion:1,plan:lessonPlan(section,weak||(remaining?.length?remaining:null),mode),cursor:0,results:[],createdAt:now,mode};
    lib.lessonSessions=[...sessions,session];lib.revision++;
    return {sessionId:session.id,message:'Section started.'};
  }
  const s=sessions.find(s=>s.id===a.sessionId);insist(s,'This section round is missing. Open Sections to begin again.');
  insist(sessionCurrent(lib,s),'A source item was corrected or moved. Your earlier round is preserved; begin a fresh round from Sections.');
  insist(s.version===a.sessionVersion,'This section changed on another tab or device. Your local answer draft is kept; reopen Study to see the accepted step.');
  const step=s.plan[s.cursor];insist(step,'This round is complete. Choose another section.');
  if(a.command==='continue'){
    insist(s.results.length===s.cursor+1,'Check or skip this step before continuing.');
    s.cursor++;if(s.cursor===s.plan.length)s.completedAt=now;
  }else{
    insist(a.command==='check','Unsupported section action.');insist(s.results.length===s.cursor,'This answer was already checked. Continue when ready.');
    const item=lib.items.find(i=>i.id===step.itemId),c=item.revisions.at(-1);
    const result={...gradeLesson(step,lessonContent(c),{...a,exercise:extraFor(item)}),stepId:step.id,itemId:item.id,revision:c.revision,kind:step.kind,at:now};
    if(step.kind==='recall'&&result.outcome!=='skipped')Object.assign(result,schedule(item,result,s));
    lib.lessonSequence=(lib.lessonSequence||0)+1;result.acceptedSeq=lib.lessonSequence;
    s.results.push(result);
  }
  s.version++;lib.revision++;return {sessionId:s.id,message:s.completedAt?'Section round finished.':'Section progress saved.'};
}
export function validateLessons(lib,assert){
  assert(lib.lessonSequence===undefined||(Number.isSafeInteger(lib.lessonSequence)&&lib.lessonSequence>=0),'Invalid section acceptance sequence.');
  if(lib.lessonSessions===undefined)return;
  assert(Array.isArray(lib.lessonSessions)&&lib.lessonSessions.length<=1000,'Invalid section history.');
  const ids=new Set(),accepted=new Set();
  for(const s of lib.lessonSessions){
    assert(typeof s.id==='string'&&!ids.has(s.id)&&s.planVersion===1&&Number.isSafeInteger(s.version)&&s.version>0&&typeof s.sectionId==='string'&&s.sectionId.length<=1000,'Invalid section round.');ids.add(s.id);
    assert(Array.isArray(s.plan)&&s.plan.length>0&&s.plan.length<=20000&&Number.isInteger(s.cursor)&&s.cursor>=0&&s.cursor<=s.plan.length&&Array.isArray(s.results)&&s.results.length>=s.cursor&&s.results.length<=Math.min(s.cursor+1,s.plan.length),'Invalid section progress.');
    assert(Number.isFinite(+new Date(s.createdAt))&&['learn','weak','quick'].includes(s.mode)&&((s.cursor===s.plan.length)===!!s.completedAt)&&(!s.completedAt||Number.isFinite(+new Date(s.completedAt))),'Invalid section completion.');
    assert(s.title===undefined||(typeof s.title==='string'&&s.title.length<=200),'Invalid section title.');
    const stepIds=new Set();
    for(const [n,step]of s.plan.entries()){
      const i=lib.items.find(i=>i.id===step.itemId);
      assert(i&&i.revisions.some(c=>c.revision===step.revision)&&['read','choice','explain','exercise','recall'].includes(step.kind)&&step.id===`${step.itemId}:${step.revision}:${step.kind}`,'Broken section content reference.');
      assert(!stepIds.has(step.id)&&Object.keys(step).every(k=>['id','itemId','revision','kind'].includes(k)),'Invalid or duplicate section activity.');stepIds.add(step.id);
      const c=i.revisions.find(c=>c.revision===step.revision);
      const r=s.results[n];if(!r)continue;
      assert(r.stepId===step.id&&r.itemId===step.itemId&&r.revision===step.revision&&r.kind===step.kind&&['read','matched','review','skipped'].includes(r.outcome)&&Number.isFinite(+new Date(r.at)),'Invalid section result.');
      if(r.acceptedSeq!==undefined){assert(Number.isSafeInteger(r.acceptedSeq)&&r.acceptedSeq>0&&r.acceptedSeq<=lib.lessonSequence&&!accepted.has(r.acceptedSeq),'Invalid section result acceptance sequence.');accepted.add(r.acceptedSeq);}
      if(r.optionId!==undefined)assert(step.kind==='choice'&&lessonContent(c).choice?.options.some(o=>o.id===r.optionId),'Invalid section option.');
      if(r.selection!==undefined)assert(Array.isArray(r.selection)&&r.selection.length<=8&&r.selection.every(n=>Number.isInteger(n)&&n>=0&&n<8),'Invalid section selection.');
      if(r.rating!==undefined)assert(['Again','Hard','Good','Easy'].includes(r.rating)&&['typed','aloud','unknown'].includes(r.method)&&Array.isArray(r.missed)&&r.missed.every(n=>Number.isInteger(n)&&n>=0&&n<c.required_points.length),'Invalid section self-check.');
      if(r.scheduled!==undefined)assert(typeof r.scheduled==='boolean'&&typeof r.scheduleReason==='string'&&r.scheduleReason.length<=500,'Invalid section scheduling result.');
      if(r.recallEventId!==undefined)assert(lib.events.some(e=>e.id===r.recallEventId&&e.kind==='recall'&&e.itemId===r.itemId),'Missing section recall event.');
      assert(Object.keys(r).every(k=>['stepId','itemId','revision','kind','at','acceptedSeq','outcome','optionId','selection','rating','missed','method','scheduled','scheduleReason','recallEventId'].includes(k)),'Unexpected section answer data.');
    }
    assert(Object.keys(s).every(k=>['id','sectionId','title','version','planVersion','plan','cursor','results','createdAt','completedAt','mode'].includes(k)),'Unexpected section session data.');
  }
}
