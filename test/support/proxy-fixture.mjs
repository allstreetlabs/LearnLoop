// LOCAL FIXTURE ONLY. Never packaged or installed. No real Google requests/credentials.
import { createApp } from '../../server.mjs';
import { readConfig } from '../../lib/config.mjs';
const config=readConfig({NODE_ENV:'production',LEARNLOOP_AUTH_MODE:'google',LEARNLOOP_PUBLIC_ORIGIN:'https://learn.allstreetlabs.com',GOOGLE_CLIENT_ID:'proxy-fixture.apps.googleusercontent.com',GOOGLE_CLIENT_SECRET:'FICTIONAL_PROXY_QA',LEARNLOOP_GOOGLE_ACCOUNTS:JSON.stringify([{sub:'fixture-sub',ownerId:'local-owner'}])});
const app=await createApp({dataDir:process.env.LEARNLOOP_PROXY_TEST_DATA,config,googleProvider:{authorizationUrl:()=>'/fictional-provider',exchange:()=>{throw new Error('No provider exchange in proxy fixture');}}});
app.server.listen(0,'127.0.0.1',()=>console.log(JSON.stringify({port:app.server.address().port})));
process.on('SIGTERM',()=>app.server.close(()=>process.exit(0)));
