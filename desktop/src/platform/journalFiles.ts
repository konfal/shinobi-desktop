import type { Database, SqlJsStatic } from 'sql.js';

import type { SqlDriver } from '../../../src/features/journal/data/driver.ts';

import { sqlJsDriver } from './journalDriver.ts';

/**
 * The desktop Journal's database files, one per identity (DECISIONS.md → D11):
 * `shinobi-journal.db` for the guest, `shinobi-journal-<user id>.db` for each
 * account that synced on this computer. The phone keeps them as SQLite files;
 * here each is a sql.js database in memory, persisted as bytes under its file
 * name (journalDb.ts stores them in the app's IndexedDB).
 *
 * The shared Journal opens databases synchronously (`openJournalDriver(name)`)
 * at the moment an identity switches, so every file this computer has is read
 * before the app renders, and opening one is instant. All connections to one
 * name share a single database, so a second connection (adopting the guest
 * Journal into an account) sees and writes the same data, never a stale copy.
 *
 * Kept free of IndexedDB and timers so it runs under Node in tests.
 */

/** Only names the shared Journal produces (journalFileFor) are accepted. */
export const JOURNAL_FILE_NAME = /^shinobi-journal(-[0-9a-f-]{8,64})?\.db$/;

export interface JournalFilePersistence {
  /** Stores a file's bytes under its name, replacing what was there. */
  write(name: string, bytes: Uint8Array): Promise<void>;
  /** Deletes a file. Deleting a missing file succeeds. */
  remove(name: string): Promise<void>;
}

export interface JournalFileSetOptions {
  SQL: SqlJsStatic;
  /** The files found at launch: name → bytes. */
  initial?: Iterable<[string, Uint8Array]>;
  persist: JournalFilePersistence;
  /** Called after a write is committed; the host saves soon after (journalDb.ts: 250 ms). */
  onDirty?: () => void;
  onError?: (message: string, error: unknown) => void;
}

export class JournalFileSet {
  private SQL: SqlJsStatic;
  private stored = new Map<string, Uint8Array>();
  private open = new Map<string, Database>();
  private dirty = new Set<string>();
  /** Every write and delete goes through one queue, so a delete is never overtaken by an older save. */
  private chain: Promise<void> = Promise.resolve();
  private persist: JournalFilePersistence;
  private onDirty: () => void;
  private onError: (message: string, error: unknown) => void;

  constructor(options: JournalFileSetOptions) {
    this.SQL = options.SQL;
    this.persist = options.persist;
    this.onDirty = options.onDirty ?? (() => {});
    this.onError = options.onError ?? ((m, e) => console.error(m, e));
    for (const [name, bytes] of options.initial ?? []) if (JOURNAL_FILE_NAME.test(name)) this.stored.set(name, bytes);
  }

  /** File names this computer has (opened or stored). */
  names(): string[] {
    return [...new Set([...this.stored.keys(), ...this.open.keys()])].sort();
  }

  has(name: string): boolean {
    return this.open.has(name) || this.stored.has(name);
  }

  private database(name: string): Database {
    if (!JOURNAL_FILE_NAME.test(name)) throw new Error('Not a Journal file name');
    let db = this.open.get(name);
    if (!db) {
      const bytes = this.stored.get(name);
      db = bytes ? new this.SQL.Database(bytes) : new this.SQL.Database();
      this.stored.delete(name);
      this.open.set(name, db);
    }
    return db;
  }

  /**
   * A connection to one identity's file, created empty when the computer has
   * none yet. Closing it saves the file; the database stays available for the
   * next connection (closing never loses or forks data).
   */
  openDriver(name: string): SqlDriver {
    const db = this.database(name);
    const changed = () => {
      // A connection kept by a screen after its file was deleted must not bring the file back.
      if (this.open.get(name) !== db) return;
      this.dirty.add(name);
      this.onDirty();
    };
    return { ...sqlJsDriver(db, changed), close: () => { void this.flush(name); } };
  }

  /** The image URIs a file's attachments use (for removing pictures nobody else uses). */
  attachmentUris(name: string): Set<string> {
    const out = new Set<string>();
    if (!this.has(name)) return out;
    try {
      const stmt = this.database(name).prepare('SELECT uri, thumb_uri FROM j_attachments');
      try {
        while (stmt.step()) {
          const row = stmt.getAsObject() as { uri?: unknown; thumb_uri?: unknown };
          if (typeof row.uri === 'string' && row.uri) out.add(row.uri);
          if (typeof row.thumb_uri === 'string' && row.thumb_uri) out.add(row.thumb_uri);
        }
      } finally { stmt.free(); }
    } catch {
      // A file that was never opened by the Journal has no attachments table: nothing to report.
    }
    return out;
  }

  /**
   * Deletes a file from this computer. Returns the image URIs that only this
   * file used — the pictures of an account removed from the device, which no
   * other Journal here (the guest's, another account's, a private copy) refers to.
   * The guest Journal is never deleted.
   */
  remove(name: string): string[] {
    if (!JOURNAL_FILE_NAME.test(name) || name === 'shinobi-journal.db') return [];
    const mine = this.attachmentUris(name);
    const others = new Set<string>();
    for (const other of this.names()) if (other !== name) for (const u of this.attachmentUris(other)) others.add(u);
    const db = this.open.get(name);
    this.open.delete(name);
    this.stored.delete(name);
    this.dirty.delete(name);
    try { db?.close(); } catch { /* already closed */ }
    this.enqueue(() => this.persist.remove(name), `Journal file ${name} could not be deleted`);
    return [...mine].filter((u) => !others.has(u));
  }

  /** Saves every file with unsaved changes (or just `only`). Resolves when they are written. */
  flush(only?: string): Promise<void> {
    const names = only ? (this.dirty.has(only) ? [only] : []) : [...this.dirty];
    for (const name of names) {
      const db = this.open.get(name);
      this.dirty.delete(name);
      if (!db) continue;
      const bytes = db.export();
      this.enqueue(() => this.persist.write(name, bytes), `Journal file ${name} could not be saved`, () => {
        // Still the same file: try again with the next save.
        if (this.open.get(name) === db) this.dirty.add(name);
      });
    }
    return this.chain;
  }

  hasUnsavedChanges(): boolean {
    return this.dirty.size > 0;
  }

  private enqueue(op: () => Promise<void>, message: string, onFail?: () => void) {
    this.chain = this.chain.then(op).catch((e: unknown) => {
      onFail?.();
      this.onError(message, e);
    });
  }
}
