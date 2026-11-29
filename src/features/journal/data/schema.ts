/**
 * Local Journal database (SQLite, on the device). Versioned with
 * `PRAGMA user_version`; each migration runs once, in order, inside a
 * transaction. Add migrations — never edit a shipped one.
 *
 * Every user-content table carries:
 *   created_at / updated_at  — ISO timestamps
 *   deleted_at               — soft delete, so anything can be recovered and deletions can sync
 *   rev / synced_rev         — local revision counter and the last revision the server accepted
 */
import type { SqlDriver } from './driver.ts';

const SYNC_COLS = `created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT, rev INTEGER NOT NULL DEFAULT 1, synced_rev INTEGER NOT NULL DEFAULT 0`;

export const MIGRATIONS: string[] = [
  // 1 — initial schema
  `
  CREATE TABLE j_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);

  CREATE TABLE j_references (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, entity_id TEXT NOT NULL, label TEXT NOT NULL, subtitle TEXT NOT NULL DEFAULT '',
    annotation TEXT NOT NULL DEFAULT '', annotation_updated_at TEXT, tags TEXT NOT NULL DEFAULT '[]', pinned INTEGER NOT NULL DEFAULT 0,
    accessed_at TEXT, search TEXT NOT NULL DEFAULT '', ${SYNC_COLS}
  );
  CREATE UNIQUE INDEX j_references_key ON j_references(kind, entity_id) WHERE deleted_at IS NULL;
  CREATE INDEX j_references_updated ON j_references(updated_at);

  CREATE TABLE j_collections (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', cover TEXT, accent TEXT,
    tags TEXT NOT NULL DEFAULT '[]', privacy TEXT NOT NULL DEFAULT 'private', pinned INTEGER NOT NULL DEFAULT 0,
    parent_id TEXT, position REAL NOT NULL DEFAULT 0, search TEXT NOT NULL DEFAULT '', ${SYNC_COLS}
  );
  CREATE INDEX j_collections_parent ON j_collections(parent_id);

  CREATE TABLE j_collection_items (
    id TEXT PRIMARY KEY, collection_id TEXT NOT NULL, item_type TEXT NOT NULL, item_id TEXT NOT NULL,
    position REAL NOT NULL DEFAULT 0, ${SYNC_COLS}
  );
  CREATE UNIQUE INDEX j_collection_items_unique ON j_collection_items(collection_id, item_type, item_id);
  CREATE INDEX j_collection_items_item ON j_collection_items(item_type, item_id);

  CREATE TABLE j_documents (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', subtitle TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft', content TEXT NOT NULL, cover TEXT, tags TEXT NOT NULL DEFAULT '[]',
    pinned INTEGER NOT NULL DEFAULT 0, platform TEXT NOT NULL DEFAULT 'x', investigation_id TEXT, source_id TEXT,
    word_count INTEGER NOT NULL DEFAULT 0, conflict INTEGER NOT NULL DEFAULT 0, published_at TEXT,
    search TEXT NOT NULL DEFAULT '', ${SYNC_COLS}
  );
  CREATE INDEX j_documents_updated ON j_documents(updated_at);
  CREATE INDEX j_documents_investigation ON j_documents(investigation_id);

  CREATE TABLE j_versions (
    id TEXT PRIMARY KEY, document_id TEXT NOT NULL, created_at TEXT NOT NULL, reason TEXT NOT NULL, label TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL, subtitle TEXT NOT NULL DEFAULT '', content TEXT NOT NULL, hash TEXT NOT NULL, word_count INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX j_versions_doc ON j_versions(document_id, created_at);

  CREATE TABLE j_investigations (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', question TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open', cover TEXT, tags TEXT NOT NULL DEFAULT '[]', pinned INTEGER NOT NULL DEFAULT 0,
    search TEXT NOT NULL DEFAULT '', ${SYNC_COLS}
  );

  CREATE TABLE j_inv_items (
    id TEXT PRIMARY KEY, investigation_id TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', target TEXT,
    provenance TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'to_explore', position REAL NOT NULL DEFAULT 0, ${SYNC_COLS}
  );
  CREATE INDEX j_inv_items_inv ON j_inv_items(investigation_id, position);

  CREATE TABLE j_attachments (
    id TEXT PRIMARY KEY, uri TEXT NOT NULL, thumb_uri TEXT, width INTEGER NOT NULL DEFAULT 0, height INTEGER NOT NULL DEFAULT 0,
    mime TEXT NOT NULL DEFAULT 'image/jpeg', bytes INTEGER NOT NULL DEFAULT 0, caption TEXT NOT NULL DEFAULT '', alt TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'device', upload_state TEXT NOT NULL DEFAULT 'local', remote_path TEXT, ${SYNC_COLS}
  );

  CREATE TABLE j_links (
    id TEXT PRIMARY KEY, from_type TEXT NOT NULL, from_id TEXT NOT NULL, to_type TEXT NOT NULL, to_id TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '', ${SYNC_COLS}
  );
  CREATE UNIQUE INDEX j_links_unique ON j_links(from_type, from_id, to_type, to_id);
  CREATE INDEX j_links_to ON j_links(to_type, to_id);

  CREATE TABLE j_activity (id TEXT PRIMARY KEY, at TEXT NOT NULL, verb TEXT NOT NULL, item_type TEXT NOT NULL, item_id TEXT NOT NULL, title TEXT NOT NULL);
  CREATE INDEX j_activity_at ON j_activity(at);

  CREATE TABLE j_outbox (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, table_name TEXT NOT NULL, row_id TEXT NOT NULL, rev INTEGER NOT NULL,
    created_at TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT, next_attempt_at TEXT
  );
  CREATE UNIQUE INDEX j_outbox_row ON j_outbox(table_name, row_id);
  `,
];

export function migrate(db: SqlDriver): { from: number; to: number } {
  const row = db.get<{ user_version: number }>('PRAGMA user_version');
  const from = Number(row?.user_version ?? 0);
  for (let v = from; v < MIGRATIONS.length; v++) {
    db.transaction(() => {
      db.exec(MIGRATIONS[v]);
      db.exec(`PRAGMA user_version = ${v + 1}`);
    });
  }
  return { from, to: MIGRATIONS.length };
}

/** Synced user tables, in dependency order (parents first). */
export const SYNC_TABLES = [
  'j_collections', 'j_references', 'j_investigations', 'j_attachments', 'j_documents', 'j_collection_items', 'j_inv_items', 'j_links',
] as const;
export type SyncTable = (typeof SYNC_TABLES)[number];
