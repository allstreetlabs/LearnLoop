import {createHash,randomBytes,randomUUID} from 'node:crypto';
import {Problem} from './domain.mjs';
import {checkedCourse,publishCourse} from './courses.mjs';

const lifetime = 7 * 24 * 60 * 60 * 1000;
const tokenHash = code => createHash('sha256').update(code).digest('hex');
const reference = id => id.replaceAll('-','').slice(0,12).toUpperCase();

export function initCourseInvites(db){
  db.exec(`CREATE TABLE IF NOT EXISTS private_course_invites(
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    sender_id TEXT NOT NULL REFERENCES users(id),
    source_course_id TEXT NOT NULL,
    snapshot_json TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1)),
    accepted_by TEXT REFERENCES users(id),
    accepted_course_id TEXT
  )`);
}

export function listCourseInvites(db,ownerId,now){
  return db.prepare(`
    SELECT id, source_course_id AS courseId, expires_at AS expiresAt,
           json_extract(snapshot_json,'$.title') AS title,
           json_extract(snapshot_json,'$.version') AS version
    FROM private_course_invites
    WHERE sender_id=? AND expires_at>? AND revoked=0 AND accepted_by IS NULL
    ORDER BY expires_at DESC
  `).all(ownerId,now).map(row=>({...row,reference:reference(row.id)}));
}

export function createCourseInvite(store,ownerId,input,now){
  const {db}=store;
  const set=store.get(ownerId).sets.find(s=>s.id===input.courseId);
  if(!set?.courseDefinition||set.publisher!=='private'||set.sharedCopy||db.prepare('SELECT 1 FROM public_course_catalog WHERE id=?').get(set.id)){
    throw new Problem('Choose a course you own in your private library.',404);
  }
  if(input.confirm!=='SHARE_COPY')throw new Problem('Confirm that the recipient keeps an accepted copy.');
  if(listCourseInvites(db,ownerId,now).length>=20)throw new Problem('Keep at most 20 open invitations.');
  const definition=checkedCourse(set.courseDefinition,{subjects:store.subjects()});
  db.prepare("UPDATE private_course_invites SET revoked=1,snapshot_json='{}' WHERE sender_id=? AND expires_at<=? AND accepted_by IS NULL AND revoked=0").run(ownerId,now);
  const id=randomUUID(),code=randomBytes(24).toString('base64url'),expiresAt=now+lifetime;
  db.prepare('INSERT INTO private_course_invites(id,token_hash,sender_id,source_course_id,snapshot_json,expires_at) VALUES(?,?,?,?,?,?)')
    .run(id,tokenHash(code),ownerId,set.id,JSON.stringify(definition),expiresAt);
  return {id,code,expiresAt,title:definition.title,version:definition.version,reference:reference(id)};
}

export function revokeCourseInvite(db,ownerId,id,now){
  const result=db.prepare(`
    UPDATE private_course_invites SET revoked=1,snapshot_json='{}'
    WHERE id=? AND sender_id=? AND expires_at>? AND revoked=0 AND accepted_by IS NULL
  `).run(typeof id==='string'?id:'',ownerId,now);
  if(!result.changes)throw new Problem('That pending invitation is no longer available.',404);
}

function findInvite(db,ownerId,code,now){
  if(typeof code!=='string'||!/^[A-Za-z0-9_-]{32}$/.test(code.trim()))throw new Problem('Enter the full invitation code.');
  const row=db.prepare('SELECT * FROM private_course_invites WHERE token_hash=?').get(tokenHash(code.trim()));
  if(!row||row.revoked||row.sender_id===ownerId||(row.accepted_by?row.accepted_by!==ownerId:row.expires_at<=now)){
    throw new Problem('This invitation is no longer available to this account.',404);
  }
  return row;
}

export function previewCourseInvite(db,ownerId,code,now){
  const row=findInvite(db,ownerId,code,now);
  if(row.accepted_course_id)return {alreadyAccepted:true,courseId:row.accepted_course_id};
  const def=JSON.parse(row.snapshot_json);
  return {id:row.id,title:def.title,description:def.description,version:def.version,sections:def.sections.length,expiresAt:row.expires_at};
}

export function acceptCourseInvite(store,ownerId,input,now,clock){
  const {db}=store;
  return store.transaction(()=>{
    const row=findInvite(db,ownerId,input.code,clock);
    if(row.accepted_course_id)return row.accepted_course_id;
    if(input.confirm!=='ADD_COPY'||input.id!==row.id)throw new Problem('Preview this invitation before accepting it.',409);
    const definition=JSON.parse(row.snapshot_json);
    const subject=store.subjects().find(s=>s.id===definition.subjectId&&s.active);
    const copy={...definition,id:randomUUID(),version:1,subjectId:subject?.id||'other',
      sections:definition.sections.map(section=>({...section,ideas:section.ideas.map(idea=>({...idea,id:randomUUID()}))}))};
    const result=publishCourse(store.get(ownerId),copy,now,store.subjects());
    result.library.sets.find(s=>s.id===copy.id).sharedCopy=true;
    store.put(result.library);
    db.prepare("UPDATE private_course_invites SET accepted_by=?, accepted_course_id=?,snapshot_json='{}' WHERE id=?")
      .run(ownerId,copy.id,row.id);
    return copy.id;
  });
}
