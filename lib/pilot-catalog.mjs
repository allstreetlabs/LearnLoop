// Attended additive public course provisioning. Never a startup seed or background job.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {importContent,validateLibrary,current} from './domain.mjs';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export function loadPilotCatalog(base=new URL('../content/pilot-catalog/',import.meta.url)){
 const manifest=JSON.parse(readFileSync(new URL('manifest.json',base),'utf8'));
 if(manifest.schema!=='learnloop.pilot-catalog/1'||!Array.isArray(manifest.entries)||manifest.entries.length!==3)throw new Error('Incomplete approved three-course pilot catalog.');
 const keys=new Set();return manifest.entries.map(entry=>{
  if(!['data-center-air','cybersecurity','spanish-b1'].includes(entry.key)||keys.has(entry.key)||entry.version!==1||entry.file!==entry.key+'.json'||!/^[a-f0-9]{64}$/.test(entry.sha256))throw new Error('Unexpected pilot catalog entry.');
  keys.add(entry.key);const bytes=readFileSync(new URL(entry.file,base));if(digest(bytes)!==entry.sha256)throw new Error('Pilot catalog bytes differ from approved manifest.');
  return {...entry,pack:JSON.parse(bytes)};
 });
}
export function catalogLibraryFingerprint(libraries){return digest(JSON.stringify(libraries));}
export function addPilotCatalog(input,catalog,now=new Date().toISOString(),{record=true}={}){
 const lib=structuredClone(input);validateLibrary(lib);const receipts=lib.pilotCatalogReceipts||[];
 if(!Array.isArray(receipts)||receipts.length>100)throw new Error('Invalid pilot catalog receipts.');
 const changes=[];
 for(const entry of catalog){
  const receipt=receipts.find(r=>r.key===entry.key);
  if(receipt){if(receipt.version!==entry.version||receipt.sha256!==entry.sha256)throw new Error('Installed catalog differs; review an explicit upgrade instead.');changes.push({key:entry.key,added:0,alreadyInstalled:true});continue;}
  const before=new Set(lib.items.map(i=>i.id));const imported=importContent(lib,entry.pack,now,undefined,record);
  const sets=lib.sets.filter(s=>s.title===entry.pack.title);if(sets.length!==1)throw new Error('Ambiguous catalog set; review before provisioning.');
  const set=sets[0],itemIds=entry.pack.items.map(raw=>{
   const matches=lib.items.filter(i=>i.setId===set.id&&current(i).prompt===raw.prompt&&current(i).answer===raw.answer);
   if(matches.length!==1)throw new Error('Ambiguous catalog item; no provisioning applied.');return matches[0].id;
  });
  receipts.push({key:entry.key,version:entry.version,sha256:entry.sha256,setId:set.id,itemIds,installedAt:now});
  changes.push({key:entry.key,added:lib.items.filter(i=>!before.has(i.id)).length,alreadyInstalled:false,matchedExisting:imported.skipped});
 }
 lib.pilotCatalogReceipts=receipts;validateLibrary(lib);
 return {library:lib,changes,changed:changes.some(c=>!c.alreadyInstalled)};
}
export function provisionPilotCatalog(store,owners,catalog,{apply=false,expectedFingerprint,now=new Date().toISOString()}={}){
 if(!Array.isArray(owners)||!owners.length||owners.length>2||new Set(owners).size!==owners.length)throw new Error('Choose one or two distinct existing pilot owners.');
 return store.transaction(()=>{
  const libraries=owners.map(owner=>{const lib=store.get(owner);if(!lib)throw new Error('Unknown pilot owner; no account created.');return lib;});
  const fingerprint=catalogLibraryFingerprint(libraries);
  if(apply&&expectedFingerprint!==fingerprint)throw new Error('Library changed since preview; capture and review a fresh plan.');
  const candidates=libraries.map(lib=>addPilotCatalog(lib,catalog,now));
  if(apply)for(const c of candidates)if(c.changed)store.put(c.library);
  return {schema:'learnloop.pilot-provision/1',mode:apply?'applied':'preview',libraryFingerprint:fingerprint,profiles:candidates.map((c,index)=>({profile:index+1,changes:c.changes,itemsBefore:libraries[index].items.length,itemsAfter:c.library.items.length}))};
 });
}
