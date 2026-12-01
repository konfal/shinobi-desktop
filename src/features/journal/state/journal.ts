import { useMemo, useSyncExternalStore } from 'react';

import { deleteJournalDatabase, GUEST_JOURNAL_FILE, openJournalDriver } from '../data/db';
import type { SqlDriver } from '../data/driver';
import { JournalStore } from '../data/store';
import { SyncEngine, type RemoteAdapter, type SyncEngineOptions, type SyncStatus } from '../data/sync';
import { newId } from '../model/ids';

import { runBeforeJournalSwitch } from './beforeSwitch';

/**
 * The app's JournalStore, opened lazily on first use. Screens read through
 * `useJournalQuery`, which re-runs its query whenever the store commits a
 * change — there is no second in-memory copy of Journal data to drift out of
 * date (Zustand is not used for Journal content on purpose: the database is
 * the state).
 *
 * One database file per identity (DECISIONS.md → D11): the guest Journal is
 * `shinobi-journal.db`, a syncing account's is `shinobi-journal-<uid>.db`.
 * Which one the screens see is decided by the account sync coordinator
 * (`switchJournal`); nothing else in the Journal knows about accounts. Only an
 * account's own file ever gets a remote, so the guest Journal is never
 * uploaded anywhere.
 */
let identity: string | null = null;
let store: JournalStore | null | undefined;
let driver: SqlDriver | null = null;
let openError: string | null = null;
let engine: SyncEngine | null = null;
let remote: RemoteAdapter | null = null;
let engineOptions: SyncEngineOptions = {};
let version = 0;
/** Changes each time the open file is closed, so screens holding a store know it is gone. */
let generation = 0;
const listeners = new Set<() => void>();

const bump = () => { version += 1; listeners.forEach((l) => l()); };

/** The database file for an identity (null = guest). */
export function journalFileFor(userId: string | null): string {
  if (!userId) return GUEST_JOURNAL_FILE;
  // A Supabase user id is a UUID; anything else is refused rather than used in a file name.
  if (!/^[0-9a-f-]{8,64}$/i.test(userId)) throw new Error('Not a valid account id for a Journal file');
  return `shinobi-journal-${userId.toLowerCase()}.db`;
}

function openStore(forIdentity: string | null): { store: JournalStore | null; driver: SqlDriver | null; error: string | null } {
  try {
    const d = openJournalDriver(journalFileFor(forIdentity));
    if (!d) return { store: null, driver: null, error: 'This build has no on-device database, so the Journal cannot save here. Open SHINOBI on your phone (Expo Go or a development build).' };
    return { store: new JournalStore(d), driver: d, error: null };
  } catch (e) {
    return { store: null, driver: null, error: `The Journal database could not be opened: ${e instanceof Error ? e.message : String(e)}` };
  }
}

function buildEngine() {
  if (!store) { engine = null; return; }
  if (!store.getMeta('device.id')) store.setMeta('device.id', newId());
  // Without a remote, sync reports "disabled" and changes simply wait in the outbox.
  engine = new SyncEngine(store, remote, store.getMeta('device.id')!, engineOptions);
}

export function getJournal(): JournalStore | null {
  if (store !== undefined) return store;
  const opened = openStore(identity);
  store = opened.store;
  driver = opened.driver;
  openError = opened.error;
  if (store) {
    const mine = store;
    // Changes to a store that is no longer current (after a switch) are not announced.
    mine.subscribe(() => { if (store === mine) bump(); });
  }
  buildEngine();
  return store;
}

export const journalUnavailableReason = () => openError;
export const getSyncEngine = () => { getJournal(); return engine; };
/**
 * Which opened file the screens are on. A component that keeps a store across
 * renders keys itself on this, so an identity switch remounts it on the new
 * store instead of leaving it on a closed one (WithJournal does).
 */
export const journalGeneration = () => generation;
/** Whose Journal the screens are showing: null for the guest Journal. */
export const journalIdentity = () => identity;

