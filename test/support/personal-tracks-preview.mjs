import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync} from 'node:fs';
import {isAbsolute,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createApp} from '../../server.mjs';
import {readConfig} from '../../lib/config.mjs';

export async function personalTracksFixture(testRoot,port=0){
  assert(testRoot&&isAbsolute(testRoot),'Use a dedicated absolute synthetic test directory.');
  mkdirSync(testRoot,{recursive:true});
  const dataDir=mkdtempSync(join(testRoot,'personal-tracks-preview-'));
  const app=await createApp({dataDir,config:readConfig({NODE_ENV:'development',LEARNLOOP_AUTH_MODE:'local'})});
  await new Promise((resolve,reject)=>{
    app.server.once('error',reject);
    app.server.listen(port,'127.0.0.1',()=>{
      app.server.removeListener('error',reject);
      resolve();
    });
  });
  const origin='http://127.0.0.1:'+app.server.address().port;
  try{
    const response=await fetch(origin+'/api/session',{method:'POST',headers:{origin,'content-type':'application/json'},body:'{}'});
    assert.equal(response.status,200);
    const cookie=response.headers.get('set-cookie').split(';')[0];
    const post=async(path,input)=>{
      const result=await fetch(origin+path,{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(input)});
      const json=await result.json();
      assert(result.ok,JSON.stringify(json));
      return json;
    };
    for(const dir of ['petroleum-trade-fundamentals','data-center-delivery-and-operations','spanish-practical-exchanges','spanish-first-conversations']){
      const definition=JSON.parse(readFileSync(new URL('../../content/'+dir+'/course.json',import.meta.url)));
      const preview=await post('/api/courses/preview',{definition});
      await post('/api/courses/publish',{...preview,definition,confirmation:'PUBLISH'});
    }
    return {app,dataDir,origin};
  }catch(error){
    await new Promise(resolve=>app.server.close(resolve));
    throw error;
  }
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.argv[2]||0);
  assert(Number.isInteger(port)&&port>=0&&port<=65535,'Use a valid loopback port.');
  const {origin}=await personalTracksFixture(process.env.LEARNLOOP_TEST_ROOT,port);
  console.log('Local fixture: '+origin+'/');
}
