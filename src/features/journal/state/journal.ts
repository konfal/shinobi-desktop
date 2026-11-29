import { useMemo, useSyncExternalStore } from 'react';

import { openJournalDriver } from '../data/db';
import { JournalStore } from '../data/store';
import { SyncEngine, type SyncStatus } from '../data/sync';
import { newId } from '../model/ids';

/**
 * The app's single JournalStore, opened lazily on first use. Screens read
 * through `useJournalQuery`, which re-runs its query whenever the store
 * commits a change — there is no second in-memory copy of Journal data to
 * drift out of date (Zustand is not used for Journal content on purpose:
 * the database is the state).
 */
let store: JournalStore | null | undefined;
let openError: string | null = null;
let engine: SyncEngine | null = null;
let version = 0;
const listeners = new Set<() => void>();

export function getJournal(): JournalStore | null {
  if (store !== undefined) return store;
  try {
    const driver = openJournalDriver();
    store = driver ? new JournalStore(driver) : null;
    if (!driver) openError = 'This build has no on-device database, so the Journal cannot save here. Open SHINOBI on your phone (Expo Go or a development build).';
  } catch (e) {
    store = null;
    openError = `The Journal database could not be opened: ${e instanceof Error ? e.message : String(e)}`;
  }
  if (store) {
    store.subscribe(() => { version += 1; listeners.forEach((l) => l()); });
    if (!store.getMeta('device.id')) store.setMeta('device.id', newId());
    // No sign-in exists yet, so there is no remote: sync reports "disabled" and changes wait in the outbox.
    engine = new SyncEngine(store, null, store.getMeta('device.id')!);
  }
  return store;
}

export const journalUnavailableReason = () => openError;
export const getSyncEngine = () => { getJournal(); return engine; };

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const snapshot = () => version;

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
