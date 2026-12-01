import type { SqlDriver } from './driver';

export const GUEST_JOURNAL_FILE = 'shinobi-journal.db';

/**
 * The web preview has no on-device database for the Journal (expo-sqlite on
 * web needs cross-origin isolation headers the dev server does not send).
 * The Journal shows that it is unavailable here rather than keeping writing
 * in memory where it would be lost.
 *
 * A host that does have durable storage (the desktop app) registers its own
 * driver with `provideJournalDriver` before the Journal is first opened. It
 * receives the file name, so a host that supports accounts can keep one
 * database per identity; one that ignores it simply has the guest Journal.
 */
let provider: ((name: string) => SqlDriver | null) | null = null;
let remover: ((name: string) => void) | null = null;

export function provideJournalDriver(open: (name: string) => SqlDriver | null, remove?: (name: string) => void): void {
  provider = open;
  remover = remove ?? null;
}

export function openJournalDriver(name: string = GUEST_JOURNAL_FILE): SqlDriver | null {
  return provider ? provider(name) : null;
}

export function deleteJournalDatabase(name: string): void {
  if (name !== GUEST_JOURNAL_FILE) remover?.(name);
}
