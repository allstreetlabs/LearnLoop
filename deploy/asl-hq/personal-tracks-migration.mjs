// Attended upgrade worker. Runs as the LearnLoop data owner using the reviewed application package.
import {DatabaseSync,backup} from 'node:sqlite';
import {lstatSync,mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {isAbsolute,join,relative,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export async function migrate({mode,releaseDir,dataDir,expected}){
  assert(['preview','apply'].includes(mode)&&isAbsolute(releaseDir)&&isAbsolute(dataDir));
  releaseDir=realpathSync(releaseDir);
  dataDir=realpathSync(dataDir);
  const distance=relative(releaseDir,dataDir);
  assert(distance==='..'||distance.startsWith('..'+sep)||isAbsolute(distance),'Data must be outside the release.');
  const file=join(dataDir,'learnloop.sqlite');
  const stat=lstatSync(file);
  assert(stat.isFile()&&!stat.isSymbolicLink()&&stat.nlink===1&&(!process.getuid||stat.uid===process.getuid()),'Use the existing data-owner SQLite file.');
  const load=path=>import(pathToFileURL(join(releaseDir,path)));
  const {snapshot,fingerprint,canonical}=await load('deploy/asl-hq/official-catalog-migration.mjs');
  const {initializeLearningTracks}=await load('lib/storage.mjs');
  const {initCourseInvites}=await load('lib/course-invites.mjs');
  const {DEFAULT_SUBJECTS,SPECIFIC_SUBJECTS,INITIAL_BROWSE_GROUPS}=await load('public/course-schema.js');
  const added=['private_course_invites','subject_browse_groups','subject_browse_membership'];
  const expectEqual=(a,b)=>assert(canonical(a)===canonical(b),'Unexpected rows or schema outside the migration.');
  const byId=(a,b)=>a.id.localeCompare(b.id,'en');
  const verify=db=>{
    assert.equal(db.prepare('PRAGMA user_version').get().user_version,2);
    assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
  };
  let source,db,scratch;
  try{
    if(mode==='preview'){
      source=new DatabaseSync(file,{readOnly:true});
      scratch=mkdtempSync(join(dataDir,'.tracks-preview-'));
      await backup(source,join(scratch,'learnloop.sqlite'));
      source.close();source=undefined;
    }
    db=new DatabaseSync(scratch?join(scratch,'learnloop.sqlite'):file);
    db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE');
    try{
      verify(db);
      const before=snapshot(db),prior=fingerprint(before);
      if(mode==='apply')assert.equal(prior,expected,'Data changed after preview.');
      assert(before.rows.users?.length&&before.rows.public_course_catalog?.length&&before.rows.curated_course_revisions?.length,'Unknown prior deployment schema.');
      assert(DEFAULT_SUBJECTS.every(s=>before.rows.subject_registry?.some(row=>row.id===s.id)),'Default subjects need inspection.');
      assert(!SPECIFIC_SUBJECTS.some(s=>before.rows.subject_registry.some(row=>row.id===s.id)),'A subject ID is already in use.');
      assert(added.every(name=>!before.rows[name]),'Personal tracks schema is already present.');
      // The outer transaction owns the lock and checks the whole data set before committing.
      initializeLearningTracks({db,transaction:fn=>fn()});
      initCourseInvites(db);
      const after=snapshot(db);
      expectEqual(after.schema.filter(o=>!added.includes(o.name)),before.schema);
      expectEqual(after.schema.filter(o=>added.includes(o.name)).map(o=>[o.type,o.name]).sort(),added.map(name=>['table',name]).sort());
      for(const [name,rows] of Object.entries(before.rows)){
        if(name!=='subject_registry')expectEqual(after.rows[name],rows);
      }
      expectEqual([...after.rows.subject_registry].sort(byId),[...before.rows.subject_registry,
        ...SPECIFIC_SUBJECTS.map(({id,label})=>({id,label,active:1}))].sort(byId));
      expectEqual([...after.rows.subject_browse_groups].sort(byId),INITIAL_BROWSE_GROUPS.map(({id,label})=>({id,label})).sort(byId));
      const bySubject=(a,b)=>a.subject_id.localeCompare(b.subject_id,'en');
      expectEqual([...after.rows.subject_browse_membership].sort(bySubject),INITIAL_BROWSE_GROUPS
        .flatMap(group=>group.subjects.map(subject_id=>({subject_id,group_id:group.id}))).sort(bySubject));
      expectEqual(after.rows.private_course_invites,[]);
      verify(db);
      db.exec('COMMIT');
      return {schema:'learnloop.personal-tracks-migration/1',mode,beforeFingerprint:prior,afterFingerprint:fingerprint(after),
        newItems:0,ownerRows:before.rows.users.length,subjectRows:after.rows.subject_registry.length,
        groupRows:after.rows.subject_browse_groups.length,memberRows:after.rows.subject_browse_membership.length,inviteRows:0};
    }catch(error){db.exec('ROLLBACK');throw error;}
  }finally{
    db?.close();source?.close();
    if(scratch)rmSync(scratch,{recursive:true});
  }
}

if(process.argv[1]==='-'||import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const [mode,releaseDir,dataDir,expected]=process.argv.slice(2);
  try{console.log(JSON.stringify(await migrate({mode,releaseDir,dataDir,expected})));}
  catch(error){console.error(JSON.stringify({status:'migration-refused',category:error.name}));process.exitCode=1;}
}
