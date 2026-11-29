import type { Database } from 'sql.js';

import type { SqlDriver, SqlValue } from '../../../src/features/journal/data/driver.ts';

/** sql.js behind the Journal's synchronous driver interface; `changed` is called after each committed write. */
export function sqlJsDriver(d: Database, changed: () => void): SqlDriver {
  let depth = 0;
  const write = () => { if (depth === 0) changed(); };
  const rows = <T,>(sql: string, params: SqlValue[]): T[] => {
    const stmt = d.prepare(sql);
    try {
      stmt.bind(params);
      const out: T[] = [];
      while (stmt.step()) out.push(stmt.getAsObject() as T);
      return out;
    } finally { stmt.free(); }
  };
  return {
    exec: (sql) => { d.exec(sql); write(); },
    run: (sql, params = []) => { d.run(sql, params); const changes = d.getRowsModified(); if (changes) write(); return { changes }; },
    all: <T,>(sql: string, params: SqlValue[] = []) => rows<T>(sql, params),
    get: <T,>(sql: string, params: SqlValue[] = []) => rows<T>(sql, params)[0],
    transaction(fn) {
      if (depth > 0) { fn(); return; }
      d.exec('BEGIN');
      depth++;
      try { fn(); depth--; d.exec('COMMIT'); changed(); } catch (e) { depth--; d.exec('ROLLBACK'); throw e; }
    },
  };
}

