/**
 * The narrow synchronous SQL interface the Journal store is written
 * against. On the phone it is backed by expo-sqlite (db.ts); in tests by
 * Node's built-in SQLite (test/nodeDriver.ts). Same SQL, same behaviour —
 * so the tests exercise the real queries, constraints and migrations.
 */
export type SqlValue = string | number | null;

export interface SqlDriver {
  exec(sql: string): void;
  run(sql: string, params?: SqlValue[]): { changes: number };
  all<T = Record<string, SqlValue>>(sql: string, params?: SqlValue[]): T[];
  get<T = Record<string, SqlValue>>(sql: string, params?: SqlValue[]): T | undefined;
  /** Runs `fn` atomically: all of its writes land, or none do. */
  transaction(fn: () => void): void;
  /** Closes the connection (before its file is deleted). Optional: not every host can. */
  close?(): void;
}
