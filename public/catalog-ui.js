const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(text,attrs='',primary=false)=>`<button type="button" ${primary?'class="primary"':''} ${attrs}>${text}</button>`;
const count=(n,singular,plural=singular+'s')=>`${n} ${n===1?singular:plural}`;
export const catalogMatches=(course,query='',subjectId='')=>(!subjectId||course.subjectId===subjectId)&&(!query||(`${course.title} ${course.description}`).toLowerCase().includes(query.toLowerCase()));
export function catalogScreen(state,subjects){
 const {courses=[],query='',subjectId='',preview,selectedId}=state;
 const list=courses.filter(c=>catalogMatches(c,query,subjectId));
 const selected=preview?.course;
 const confirm=selected&&selected.id===selectedId&&catalogMatches(selected,query,subjectId)&&list.some(c=>c.id===selected.id)?`<article class="card catalog-confirm">
  <h2 id="catalog-preview-heading" tabindex="-1">${e(selected.title)} · ${preview.summary.duplicate?'Already in your library':selected.status==='update'?'Review update':'Review course'}</h2>
  <p>${e(selected.subjectLabel)} · Version ${selected.version} · ${count(selected.sections,'section')} · ${count(selected.ideas,'idea')}</p>
  <p>${e(selected.description)}</p>
  <p>${preview.summary.added} new · ${preview.summary.changed} corrected · ${preview.summary.unchanged} unchanged ideas</p>
  <p>${preview.summary.changed?'Corrected ideas restart learning; earlier answers, events and revisions stay in history. ':''}Unchanged ideas keep their schedule and progress. Nothing changes until you confirm.</p>
  ${preview.summary.duplicate?b('Open saved course',`data-catalog-open="${e(selected.id)}"`,true):b(selected.status==='update'?'Confirm update':'Add to my Library','data-catalog-action="enroll"',true)}${b('Cancel','data-catalog-action="cancel"')}
 </article>`:'';
 return `<div class="shelf"><div class="kicker">LearnLoop official collection</div><h1>Official courses</h1>
  <p>Courses published by LearnLoop administrators. Add one to your private library; progress stays yours and updates are always your choice. Personal courses are not published here.</p>
  <label for="catalog-search">Find an official course</label><input id="catalog-search" type="search" value="${e(query)}" maxlength="200">
  <label for="catalog-subject">Subject</label><select id="catalog-subject"><option value="">All subjects</option>${subjects.filter(s=>courses.some(c=>c.subjectId===s.id)).map(s=>`<option value="${e(s.id)}" ${s.id===subjectId?'selected':''}>${e(s.label)}</option>`).join('')}</select>
  ${confirm}<div aria-live="polite" class="sub">${count(list.length,'course')}</div>
  ${list.map(c=>`<article class="card course-card"><p class="sub">Official · LearnLoop published · ${e(subjects.find(s=>s.id===c.subjectId)?.label||'Other')} · v${c.version}</p><h2>${e(c.title)}</h2><p>${e(c.description)}</p><p class="sub">${count(c.sections,'section')} · ${count(c.ideas,'idea')}${c.installedVersion?' · Your version '+c.installedVersion:''}</p>
   ${c.status==='personal-conflict'?'<p>A personal course uses this identifier or has personal edits. It will not be overwritten.</p>':c.status==='added'?b('Open saved course',`data-catalog-open="${e(c.id)}"`):b(c.status==='update'?'Review update':'Preview course',`data-catalog-preview="${e(c.id)}"`,true)}</article>`).join('')||'<p>No matching official courses.</p>'}
 </div>`;
}
export function adminCatalogScreen(state){
 const {courses=[],drafts=[],subjects=[],subjectForm={},subjectLabels={},json=''}=state;
 const device=(state.deviceDrafts||[]).map(d=>`<article class="card"><h3>${e(d.definition.title||'Untitled course')}</h3><p class="sub">On this device · draft v${d.definition.version} · editing base ${d.baseVersion?'v'+d.baseVersion:'unavailable'}${d.copyLabel?' · '+e(d.copyLabel):''}</p>${d.stale?'<p>Your changes are kept. The published version has advanced; recover against the latest version before saving.</p>':''}${b(d.stale?'Recover device changes':'Resume device draft',`${d.stale?'data-catalog-recover':'data-catalog-local'}="${e(d.key)}"`)}</article>`).join('');
 const working=drafts.filter(d=>!d.publishedSnapshot);
 const recovery=state.recovery?recoveryScreen(state.recovery):'';
 return `<div class="shelf"><div class="kicker">Official collection · admin only</div><h1>Official course publishing</h1>
  <p>Save a draft for administrators, preview its activities, then publish a reviewed version to the official collection. Publishing does not alter learners’ saved libraries. Private user courses do not appear here.</p>
  ${b('Create official course','data-catalog-action="new"',true)}${recovery}
  <details data-fold="catalog-device-drafts"><summary>On this device</summary>${device||'<p>No unpublished device drafts.</p>'}</details>
  <h2>Saved drafts · Admins only</h2>${working.map(d=>`<article class="card"><h3>${e(d.definition.title||'Untitled course')}</h3><p class="sub">Saved draft · Admins only · course v${d.definition.version} · saved ${e(d.updatedAt)}</p>${b(courses.some(c=>c.id===d.id&&c.version>=d.definition.version)?'Recover saved changes':'Edit draft',`data-catalog-draft="${e(d.id)}"`)}</article>`).join('')||'<p>No unpublished saved admin drafts.</p>'}
  <details data-fold="catalog-import"><summary>Import official course JSON</summary><p>Imported content becomes an admin draft. Preview and review it before publishing. JSON cannot grant a publisher role.</p><label for="catalog-file">Course JSON file</label><input id="catalog-file" type="file" accept="application/json,.json"><label for="catalog-json">Or paste course JSON</label><textarea id="catalog-json">${e(json)}</textarea>${b('Open as admin draft','data-catalog-action="import"')}</details>
  <h2>Published official courses</h2>${courses.map(c=>`<article class="card"><h3>${e(c.title)}</h3><p class="sub">v${c.version} · ${c.active?'Visible in official collection':'Hidden from official collection'} · ${count(c.ideas,'idea')}</p>
   ${c.requiredStarter?'<p>This is a required starter. New learners must receive it; publish a reviewed next version to improve it.</p>':''}
   <div class="paired-actions">${b('Prepare next version',`data-catalog-edit="${e(c.id)}"`)}${c.requiredStarter&&c.active?b('Required starter','disabled aria-label="Required starter cannot be hidden"'):b(c.active?'Hide course':'Show course',`data-catalog-availability="${e(c.id)}"`)}</div></article>`).join('')||'<p>No published official courses yet.</p>'}
  <details data-fold="catalog-subjects"><summary>Manage main subjects</summary><p>These labels organize the app. Learners can suggest subjects but cannot create them. Archiving keeps saved courses intact.</p>
   <label for="catalog-subject-id">New subject identifier</label><input id="catalog-subject-id" maxlength="50" placeholder="science" value="${e(subjectForm.id||'')}"><label for="catalog-subject-label">New subject label</label><input id="catalog-subject-label" maxlength="80" placeholder="Science" value="${e(subjectForm.label||'')}">${b('Add subject','data-catalog-action="add-subject"')}
   ${subjects.map(s=>`<div class="catalog-subject-row"><label for="subject-label-${e(s.id)}">${e(s.id)}${s.active?'':' · archived'}</label><input id="subject-label-${e(s.id)}" maxlength="80" data-subject-label="${e(s.id)}" value="${e(subjectLabels[s.id]??s.label)}"><div class="paired-actions">${b('Rename',`data-catalog-rename="${e(s.id)}"`)}${b(s.active?'Archive':'Restore',`${s.active?'data-catalog-archive':'data-catalog-restore'}="${e(s.id)}" ${s.id==='other'?'disabled':''}`)}</div></div>`).join('')}
   <p class="sub">Other, required starter subjects and subjects with visible official courses cannot be archived.</p>
  </details></div>`;
}
function recoveryScreen(recovery){
 const {prepared,editor}=recovery;
 const text=prepared.mode==='existing'?'A saved next-version draft already exists. Open it without overwriting it; your older device changes are kept for comparison.':prepared.mode==='manual'?'The original editing baseline is unavailable. No automatic merge was attempted. Your original copy is kept; open the latest version and manually reconcile your changes.':prepared.mode==='conflict'?'Your device changes overlap newer published changes. Your original copy is kept. Open a fresh next version and reconcile the listed fields before saving.':'Your changes were compared with the recorded editing baseline and applied to the latest published version in memory. Review the recovered next-version draft before saving or publishing.';
 return `<article class="card"><h2 id="catalog-recovery-heading" tabindex="-1">Recover device changes</h2><p>${e(editor.definition.title||'Untitled course')} · draft v${prepared.originalVersion} · editing baseline ${prepared.baseVersion?'v'+prepared.baseVersion:'unavailable'} · latest published v${prepared.latestVersion}</p><p>${text}</p>${prepared.conflicts?.length?`<p>Check: ${prepared.conflicts.map(e).join(', ')}</p>`:''}${b('Export original device copy','data-catalog-action="export-recovery"')}${b(prepared.mode==='existing'?'Open saved next-version draft':['conflict','manual'].includes(prepared.mode)?'Open latest for manual reconciliation':'Open recovered next-version draft','data-catalog-action="open-recovery"',true)}${b('Keep copy and close','data-catalog-action="close-recovery"')}</article>`;
}
