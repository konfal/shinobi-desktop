import assert from 'node:assert/strict';
import { test } from 'node:test';

import initSqlJs from 'sql.js';

import { JournalStore } from '../../../src/features/journal/data/store.ts';

import { sqlJsDriver } from './journalDriver.ts';

test('the desktop Journal driver runs the real store, and its file survives a restart', async () => {
  const SQL = await initSqlJs();
  let saves = 0;
  const first = new SQL.Database();
  const s1 = new JournalStore(sqlJsDriver(first, () => { saves++; }));
  const col = s1.createCollection({ title: 'The Uchiha Archives' });
  s1.saveReference({ key: { kind: 'character', id: 'itachi' }, label: 'Itachi Uchiha', collectionIds: [col.id] });
  assert.ok(saves > 0, 'writes are reported for saving');
  const bytes = first.export();
  first.close();

  // "Relaunch": open the saved bytes.
  const s2 = new JournalStore(sqlJsDriver(new SQL.Database(bytes), () => {}));
  assert.equal(s2.listReferences().length, 1);
  assert.equal(s2.listCollections()[0]?.title, 'The Uchiha Archives');
});

test('a failed transaction leaves nothing behind', async () => {
  const SQL = await initSqlJs();
  const d = sqlJsDriver(new SQL.Database(), () => {});
  d.exec('CREATE TABLE t (x INTEGER NOT NULL)');
  assert.throws(() => d.transaction(() => { d.run('INSERT INTO t VALUES (1)'); d.run('INSERT INTO t VALUES (NULL)'); }));
  assert.equal(d.get<{ n: number }>('SELECT count(*) AS n FROM t')?.n, 0);
});
