// Safe offline operator import using exactly the HTTP service's validator/publisher.
import {parseArgs} from 'node:util';
import {readFileSync} from 'node:fs';
import {isAbsolute} from 'node:path';
import {openStore} from '../lib/storage.mjs';
import {publishCourse} from '../lib/courses.mjs';
import {hash} from '../lib/domain.mjs';
const {values:v}=parseArgs({options:{'data-dir':{type:'string'},owner:{type:'string'},file:{type:'string'},apply:{type:'boolean',default:false},'expected-library-sha':{type:'string'}}});
if(!isAbsolute(v['data-dir']||'')||!v.owner||!v.file)throw new Error('Choose absolute data-dir, owner and course JSON file.');
const bytes=readFileSync(v.file);if(bytes.length>1000000)throw new Error('Use a course file under1MB.');const definition=JSON.parse(bytes);
const store=await openStore(v['data-dir']);
try{console.log(JSON.stringify(store.transaction(()=>{
 const before=store.get(v.owner);if(!before)throw new Error('Unknown library owner.');const sha=hash(before);
 if(v.apply&&sha!==v['expected-library-sha'])throw new Error('Library changed; run preview again.');
 const result=publishCourse(before,definition,new Date().toISOString(),store.subjects());if(v.apply&&!result.summary.duplicate)store.put(result.library);
 return {mode:v.apply?'applied':'preview',librarySha:sha,courseId:result.setId,summary:result.summary};
})));}finally{store.close();}
