import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createApp} from '../server.mjs';
import {captureData} from '../scripts/capture-data.mjs';
import {prepareRecovery} from '../scripts/prepare-recovery.mjs';
import {publishCourse} from '../lib/courses.mjs';
import {seedLibrary} from '../lib/domain.mjs';
import {spanishStarterSupport} from '../public/spanish-a1-support.js';
import {sections,lessonPlan} from '../public/sections.js';
import {DEFAULT_SUBJECTS,SPECIFIC_SUBJECTS} from '../public/course-schema.js';
import {writtenSteps} from '../public/section-screens.js';
import {openStore,initializeLearningTracks} from '../lib/storage.mjs';

const course=JSON.parse(readFileSync(new URL('../content/petroleum-trade-fundamentals/course.json',import.meta.url)));

test('all A1 recall translations bind to the reviewed learning revision and reject stale help',()=>{
  const definition=JSON.parse(readFileSync(new URL('../content/spanish-first-conversations/course.json',import.meta.url)));
  const now='2026-12-12T17:00:00Z';
  const {library}=publishCourse(seedLibrary(now),definition,now,undefined,{allowInitialVersion:true});
  let ideas=0,pairs=0;
  for(const item of library.items.filter(item=>item.setId===definition.id)){
    const revision=item.revisions.at(-1);
    const support=spanishStarterSupport(definition.id,item.id,revision);
    assert(support?.spanishRecall,item.id);
    if(support.englishRows){
      assert.equal(support.englishRows.length,revision.practice.pairs.length);
      const changed=structuredClone(revision);
      changed.practice.pairs[0][1]='Corrected pairing';
      assert.equal(spanishStarterSupport(definition.id,item.id,changed),null);
      pairs+=support.englishRows.length;
    }
    assert.equal(spanishStarterSupport(definition.id,item.id,{...revision,required_points:['Corrected requirement']}),null);
    ideas++;
  }
  assert.equal(ideas,36);
  assert.equal(pairs,6);
});

