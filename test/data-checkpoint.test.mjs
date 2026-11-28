import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { openStore } from '../lib/storage.mjs';
import { captureData } from '../scripts/capture-data.mjs';
import { prepareRecovery } from '../scripts/prepare-recovery.mjs';
const base=()=>mkdtempSync(join(process.env.LEARNLOOP_TEST_ROOT||tmpdir(),'learnloop-capture-test-'));
test('operator capture works with active WAL outside Git and restores both private libraries without changing the source',async()=>{
  const dir=base(),source=join(dir,'live'),store=await openStore(source);store.transaction(()=>store.createProfile('second','Second fixture'));
  const expected=store.get('local-owner'),other=store.get('second'),hash=createHash('sha256').update(readFileSync(join(source,'learnloop.sqlite'))).digest('hex');
  const result=await captureData({source:join(source,'learnloop.sqlite'),destination:join(dir,'captures'),releaseSha:'a'.repeat(40)});
  assert.equal(result.owners,2);assert.equal(result.integrity,'ok');assert.equal(createHash('sha256').update(readFileSync(join(source,'learnloop.sqlite'))).digest('hex'),hash);assert.deepEqual(store.get('local-owner'),expected);store.close();
  const recovered=join(dir,'recovered');await prepareRecovery({source:join(result.directory,'learnloop.sqlite'),sha256:result.files[0].sha256,destination:recovered});
  const restored=await openStore(recovered);assert.deepEqual(restored.get('local-owner'),expected);assert.deepEqual(restored.get('second'),other);restored.close();
  assert(!existsSync(join(result.directory,'learnloop.sqlite-wal')));
});
test('capture refuses a missing source or missing release identity instead of seeding a new library',async()=>{
  const dir=base(),source=join(dir,'absent.sqlite');await assert.rejects(captureData({source,destination:join(dir,'capture'),releaseSha:'a'.repeat(40)}),/existing absolute/);assert(!existsSync(source));
  const store=await openStore(join(dir,'live'));store.close();await assert.rejects(captureData({source:join(dir,'live','learnloop.sqlite'),destination:join(dir,'capture')}),/release commit/);assert(!existsSync(join(dir,'capture')));
  const unrelated=join(dir,'unrelated.sqlite'),db=new DatabaseSync(unrelated);db.exec('PRAGMA user_version=2; CREATE TABLE users(id);');db.close();await assert.rejects(captureData({source:unrelated,destination:join(dir,'rejected-captures'),releaseSha:'a'.repeat(40)}),/Incomplete LearnLoop/);
});
