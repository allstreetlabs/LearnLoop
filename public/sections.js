import {guidedCard} from './guided-content.js';
// Authored guided checks belong to their exact source revision.
export const lessonVersion=1;
const content=i=>i.revisions.at(-1);
export function lessonContent(c){
 const card=c.courseSchema?null:guidedCard(c);
  return card ? {...c,choice:c.choice||card.choice,readingTitle:card.title} : c;
}
export function sections(lib){
 return lib.sets.map(set=>{
  const items=lib.items.filter(i=>i.setId===set.id).sort((a,b)=>a.order-b.order), groups=new Map();
  if(set.courseDefinition)return {...set,sections:set.courseDefinition.sections.map(s=>({id:JSON.stringify([set.id,s.id]),setId:set.id,title:s.title,items:s.ideas.map(idea=>items.find(item=>item.id===idea.id)).filter(Boolean)})).filter(s=>s.items.length)};
  for(const s of set.courseDefinition?.sections||[])groups.set(s.id,{id:JSON.stringify([set.id,s.id]),setId:set.id,title:s.title,items:[]});
  for(const i of items){const c=content(i),key=c.sectionId||c.section||'My notes';if(!groups.has(key))groups.set(key,{id:JSON.stringify([set.id,key]),setId:set.id,title:c.section||'My notes',items:[]});groups.get(key).items.push(i);}
  for(const s of set.courseDefinition?.sections||[]){const order=s.ideas.map(i=>i.id);groups.get(s.id).items.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));}
  return {...set,sections:[...groups.values()].filter(s=>s.items.length)};
 });
}
const courseTitle=value=>String(value??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('en').trim().replace(/\s+/g,' ');
export function courseShelf(lib,{query='',favoritesOnly=false}={}){
 const title=courseTitle(query);
 return sections(lib).filter(course=>(!favoritesOnly||course.favorite===true)&&courseTitle(course.title).includes(title));
}
export function findSection(lib,id){return sections(lib).flatMap(m=>m.sections).find(s=>s.id===id);}
export function extraFor(item){
  const c=content(item);
  if(c.practice)return c.practice;
  if(c.courseSchema)return null;
  const guided=guidedCard(c);
  if(guided?.extra)return guided.extra;
  if(c.revision!==1||c.changeReason!=='Sam authorized personal prototype using these 24 items on November 24, 2026. Not expert reviewed.')return null;
  if(item.id==='DCF-01')return {kind:'sequence',question:'Order this simplified dependency chain. Real workstreams overlap; this is not a universal construction programme.',steps:['Define needs and test feasibility','Develop and coordinate the design','Procure and construct','Verify performance and hand over for operation']};
  if(item.id==='DCF-09')return {kind:'match',question:'Match each power system to its role in the source-linked explanation.',pairs:[['UPS','Bridges a short interruption while continuity is maintained'],['Generator','Supports a longer loss of normal power after starting']]};
  if(item.id==='DCF-14')return {kind:'match',question:'Match the document to its purpose.',pairs:[['Owner’s project requirements','Needed outcomes and acceptance criteria'],['Basis of design','Technical approach used to meet those requirements']]};
  if(item.id==='DCF-08')return {kind:'match',question:'Match each site feature to the question it helps answer.',pairs:[['Water access','Could the planned cooling approach work here?'],['Fiber access','Can the site meet its network connectivity needs?']]};
  if(item.id==='DCF-18')return {kind:'sequence',question:'Arrange the equipment submittal process.',steps:['Prepare the proposed equipment details','Review the proposal against the project documents','Proceed with fabrication after the required approvals']};
  if(item.id==='DCF-22')return {kind:'match',question:'Match each check to the evidence it provides.',pairs:[['Component check','An individual piece of equipment functions'],['Integrated test','Systems work together under the agreed conditions']]};
  return null;
}
export function lessonPlan(section,onlyIds,mode='learn'){
  const items=onlyIds?section.items.filter(i=>onlyIds.includes(i.id)):section.items;
  const step=(i,kind)=>({id:`${i.id}:${content(i).revision}:${kind}`,itemId:i.id,revision:content(i).revision,kind});
  if(mode==='quick')return items.map(i=>step(i,'recall'));
  const guided=items.flatMap(i=>{
    const activities=[step(i,'read')];
    if(lessonContent(content(i)).choice)activities.push(step(i,'choice'));
    const exercise=extraFor(i);
    if(exercise && exercise.kind!=='cloze')activities.push(step(i,'exercise'));
    return activities;
  });
  const gaps=items.filter(i=>extraFor(i)?.kind==='cloze').map(i=>step(i,'exercise'));
  return [...guided,...gaps,...items.map(i=>step(i,'recall'))];
}
export function sessionCurrent(lib,s){
  const section=findSection(lib,s.sectionId);
  return !!section&&s.plan.every(step=>section.items.some(i=>i.id===step.itemId&&content(i).revision===step.revision));
}
// A completed round remains historical evidence when its section grows. Only
// current activities absent from completed learning plans need a new lesson.
// Skipped checks stay in relearning rather than restarting the whole course.
export function remainingLearningItems(lib,section){
 const finished=new Set((lib.lessonSessions||[]).filter(r=>r.mode==='learn'&&r.completedAt).flatMap(r=>r.plan.map(step=>step.id)));
 return section.items.filter(item=>lessonPlan({items:[item]}).some(step=>!finished.has(step.id))).map(item=>item.id);
}
// Owner-wide acceptance order is independent of round creation and wall-clock ties.
// Legacy results use timestamps; an unknowable exact tie conservatively keeps a
// miss/skip, followed by stable session ID and activity position for determinism.
function observationOrder(a,b){
 const order=(a.r.acceptedSeq??-1)-(b.r.acceptedSeq??-1);if(order)return order;
 const timestamp=+new Date(a.r.at)-+new Date(b.r.at);if(timestamp)return timestamp;
 const weak=r=>['review','skipped'].includes(r.outcome)?1:0;
 return weak(a.r)-weak(b.r)||(a.sessionId<b.sessionId?-1:a.sessionId>b.sessionId?1:0)||a.index-b.index;
}
export function sectionEvidence(lib,section){
 const plan=lessonPlan(section),valid=new Set(plan.map(s=>s.id)),covered=new Set(),recall=new Map(),latestStep=new Map(),latestCheck=new Map();
 // IDs include the idea revision and activity kind. Unchanged ideas keep their
 // evidence when an author moves them; other ideas/revisions cannot inherit it.
 const observations=(lib.lessonSessions||[]).flatMap(s=>s.results.map((r,index)=>({r,sessionId:s.id,index}))).filter(o=>valid.has(o.r.stepId)).sort(observationOrder);
 for(const {r}of observations){
  latestStep.set(r.stepId,r);if(r.outcome!=='skipped')covered.add(r.stepId);
  if(r.kind==='recall')recall.set(r.itemId,r);
  if(r.kind!=='read'||r.outcome==='skipped')latestCheck.set(r.itemId,r);
 }
 const weak=[...new Set([...recall.values(),...latestCheck.values()].filter(r=>['review','skipped'].includes(r.outcome)).map(r=>r.itemId).concat([...latestStep.values()].filter(r=>r.outcome==='skipped').map(r=>r.itemId)))];
 return {covered:covered.size,total:plan.length,percent:plan.length?Math.round(covered.size*100/plan.length):0,recalled:[...recall.values()].filter(r=>r.outcome==='matched').length,recallTotal:section.items.length,weak};
}
export function sectionGoal(section){
 const starter=section.items.every(i=>content(i).revision===1&&content(i).changeReason==='Sam authorized personal prototype using these 24 items on November 24, 2026. Not expert reviewed.');
 const goals={'DCF-01':'Order the project stages and explain a dependency.','DCF-05':'Assess site suitability and distinguish proximity to power from readiness.','DCF-09':'Distinguish power, cooling and control roles and explain an interface.','DCF-13':'Map responsibilities and distinguish owner requirements from design decisions.','DCF-17':'Explain submittal review and when an authorized change is needed.','DCF-21':'Distinguish component tests from integrated verification and identify handover evidence.'};
 return starter&&goals[section.items[0]?.id]||'Explain the section’s ideas in your own words and check them against the saved references.';
}
export function selfCheckPoints(step,c,exercise){
 return step.kind==='exercise'&&exercise?.kind==='cloze' ? ['I supplied the missing word or phrase before checking.'] : c.required_points;
}
export function gradeLesson(step,c,input){
  if(input.skip===true)return {outcome:'skipped'};
  if(step.kind==='read')return {outcome:'read'};
  if(step.kind==='choice'){
    const option=c.choice?.options.find(o=>o.id===input.optionId);
    if(!option)throw new Error('Choose an answer before checking.');
    return {outcome:option.correct?'matched':'review',optionId:option.id};
  }
  if(step.kind==='exercise'&&['sequence','match'].includes(input.exercise?.kind)){
    const ex=input.exercise,size=ex.kind==='sequence'?ex.steps.length:ex.pairs.length;
    if(!Array.isArray(input.selection)||input.selection.length!==size||(ex.kind==='sequence'&&new Set(input.selection).size!==size)||input.selection.some(n=>!Number.isInteger(n)||n<0||n>=size))throw new Error('Complete the answer before checking.');
    return {outcome:input.selection.every((n,i)=>n===i)?'matched':'review',selection:[...input.selection]};
  }
  // Attempted prose never leaves the device; open answers use an explicit rubric self-check.
  if(!['Again','Hard','Good','Easy'].includes(input.rating)||!Array.isArray(input.missed)||input.missed.some(n=>!Number.isInteger(n)||n<0||n>=selfCheckPoints(step,c,input.exercise).length))throw new Error('Compare your response with every required idea before checking.');
  if(input.rating!=='Again'&&(input.missed.length||input.method==='unknown'))throw new Error('Missing ideas or no answer must be marked Again.');
  if(!['typed','aloud','unknown'].includes(input.method))throw new Error('Choose how you attempted the answer.');
  return {outcome:input.rating==='Again'?'review':'matched',rating:input.rating,missed:[...new Set(input.missed)],method:input.method};
}
