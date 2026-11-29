import initSqlJs, { type Database } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

import { provideJournalDriver } from '@/features/journal/data/db';

import { sqlJsDriver } from './journalDriver.ts';

/**
 * The desktop Journal database: SQLite (sql.js, WebAssembly) behind the same
 * synchronous interface as the phone's expo-sqlite driver, so the shared
 * JournalStore runs the same SQL, constraints and migrations.
 *
 * Durability: the database file is kept in the app's IndexedDB (inside the
 * app's own data folder). Every committed write schedules a save; saves are
 * coalesced to at most one per 250 ms and flushed when the window hides or
 * closes, so nothing waits on the disk while typing and nothing is lost on quit.
 */
const DB_NAME = 'shinobi-journal';
const STORE = 'files';
const KEY = 'shinobi-journal.db';

let db: Database | null = null;
let failure: string | null = null;
let dirty = false;
let timer = 0;
let saving: Promise<void> | null = null;

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readFile(): Promise<Uint8Array | null> {
  const store = (await idb()).transaction(STORE, 'readonly').objectStore(STORE);
  return new Promise((resolve, reject) => {
    const req = store.get(KEY);
    req.onsuccess = () => resolve(req.result instanceof Uint8Array ? req.result : req.result ? new Uint8Array(req.result as ArrayBuffer) : null);
    req.onerror = () => reject(req.error);
  });
}

async function writeFile(bytes: Uint8Array): Promise<void> {
  const tx = (await idb()).transaction(STORE, 'readwrite');
  tx.objectStore(STORE).put(bytes, KEY);
  return new Promise((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
}

/** Writes the database now if it has unsaved changes. */
export function flushJournal(): Promise<void> {
  window.clearTimeout(timer);
  timer = 0;
  if (!db || !dirty) return saving ?? Promise.resolve();
  dirty = false;
  const bytes = db.export();
  const run = (saving ?? Promise.resolve()).then(() => writeFile(bytes)).catch((e) => {
    dirty = true;
    console.error('Journal save failed', e);
  });
  saving = run.finally(() => { if (saving === run) saving = null; });
  return saving;
}

function changed() {
  dirty = true;
  if (!timer) timer = window.setTimeout(() => { void flushJournal(); }, 250);
}

/**
 * Opens the Journal database before the app renders. The Journal then opens
 * synchronously, exactly as on the phone. A failure is reported by the
 * Journal screens; the rest of the app is unaffected.
 */
export async function prepareJournal(): Promise<void> {
  try {
    const SQL = await initSqlJs({ locateFile: () => wasmUrl });
    const bytes = await readFile().catch(() => null);
    db = bytes ? new SQL.Database(bytes) : new SQL.Database();
    window.addEventListener('pagehide', () => { void flushJournal(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void flushJournal(); });
    window.addEventListener('beforeunload', () => { void flushJournal(); });
  } catch (e) {
    failure = e instanceof Error ? e.message : String(e);
    console.error('Journal database unavailable', e);
  }
  provideJournalDriver(() => {
    if (!db) throw new Error(failure ?? 'storage unavailable');
    return sqlJsDriver(db, changed);
  });
}