test('a neutral course imports, invites a fresh copy, and isolates learner data and account updates',async()=>{
  const dataDir=mkdtempSync(join(tmpdir(),'learnloop-personal-tracks-'));
  let clock=Date.parse('2026-12-12T17:00:00Z');
  const app=await createApp({dataDir,time:()=>clock});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+app.server.address().port;
  async function call(path,cookie,body){
    const response=await fetch(origin+path,{method:body===undefined?'GET':'POST',
      headers:{...(cookie?{cookie}:{}),...(body===undefined?{}:{origin,'content-type':'application/json'})},
      ...(body===undefined?{}:{body:JSON.stringify(body)})});
    return {status:response.status,body:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
  }
  try{
    assert(!/saybolt|core lab|global account director/i.test(JSON.stringify(course)));
    const sender=await call('/api/session',null,{});
    const recipient=await call('/api/session',null,{createName:'Fictional recipient'});
    const other=await call('/api/session',null,{createName:'Fictional outsider'});
    const own=sender.body.library.ownerId,receiver=recipient.body.library.ownerId;
    const outsider=other.body.library.ownerId;
    const rename=await call('/api/account/name',sender.cookie,{ownerId:own,name:'A test name',expectedName:sender.body.profile.name});
    assert.equal(rename.body.profile.name,'A test name');
    assert.equal((await call('/api/account/name',recipient.cookie,{ownerId:own,name:'Wrong account'})).status,409);
    assert.equal((await call('/api/account/name',sender.cookie,{ownerId:own,name:'Old editor',expectedName:sender.body.profile.name})).status,409);
    const prep=await call('/api/courses/preview',sender.cookie,{definition:course});
    assert.equal(prep.status,200,JSON.stringify(prep.body));
    const saved=await call('/api/courses/publish',sender.cookie,{...prep.body,definition:course,confirmation:'PUBLISH'});
    assert.equal(saved.status,200,JSON.stringify(saved.body));
    assert.deepEqual(saved.body.library.sets.find(s=>s.id===course.id).courseDefinition.sections.map(section=>section.ideas.length),[3,3,4,2,2,3]);
    const invite=(client,ownerId,action,extra={})=>call('/api/course-invites',client.cookie,{ownerId,action,...extra});
    const create=()=>invite(sender,own,'create',{courseId:course.id,confirm:'SHARE_COPY'});
    assert.equal((await call('/api/course-invites',null)).status,401);
    assert.equal((await invite(recipient,receiver,'create',{courseId:course.id,confirm:'SHARE_COPY'})).status,404);
    const expired=(await create()).body.invite;
    clock+=8*86400000;
    assert.equal((await invite(recipient,receiver,'preview',{code:expired.code})).status,404);
    const revoked=(await create()).body.invite;
    assert.equal((await invite(other,outsider,'revoke',{id:revoked.id})).status,404);
    assert.equal((await invite(sender,own,'revoke',{id:revoked.id})).status,200);
    assert.equal((await invite(recipient,receiver,'preview',{code:revoked.code})).status,404);
    const fresh=(await create()).body.invite;
    const path='/api/course-invites?ownerId='+encodeURIComponent(own);
    assert.equal((await call(path,recipient.cookie)).status,409);
    const listing=(await call(path,sender.cookie)).body.invites;
    assert(!JSON.stringify(listing).includes(fresh.code));
    const preview=await invite(recipient,receiver,'preview',{code:fresh.code});
    assert.equal(preview.body.preview.title,course.title);
    assert.equal((await invite(recipient,receiver,'accept',{code:fresh.code,id:'unreviewed',confirm:'ADD_COPY'})).status,409);
    const accepted=await invite(recipient,receiver,'accept',{code:fresh.code,id:fresh.id,confirm:'ADD_COPY'});
    assert.equal(accepted.status,200,JSON.stringify(accepted.body));
    assert.notEqual(accepted.body.courseId,course.id);
    assert.equal(accepted.body.library.events.length,0);
    assert.equal(accepted.body.library.sets.find(s=>s.id===accepted.body.courseId).subjectId,'petroleum-trade');
    assert.equal((await invite(other,outsider,'preview',{code:fresh.code})).status,404);
    assert.equal((await invite(recipient,receiver,'preview',{code:fresh.code})).body.preview.courseId,accepted.body.courseId);
    assert.equal((await invite(recipient,receiver,'create',{courseId:accepted.body.courseId,confirm:'SHARE_COPY'})).status,404);
    assert.deepEqual((await call('/api/state',sender.cookie)).body.library,saved.body.library);
    const keep=(await create()).body.invite;
    const cancel=(await create()).body.invite;
    assert.notEqual(keep.reference,cancel.reference);
    assert.equal((await invite(other,outsider,'preview',{code:cancel.code})).body.preview.id,cancel.id);
    const renamed={...course,version:2,title:'Fictional course title after sharing'};
    const revisionPreview=await call('/api/courses/preview',sender.cookie,{definition:renamed});
    const revision=await call('/api/courses/publish',sender.cookie,{...revisionPreview.body,definition:renamed,confirmation:'PUBLISH'});
    assert.equal(revision.status,200);
    const pending=(await call(path,sender.cookie)).body.invites;
    assert.equal(pending.find(i=>i.id===keep.id).title,course.title);
    assert.equal(pending.find(i=>i.id===keep.id).version,1);
    assert.equal(pending.find(i=>i.id===cancel.id).reference,cancel.reference);
    assert.equal((await invite(sender,own,'revoke',{id:cancel.id})).status,200);
    assert.equal((await invite(other,outsider,'accept',{code:cancel.code,id:cancel.id,confirm:'ADD_COPY'})).status,404);
    assert.equal((await invite(other,outsider,'preview',{code:keep.code})).body.preview.title,course.title);
    const db=new DatabaseSync(join(dataDir,'learnloop.sqlite'),{readOnly:true});
    try{
      assert(!db.prepare('SELECT token_hash FROM private_course_invites').all().some(row=>row.token_hash===fresh.code));
      assert.equal(db.prepare('SELECT snapshot_json FROM private_course_invites WHERE id=?').get(fresh.id).snapshot_json,'{}');
    }finally{db.close();}
    const capture=await captureData({source:join(dataDir,'learnloop.sqlite'),destination:join(dataDir,'captures'),releaseSha:'a'.repeat(40)});
    const restored=join(dataDir,'restored');
    const receipt=await prepareRecovery({source:join(capture.directory,'learnloop.sqlite'),destination:restored,sha256:capture.files[0].sha256});
    assert.equal(receipt.cleared.sessions,3);
    const recovered=await openStore(restored);
    try{
      assert.deepEqual(recovered.get(receiver),accepted.body.library);
      assert.equal(recovered.db.prepare('SELECT accepted_course_id FROM private_course_invites WHERE id=?').get(fresh.id).accepted_course_id,accepted.body.courseId);
      assert(recovered.browseGroups().some(group=>group.subjects.includes('petroleum-trade')));
    }finally{recovered.close();}
  }finally{await new Promise(resolve=>app.server.close(resolve));}
});

test('moving a specific subject to a different browse group survives reopening and leaves course data intact',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'learnloop-subject-group-'));
  const store=await openStore(dir);
  initializeLearningTracks(store);
  const baseline=store.get('local-owner');
  try{
    store.db.prepare('INSERT INTO subject_browse_groups VALUES(?,?)').run('petroleum','Petroleum');
    store.db.prepare('UPDATE subject_browse_membership SET group_id=? WHERE subject_id=?').run('petroleum','petroleum-trade');
    assert.deepEqual(store.browseGroups().find(g=>g.id==='petroleum').subjects,['petroleum-trade']);
  }finally{store.close();}
  const reopened=await openStore(dir);
  initializeLearningTracks(reopened);
  try{
    assert.equal(reopened.subjects().find(s=>s.id==='petroleum-trade').label,'Petroleum Trade & Inspection');
    assert.deepEqual(reopened.browseGroups().find(g=>g.id==='petroleum').subjects,['petroleum-trade']);
    assert.deepEqual(reopened.get('local-owner'),baseline);
  }finally{reopened.close();}
});


