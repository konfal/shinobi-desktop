import assert from 'node:assert/strict';
import { test } from 'node:test';

import initSqlJs from 'sql.js';

import { JournalStore } from '../../../src/features/journal/data/store.ts';

import { JOURNAL_FILE_NAME, JournalFileSet } from './journalFiles.ts';

const GUEST = 'shinobi-journal.db';
const A = 'shinobi-journal-0b6c1f7e-5a1d-4c55-9a7e-2f1b9c3d4e5f.db';
const B = 'shinobi-journal-7d2e9c41-1111-4abc-8def-0123456789ab.db';

/** A fake IndexedDB: what the computer would find at the next launch. */
function disk() {
  const files = new Map<string, Uint8Array>();
  const log: string[] = [];
  return {
    files,
    log,
    persist: {
      write: async (name: string, bytes: Uint8Array) => { log.push(`write ${name}`); files.set(name, bytes); },
      remove: async (name: string) => { log.push(`remove ${name}`); files.delete(name); },
    },
  };
}

test('each identity gets its own file: the account never sees the guest Journal, and the reverse', async () => {
  const SQL = await initSqlJs();
  const d = disk();
  const set = new JournalFileSet({ SQL, persist: d.persist });
  const guest = new JournalStore(set.openDriver(GUEST));
  guest.createCollection({ title: 'Guest notes' });
  const account = new JournalStore(set.openDriver(A));
  assert.equal(account.listCollections().length, 0, 'a new account file starts empty');
  account.createCollection({ title: 'Account notes' });
  assert.deepEqual(guest.listCollections().map((c) => c.title), ['Guest notes']);
  assert.deepEqual(account.listCollections().map((c) => c.title), ['Account notes']);
  await set.flush();
  assert.ok(d.files.has(GUEST) && d.files.has(A), 'both files are saved under their own names');
});

test('files survive a restart under their names (the guest key is the one used before accounts)', async () => {
  const SQL = await initSqlJs();
  const d = disk();
  const first = new JournalFileSet({ SQL, persist: d.persist });
  new JournalStore(first.openDriver(GUEST)).createCollection({ title: 'Kept' });
  new JournalStore(first.openDriver(B)).createCollection({ title: 'B only' });
  await first.flush();

  const second = new JournalFileSet({ SQL, persist: d.persist, initial: d.files });
  assert.deepEqual(second.names(), [GUEST, B].sort());
  assert.deepEqual(new JournalStore(second.openDriver(GUEST)).listCollections().map((c) => c.title), ['Kept']);
  assert.deepEqual(new JournalStore(second.openDriver(B)).listCollections().map((c) => c.title), ['B only']);
});

test('two connections to one file share it (adopting the guest Journal never forks the account file)', async () => {
  const SQL = await initSqlJs();
  const set = new JournalFileSet({ SQL, persist: disk().persist });
  const shown = new JournalStore(set.openDriver(A));
  const second = new JournalStore(set.openDriver(A));
  second.createCollection({ title: 'Written through the second connection' });
  assert.equal(shown.listCollections().length, 1);
});

test('only files with changes are written, coalesced, and a closed connection saves its file', async () => {
  const SQL = await initSqlJs();
  const d = disk();
  let dirtyCalls = 0;
  const set = new JournalFileSet({ SQL, persist: d.persist, onDirty: () => { dirtyCalls += 1; } });
  const drv = set.openDriver(A);
  const s = new JournalStore(drv);
  set.openDriver(GUEST); // opened, never written
  await set.flush();
  d.log.length = 0;
  s.createCollection({ title: 'x' });
  assert.ok(dirtyCalls > 0 && set.hasUnsavedChanges());
  drv.close?.();
  await set.flush();
  assert.deepEqual(d.log, [`write ${A}`]);
  assert.equal(set.hasUnsavedChanges(), false);
});

test('removing an account file deletes it, keeps the guest file, and reports only pictures nobody else uses', async () => {
  const SQL = await initSqlJs();
  const d = disk();
  const set = new JournalFileSet({ SQL, persist: d.persist });
  const guest = new JournalStore(set.openDriver(GUEST));
  const account = new JournalStore(set.openDriver(A));
  const shared = { uri: 'idb:shared', thumbUri: 'idb:shared.t', width: 1, height: 1, mime: 'image/png', bytes: 3, caption: '', alt: '', source: 'device' as const };
  guest.addAttachment(shared);
  // "Bring them in": the account's file refers to the guest's picture too.
  account.importBackup(guest.exportBackup(), 'merge');
  account.addAttachment({ ...shared, uri: 'idb:mine', thumbUri: null });
  await set.flush();

  const orphans = set.remove(A);
  assert.deepEqual(orphans.sort(), ['idb:mine']);
  assert.deepEqual(set.remove(GUEST), [], 'the guest Journal is never deleted');
  await set.flush();
  assert.equal(d.files.has(A), false);
  assert.equal(d.files.has(GUEST), true);
  assert.equal(new JournalStore(set.openDriver(A)).listAttachments().length, 0, 'signing in again starts from an empty file');
});

test('a delete is never overtaken by an older save, and a stale connection cannot bring a deleted file back', async () => {
  const SQL = await initSqlJs();
  const d = disk();
  const set = new JournalFileSet({ SQL, persist: d.persist });
  const stale = new JournalStore(set.openDriver(A));
  stale.createCollection({ title: 'before' });
  void set.flush();
  set.remove(A);
  // A screen still holding the removed file gets an error, as a closed SQLite connection does on the phone.
  assert.throws(() => stale.createCollection({ title: 'typed into a closed screen' }));
  await set.flush();
  assert.deepEqual(d.log, [`write ${A}`, `remove ${A}`]);
  assert.equal(d.files.has(A), false);
});

test('a failed save is retried on the next flush', async () => {
  const SQL = await initSqlJs();
  let fail = true;
  const written: string[] = [];
  const errors: string[] = [];
  const set = new JournalFileSet({
    SQL,
    persist: { write: async (n) => { if (fail) throw new Error('disk full'); written.push(n); }, remove: async () => {} },
    onError: (m) => errors.push(m),
  });
  new JournalStore(set.openDriver(GUEST)).createCollection({ title: 'x' });
  await set.flush();
  assert.equal(errors.length, 1);
  fail = false;
  await set.flush();
  assert.deepEqual(written, [GUEST]);
});

test('only the Journal file names the shared code produces are accepted', async () => {
  const SQL = await initSqlJs();
  const set = new JournalFileSet({ SQL, persist: disk().persist, initial: [['other-app.db', new Uint8Array()], [GUEST, new SQL.Database().export()]] });
  assert.deepEqual(set.names(), [GUEST]);
  assert.throws(() => set.openDriver('../secrets.db'));
  assert.ok(JOURNAL_FILE_NAME.test(A) && JOURNAL_FILE_NAME.test(GUEST) && !JOURNAL_FILE_NAME.test('shinobi-journal-.db'));
});