function closeCurrent() {
  generation += 1;
  try { driver?.close?.(); } catch (e) { console.warn('[journal] could not close the Journal file', e); }
  store = undefined;
  driver = null;
  engine = null;
  openError = null;
}

/**
 * Points the Journal at another identity's file. Screens re-render and read
 * from it straight away; the previous file is closed, never modified.
 * The remote is dropped: it belongs to the previous identity.
 */
export function switchJournal(next: string | null): void {
  if (next === identity && store !== undefined) return;
  journalFileFor(next); // validates before anything is closed
  // Open editors write their pending text into the file it belongs to, while it is still open.
  runBeforeJournalSwitch();
  closeCurrent();
  remote = null;
  identity = next;
  bump();
}

/**
 * Connects the current Journal to the server (or disconnects it with null).
 * Refused for the guest Journal: guest writing is never uploaded.
 */
export function setJournalRemote(next: RemoteAdapter | null, options: SyncEngineOptions = {}): void {
  if (next && !identity) throw new Error('The guest Journal is never synced');
  remote = next;
  engineOptions = options;
  if (store !== undefined) buildEngine();
}

/**
 * Copies every Journal row of one identity into another's file with the
 * backup's own merge (newest copy of each row wins, nothing is removed), and
 * queues them all for upload. Used when someone brings this device's guest
 * Journal into their account. Returns how many rows were added or updated.
 */
export function adoptJournal(from: string | null, to: string): { added: number; updated: number } {
  if (from === to) return { added: 0, updated: 0 };
  const opened: SqlDriver[] = [];
  const storeOf = (who: string | null): JournalStore | null => {
    if (who === identity) return getJournal();
    const o = openStore(who);
    if (o.driver) opened.push(o.driver);
    return o.store;
  };
  try {
    const source = storeOf(from);
    const into = storeOf(to);
    if (!source || !into) return { added: 0, updated: 0 };
    const { added, updated } = into.importBackup(source.exportBackup(), 'merge');
    return { added, updated };
  } finally {
    for (const d of opened) try { d.close?.(); } catch { /* closing a second connection never matters */ }
    bump();
  }
}

/** Whether an identity's Journal holds anything the user wrote or saved. */
export function journalHasContent(forIdentity: string | null): boolean {
  const s = forIdentity === identity ? getJournal() : null;
  const opened = s ? null : openStore(forIdentity);
  const target = s ?? opened?.store ?? null;
  try {
    if (!target) return false;
    const c = target.counts();
    return c.references + c.collections + c.documents + c.investigations + c.attachments > 0;
  } finally {
    try { opened?.driver?.close?.(); } catch { /* ignore */ }
  }
}

/**
 * Removes an account's Journal file from this device (sign-out with
 * "remove", account deletion). Never the guest Journal. If it is the one on
 * screen, the guest Journal takes its place first.
 */
export function deleteJournalFor(userId: string): void {
  if (!userId) return;
  if (identity === userId) switchJournal(null);
  deleteJournalDatabase(journalFileFor(userId));
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const snapshot = () => version;

/** Calls `fn` after any committed Journal change or identity switch. */
export const onJournalChange = subscribe;

/** Re-renders the caller only when the open file changes (identity switch); returns its generation. */
export function useJournalGeneration(): number {
  return useSyncExternalStore(subscribe, journalGeneration, journalGeneration);
}

/** Re-renders the caller whenever Journal data changes; returns the change counter. */
export function useJournalVersion(): number {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/**
 * Runs a read against the store and re-runs it after every committed
 * change (and when `deps` change). Returns `fallback` when the Journal is
 * unavailable on this build.
 */
export function useJournalQuery<T>(query: (s: JournalStore) => T, deps: unknown[], fallback: T): T {
  const v = useJournalVersion();
  const s = getJournal();
  // Dependencies are plain values (ids, filters); a string key keeps the dependency list static.
  const key = JSON.stringify(deps);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => (s ? query(s) : fallback), [v, s, key]);
}

export function syncStatus(): SyncStatus | null {
  return getSyncEngine()?.getStatus() ?? null;
}
