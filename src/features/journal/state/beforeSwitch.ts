/**
 * Work that must happen before the Journal switches to another identity's
 * file (sign-in, sign-out, account deletion).
 *
 * An editor with unsaved text registers its `flush` here, so the text is
 * written into the file it belongs to *before* that file is closed — never
 * into the next person's file, and never lost to a closed connection.
 * Kept free of the database so it can be tested in Node.
 */
const flushers = new Set<() => void>();

/** Registers work to run before every switch. Returns the unsubscribe function. */
export function onBeforeJournalSwitch(fn: () => void): () => void {
  flushers.add(fn);
  return () => { flushers.delete(fn); };
}

/** Runs all registered work. A failure is logged and never blocks the switch. */
export function runBeforeJournalSwitch(): void {
  for (const fn of [...flushers]) {
    try { fn(); } catch (e) { console.warn('[journal] could not save before switching accounts', e); }
  }
}
