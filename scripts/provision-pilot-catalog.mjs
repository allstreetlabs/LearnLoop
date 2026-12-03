import {DatabaseSync} from 'node:sqlite';
// Manual attended maintenance. Stop LearnLoop and capture/verify backup before --apply.
import {existsSync,realpathSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import {openStore} from '../lib/storage.mjs';
import {loadPilotCatalog,provisionPilotCatalog} from '../lib/pilot-catalog.mjs';
const args=process.argv.slice(2),options={};
for(let n=0;n<args.length;n++){const key=args[n];if(!['--data-dir','--owners','--expect-library-sha256','--apply','--service-stopped'].includes(key)||options[key]!==undefined)throw new Error('Unexpected or duplicate provisioning argument.');options[key]=['--apply','--service-stopped'].includes(key)?true:args[++n];}
const dir=options['--data-dir'];if(!dir||!isAbsolute(dir)||!existsSync(join(dir,'learnloop.sqlite'))||realpathSync(dir)!==dir)throw new Error('Choose an existing absolute private data directory; never a seed destination.');
if(options['--apply']&&(!options['--service-stopped']||!/^[a-f0-9]{64}$/.test(options['--expect-library-sha256']||'')))throw new Error('Apply requires stopped-service attestation, backup and matching preview fingerprint.');
const owners=(options['--owners']||'').split(',').filter(Boolean),catalog=loadPilotCatalog();
const check=new DatabaseSync(join(dir,'learnloop.sqlite'),{readOnly:true});
try{if(check.prepare('PRAGMA user_version').get().user_version!==2||owners.length<1||owners.length>2||new Set(owners).size!==owners.length||owners.some(owner=>!check.prepare('SELECT id FROM users WHERE id=?').get(owner)))throw new Error('Require one or two existing schema-2 pilot owners; no migration or account creation.');}finally{check.close();}
const store=await openStore(dir);try{console.log(JSON.stringify(provisionPilotCatalog(store,owners,catalog,{apply:!!options['--apply'],expectedFingerprint:options['--expect-library-sha256']})));}finally{store.close();}