test('each starter section provides guided feedback before recall',()=>{
  const now='2026-12-12T17:00:00Z';
  for(const [folder,expected] of [
    ['spanish-practical-exchanges',9],
    ['data-center-delivery-and-operations',6],
    ['petroleum-trade-fundamentals',6]
  ]){
    const definition=JSON.parse(readFileSync(new URL('../content/'+folder+'/course.json',import.meta.url)));
    const {library}=publishCourse(seedLibrary(now),definition,now,[...DEFAULT_SUBJECTS,...SPECIFIC_SUBJECTS]);
    const enrolled=sections(library).find(set=>set.id===definition.id);
    let choices=0,written=0,questions=0;
    for(const section of enrolled.sections){
      const plan=lessonPlan(section);
      const firstRecall=plan.findIndex(step=>step.kind==='recall');
      const guides=plan.slice(0,firstRecall).filter(step=>step.kind==='choice');
      assert(guides.length,section.title);
      for(const step of guides){
        const options=section.items.find(item=>item.id===step.itemId).revisions.at(-1).choice.options;
        assert.equal(options.filter(option=>option.correct).length,1);
        assert(options.every(option=>option.feedback));
      }
      choices+=guides.length;
      written+=writtenSteps(library,{plan}).size;
      questions+=plan.filter(step=>step.kind!=='read').length;
    }
    assert.equal(choices,expected);
    if(folder==='spanish-practical-exchanges'){
      assert.equal(written,3);
      assert.equal(questions,21);
    }
  }
});
