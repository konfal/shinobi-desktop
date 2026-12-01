import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

import { provideJournalDriver } from '@/features/journal/data/db';

import { forgetJournalImages, loadJournalImageIndex } from '../screens/journal/media';
import { JournalFileSet } from './journalFiles.ts';

/**
 * The desktop Journal databases: SQLite (sql.js, WebAssembly) behind the same
 * synchronous interface as the phone's expo-sqlite driver, so the shared
 * JournalStore runs the same SQL, constraints and migrations.
 *
 * One file per identity, exactly as on the phone (DECISIONS.md → D11): the
 * shared Journal asks for `shinobi-journal.db` (guest) or
 * `shinobi-journal-<user id>.db` (an account that syncs here) and gets that
 * file — never another identity's. Until accounts reached the desktop the
 * name was ignored and every identity saw the guest file; see
 * platform/journalFiles.ts.
 *
 * Durability: each file is kept in the app's IndexedDB (inside the app's own
 * data folder) under its name. Every committed write schedules a save; saves
 * are coalesced to at most one per 250 ms and flushed when the window hides
 * or closes, so nothing waits on the disk while typing and nothing is lost on
 * quit. The guest file keeps the key it always had, so existing Journals open
 * unchanged.
 */
const DB_NAME = 'shinobi-journal';
const STORE = 'files';

let files: JournalFileSet | null = null;
let failure: string | null = null;
let timer = 0;

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const asBytes = (v: unknown): Uint8Array | null =>
  v instanceof Uint8Array ? v : v instanceof ArrayBuffer ? new Uint8Array(v) : null;

/** Every Journal file this computer has: name → bytes. */
async function readAll(): Promise<[string, Uint8Array][]> {
  const store = (await idb()).transaction(STORE, 'readonly').objectStore(STORE);
  const [keys, values] = await Promise.all([
    new Promise<IDBValidKey[]>((resolve, reject) => { const r = store.getAllKeys(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }),
    new Promise<unknown[]>((resolve, reject) => { const r = store.getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }),
  ]);
  const out: [string, Uint8Array][] = [];
  keys.forEach((k, i) => { const b = asBytes(values[i]); if (typeof k === 'string' && b) out.push([k, b]); });
  return out;
}

async function change(fn: (store: IDBObjectStore) => void): Promise<void> {
  const tx = (await idb()).transaction(STORE, 'readwrite');
  fn(tx.objectStore(STORE));
  return new Promise((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
}

/** Writes every Journal file with unsaved changes now. */
export function flushJournal(): Promise<void> {
  window.clearTimeout(timer);
  timer = 0;
  return files ? files.flush() : Promise.resolve();
}

function scheduleSave() {
  if (!timer) timer = window.setTimeout(() => { void flushJournal(); }, 250);
}

/**
 * Opens the Journal files (and the index of its pictures) before the app
 * renders. The Journal then opens synchronously, exactly as on the phone,
 * whichever identity it is asked for. A failure is reported by the Journal
 * screens; the rest of the app is unaffected.
 */
export async function prepareJournal(): Promise<void> {
  try {
    const [SQL, initial] = await Promise.all([
      initSqlJs({ locateFile: () => wasmUrl }),
      readAll().catch((e) => { console.error('Journal files could not be read', e); return [] as [string, Uint8Array][]; }),
      loadJournalImageIndex().catch((e) => console.error('Journal pictures could not be listed', e)),
    ]);
    files = new JournalFileSet({
      SQL,
      initial,
      persist: {
        write: (name, bytes) => change((s) => { s.put(bytes, name); }),
        remove: (name) => change((s) => { s.delete(name); }),
      },
      onDirty: scheduleSave,
      onError: (message, e) => console.error(message, e),
    });
    window.addEventListener('pagehide', () => { void flushJournal(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void flushJournal(); });
    window.addEventListener('beforeunload', () => { void flushJournal(); });
  } catch (e) {
    failure = e instanceof Error ? e.message : String(e);
    console.error('Journal database unavailable', e);
  }
  provideJournalDriver(
    (name) => {
      if (!files) throw new Error(failure ?? 'storage unavailable');
      return files.openDriver(name);
    },
    (name) => {
      if (!files) return;
      // An account's Journal leaves this computer (sign-out with "remove",
      // account deletion): its pictures go too, unless another Journal here uses them.
      forgetJournalImages(files.remove(name));
    },
  );
}
