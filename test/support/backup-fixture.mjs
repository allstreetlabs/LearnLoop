// Fictional data only: a scheduled recall, a second library, identity/session/flow rows.
import {openStore} from '../../lib/storage.mjs';
import {createHostedAuth} from '../../lib/auth.mjs';
import {applyAction,current} from '../../lib/domain.mjs';
import {randomUUID} from 'node:crypto';
const directory=process.argv[2],store=await openStore(directory),lib=store.get('local-owner'),item=lib.items[0];
const act=(type,extra,at)=>applyAction(lib,{id:randomUUID(),epoch:lib.epoch,itemId:item.id,version:item.version,contentRevision:current(item).revision,type,...extra},at);
act('review',{},'2026-11-25T12:00:00Z');
act('choice',{optionId:'correct'},'2026-11-25T12:00:01Z');
act('choice',{optionId:'correct'},'2026-11-25T12:11:00Z');
act('recall',{rating:'Good',method:'typed',missed:[]},'2026-11-25T12:22:00Z');
store.transaction(()=>{
 store.put(lib);store.createProfile('other','Fictional second learner');
 store.db.prepare('INSERT INTO accepted_actions VALUES(?,?,?,?)').run('local-owner','dedupe-fixture','hash','{}');
 store.db.prepare('INSERT INTO sessions VALUES(?,?,?)').run('fictional-local-token',Date.now()+60000,'local-owner');
});
await createHostedAuth(store,directory,{accounts:[{ownerId:'local-owner'}]},{});
store.db.prepare('INSERT INTO auth_identities(issuer,subject,user_id,invitation_hash,created_at) VALUES(?,?,?,?,?)').run('https://accounts.google.com','fictional-sub','local-owner','fixture-invitation',1);
store.db.prepare('INSERT INTO hosted_sessions VALUES(?,?,?,?,?)').run('fictional-hosted-hash',Date.now()+60000,'local-owner','https://accounts.google.com','fictional-sub');
store.db.prepare('INSERT INTO oauth_transactions VALUES(?,?,?,?,?)').run('fictional-state','fictional-browser','fictional-verifier','fictional-nonce',Date.now()+60000);
store.close();
