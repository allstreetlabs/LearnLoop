import {sections,sectionEvidence,sessionCurrent,courseShelf,remainingLearningItems} from './sections.js';
import {DEFAULT_SUBJECTS,subjectFor,browseSubjectFor} from './course-schema.js';
import {spanishStarterId} from './spanish-a1-support.js';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(label,attrs,style='')=>`<button type="button" class="${style}" ${attrs}>${label}</button>`;
export function currentCourseRound(lib,courseId,preferred){
 const course=sections(lib).find(c=>c.id===courseId);if(!course)return null;
 const rounds=(lib.lessonSessions||[]).filter(r=>course.sections.some(s=>s.id===r.sectionId)&&sessionCurrent(lib,r)&&!r.completedAt);
 return rounds.find(r=>r.id===preferred)||rounds.sort((a,b)=>Math.max(0,...b.results.map(r=>r.acceptedSeq||0))-Math.max(0,...a.results.map(r=>r.acceptedSeq||0))||new Date(b.createdAt)-new Date(a.createdAt)).at(0)||null;
}
export function courseTarget(lib,courseId,preferred){
 const course=sections(lib).find(c=>c.id===courseId);if(!course)return null;
 if(!course.sections.length)return {kind:'empty',label:'Add material'};
 const round=currentCourseRound(lib,courseId,preferred);if(round)return {kind:'resume',round,label:'Resume'};
 const totals=courseTotals(lib,course);if(totals.total>0&&totals.covered===totals.total)return {kind:'results',label:'View results'};
 const section=course.sections.find(s=>remainingLearningItems(lib,s).length);
 if(section)return {kind:'begin',section,label:(lib.lessonSessions||[]).some(r=>course.sections.some(s=>s.id===r.sectionId))?'Continue course':'Start course'};
 return {kind:'results',label:'View results'};
}
export function courseTotals(lib,c){const ev=c.sections.map(s=>sectionEvidence(lib,s));return {covered:ev.reduce((n,x)=>n+x.covered,0),total:ev.reduce((n,x)=>n+x.total,0),recalled:ev.reduce((n,x)=>n+x.recalled,0),recallTotal:ev.reduce((n,x)=>n+x.recallTotal,0)};}
export function breadcrumbs(course,subjects=DEFAULT_SUBJECTS,lib){const id=lib?browseSubjectFor(course,lib,subjects):subjectFor(course);const subject=subjects.find(s=>s.id===id);return `<div class="course-breadcrumbs">${b('Library','data-library-home','text-link')}<span>›</span>${b(e(subject?.label||'Other'),`data-library-subject="${e(subject?.id||'other')}"`,'text-link')}<span>›</span>${b(e(course.title.split(' · ')[0]),`data-library-course="${e(course.id)}"`,'text-link')}</div>`;}
function meter(t){return `<progress aria-label="Course activities covered" value="${t.covered}" max="${Math.max(t.total,1)}"></progress><p class="sub">${t.total?Math.round(t.covered*100/t.total):0}% covered · ${t.covered} of ${t.total} activities</p>`;}
function courseCardBody(lib,c,{connected=true,pending=[],subjects=DEFAULT_SUBJECTS,progress=false}={}){
 const t=courseTotals(lib,c),started=t.covered>0||(lib.lessonSessions||[]).some(r=>c.sections.some(s=>s.id===r.sectionId)),saving=pending.some(a=>a.type==='favoriteSet'&&a.setId===c.id),target=courseTarget(lib,c.id);
 return `<article class="card course-card"><div class="course-card-head"><div><p class="sub">${e(subjects.find(s=>s.id===browseSubjectFor(c,lib,subjects))?.label||'Other')} · ${c.sections.length} sections · ${c.publisher==='private'?'Private course':'Saved course'}</p>${b(e(c.title.split(' · ')[0]),`data-library-course="${e(c.id)}"`,'course-title')}</div>${b(c.favorite?'★':'☆',`data-favorite-set="${e(c.id)}" aria-pressed="${!!c.favorite}" aria-label="${e((c.favorite?'Unstar ':'Star ')+c.title)}" ${!connected||saving?'disabled':''}`,'course-star')}</div>${c.description?`<p class="sub">${e(c.description)}</p>`:''}${started?meter(t):'<p class="sub">Not started</p>'}${progress?`<p>${t.recalled} of ${t.recallTotal} ideas recalled without hints</p>`:''}<div class="paired-actions">${b((target?.label||'Start course')+' →',`data-course-resume="${e(c.id)}"`,'primary')}${b('View sections',`data-library-course="${e(c.id)}"`)}</div>${c.courseDefinition?b('Edit course',`data-builder-edit="${e(c.id)}"`,'text-link'):''}</article>`;
}
export function courseCard(lib,c,opts={}){
 let html=courseCardBody(lib,c,opts);
 if((opts.curatedCourseIds||[]).includes(c.id))html=html.replace(c.publisher==='private'?'Private course':'Saved course','LearnLoop published').replace('Edit course','Edit personal copy');
 return html;
}
export function libraryNavigation(lib,opts,row){
 const {query='',favoritesOnly=false,subjectId='',courseId='',subjects=DEFAULT_SUBJECTS,browseGroups=[]}=opts;
 const classified=c=>{
  const id=browseSubjectFor(c,lib,subjects);
  return {...c,subjectId:subjects.some(s=>s.id===id)?id:'other'};
 };
 const all=sections(lib).map(classified),course=all.find(c=>c.id===courseId);
 if(course){
  const t=courseTotals(lib,course);
  const invite=course.courseDefinition&&course.publisher==='private'&&!course.sharedCopy&&!opts.curatedCourseIds?.includes(course.id)
    ? b('Invite someone',`data-open-invites="${e(course.id)}"`,'text-link'):'';
  const welcome=course.id===spanishStarterId?b('How to practice','data-course-welcome','text-link'):'';
  return `<article class="card course-sections"><div class="kicker">${e(subjects.find(s=>s.id===subjectFor(course))?.label||'Other')}</div><h1>${e(course.title.split(' · ')[0])}</h1>${meter(t)}<p>${t.recalled} of ${t.recallTotal} ideas recalled without hints</p>${b(courseTarget(lib,course.id).label,`data-course-resume="${e(course.id)}"`,'primary')}${invite}${welcome}<h2>Sections</h2>${course.sections.map(s=>row(lib,s,courseTarget(lib,course.id).kind==='results')).join('')||'<p>Add material to create your first section.</p>'}</article>${breadcrumbs(course,subjects)}`;
 }
 const search=`<div class="browse"><label class="sr" for="course-search">Search courses</label><input type="text" role="searchbox" id="course-search" placeholder="Search all courses" maxlength="200" value="${e(query)}">${b('★ Favorites',`data-course-filter="${favoritesOnly?'all':'favorites'}" aria-pressed="${favoritesOnly}"`,'favorite-filter')}</div>`;
 const group=browseGroups.find(g=>'group:'+g.id===subjectId);
 const populated=subjects.filter(s=>all.some(c=>subjectFor(c)===s.id));
 const groupSubjects=g=>populated.filter(s=>g.subjects.includes(s.id));
 const grouped=browseGroups.filter(g=>groupSubjects(g).length>1);
 const subjectTile=s=>tile(s.label,s.id,[s.id]);
 const tile=(label,id,ids)=>{
   const count=all.filter(c=>ids.includes(subjectFor(c))).length;
   return b(`<strong>${e(label)}</strong><span>${count} ${count===1?'course':'courses'} →</span>`,`data-library-subject="${e(id)}"`,'subject-tile');
 };
 const filtered=!!query||favoritesOnly||!!subjectId&&!group;
 const list=courseShelf(lib,{query,favoritesOnly}).map(classified).filter(c=>query||favoritesOnly||!subjectId||subjectFor(c)===subjectId);
 const subject=subjects.find(s=>s.id===subjectId);
 const header=query||favoritesOnly?`<div class="course-breadcrumbs">${b('‹ Library','data-library-home','text-link')}</div><div class="kicker">Your library</div><h1>${query?'Search results':'Favorite courses'}</h1>`:subjectId?`<div class="course-breadcrumbs">${b('‹ Library','data-library-home','text-link')}</div><div class="kicker">${group?'Subjects':'Courses'}</div><h1>${e(group?.label||subject?.label||'Other')}</h1>`:'<div class="kicker">Your library</div><h1>Subjects</h1>';
 const tiles=group?groupSubjects(group).map(subjectTile).join(''):[
   ...grouped.map(g=>tile(g.label,'group:'+g.id,g.subjects)),
   ...populated.filter(s=>!grouped.some(g=>g.subjects.includes(s.id))).map(subjectTile)
 ].join('');
 const tools=`<details data-fold="library-tools"><summary>Library tools</summary>${b('Create a course','data-builder="new"','text-link')}${b('Course drafts / import JSON','data-builder="drafts"','text-link')}${b('Find an item or edit its source','data-nav="library"','text-link')}${b('Add material','data-nav="add"','text-link')}${b('Import, backup &amp; account','data-nav="data"','text-link')}<details><summary>Suggest a subject</summary><label for="subject-suggestion">Suggested subject</label><input id="subject-suggestion" maxlength="80">${b('Send suggestion','data-suggest-subject','text-link')}</details></details>`;
 return `<div class="shelf">${header}${search}${filtered?`<div role="status" class="sr">${list.length} of ${lib.sets.length} courses</div>${list.map(c=>courseCard(lib,c,opts)).join('')||'<p>No matching courses.</p>'+b('Show all courses','data-do="reset-course-shelf"','text-link')}`:`<div class="subject-grid">${tiles}</div>`}${tools}</div>`;
}
