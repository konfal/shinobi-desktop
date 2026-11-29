import type { SqlDriver } from './driver';

/**
 * The web preview has no on-device database for the Journal (expo-sqlite on
 * web needs cross-origin isolation headers the dev server does not send).
 * The Journal shows that it is unavailable here rather than keeping writing
 * in memory where it would be lost.
 *
 * A host that does have durable storage (the desktop app) registers its own
 * driver with `provideJournalDriver` before the Journal is first opened.
 */
let provider: (() => SqlDriver | null) | null = null;

export function provideJournalDriver(open: () => SqlDriver | null): void {
  provider = open;
}

export function openJournalDriver(): SqlDriver | null {
  return provider ? provider() : null;
}
