// Explicit operator CLI; there is no user-facing subject mutation endpoint.
import {parseArgs} from 'node:util';
import {isAbsolute} from 'node:path';
import {openStore,initializeLearningTracks} from '../lib/storage.mjs';
const {values:v}=parseArgs({options:{'data-dir':{type:'string'},action:{type:'string',default:'list'},id:{type:'string'},label:{type:'string'},group:{type:'string'}}});
if(!v['data-dir']||!isAbsolute(v['data-dir']))throw new Error('Choose an absolute data directory. Never point local review at a learner database.');
const store=await openStore(v['data-dir']);
try{
 if(v.action==='suggestions'){
  console.log(JSON.stringify({suggestions:store.profiles().flatMap(p=>(store.get(p.id).subjectSuggestions||[]).map(s=>({ownerId:p.id,...s})))}));
 }else if(['add-group','rename-group','move-subject'].includes(v.action)){
  initializeLearningTracks(store);
  const identifier=id=>/^[a-z][a-z0-9-]{0,49}$/.test(id||'');
  if(!identifier(v.id))throw new Error('Choose a stable group or subject ID.');
  store.transaction(()=>{
   if(v.action==='move-subject'){
    if(!store.subjects().some(s=>s.id===v.id))throw new Error('Unknown subject.');
    if(v.group!==undefined&&!store.browseGroups().some(g=>g.id===v.group))throw new Error('Unknown browse group.');
    store.db.prepare(`INSERT INTO subject_browse_membership VALUES(?,?)
      ON CONFLICT(subject_id) DO UPDATE SET group_id=excluded.group_id`).run(v.id,v.group??null);
   }else{
    const label=v.label?.trim();
    if(!label||label.length>80)throw new Error('Use a browse group label of 1–80 characters.');
    if(v.action==='add-group')store.db.prepare('INSERT INTO subject_browse_groups VALUES(?,?)').run(v.id,label);
    else if(!store.db.prepare('UPDATE subject_browse_groups SET label=? WHERE id=?').run(label,v.id).changes)throw new Error('Unknown browse group.');
   }
  });
  console.log(JSON.stringify({subjects:store.subjects(),browseGroups:store.browseGroups()}));
 }else{
 if(v.action!=='list'){
  if(!['add','rename','archive'].includes(v.action)||!/^[a-z][a-z0-9-]{0,49}$/.test(v.id||''))throw new Error('Use add, rename or archive with a stable subject id.');
  if(v.action!=='archive'&&(!v.label?.trim()||v.label.length>80))throw new Error('Use a subject label of1–80characters.');
  store.transaction(()=>{
   const exists=store.subjects().some(s=>s.id===v.id);
   if(v.action!=='archive'&&store.subjects().some(s=>s.id!==v.id&&s.label.toLowerCase()===v.label.trim().toLowerCase()))throw new Error('A subject with this label already exists.');
   if(v.action==='add'){if(exists)throw new Error('Subject already exists.');store.db.prepare('INSERT INTO subject_registry VALUES(?,?,1)').run(v.id,v.label.trim());}
   else{if(!exists)throw new Error('Subject not found.');if(v.action==='archive'){if(v.id==='other')throw new Error('Keep the Other fallback available.');store.db.prepare('UPDATE subject_registry SET active=0 WHERE id=?').run(v.id);}else store.db.prepare('UPDATE subject_registry SET label=? WHERE id=?').run(v.label.trim(),v.id);}
  });
 }
 console.log(JSON.stringify({subjects:store.subjects(),browseGroups:store.browseGroups()}));
 }
}finally{store.close();}
