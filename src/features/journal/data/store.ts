/**
 * JournalStore — the only module that reads or writes Journal data.
 *
 * Synchronous on purpose: every write is committed to SQLite before the
 * call returns, so an app that is killed a moment later has already saved
 * it. Screens never hold the only copy of anything.
 *
 * Every change to a synced table bumps the row's `rev` and records the row
 * in the outbox (one entry per row, so a burst of edits is uploaded once).
 * The sync engine (sync.ts) drains the outbox when cloud sync is enabled.
 */
import { z } from 'zod';

import { normalize } from '../../search/search.ts';
import { attachmentsIn, documentText, previewLine, referencesIn, stats } from '../model/blocks.ts';
import { convertContent } from '../model/convert.ts';
import { hashText, newBlockId, newId, systemClock, type Clock } from '../model/ids.ts';
import { DEFAULT_PLATFORM } from '../model/platforms.ts';
import { blankPost } from '../model/thread.ts';
import {
  DEFAULT_PROVENANCE, docContentSchema, emptyContent, keyString, parseKey,
  type Activity, type ActivityVerb, type CollectionItem, type CollectionItemType, type DocContent, type DocKind, type DocStatus,
  type DocumentVersion, type EntityKey, type InvestigationItem, type InvItemKind, type InvItemStatus, type JournalAttachment,
  type JournalCollection, type JournalDocument, type JournalInvestigation, type JournalLink, type JournalReference, type NodeType,
  type Provenance, type RefLink, type VersionReason,
} from '../model/types.ts';

import type { SqlDriver, SqlValue } from './driver.ts';
import { migrate, SYNC_TABLES, type SyncTable } from './schema.ts';
import { MAX_AUTO_VERSIONS, shouldCheckpoint } from './versions.ts';
import { compareText } from '../../../utils/compare.ts';

type Row = Record<string, SqlValue>;

const json = <T>(v: SqlValue, fallback: T): T => { try { return v == null ? fallback : (JSON.parse(String(v)) as T); } catch { return fallback; } };
const bool = (v: SqlValue) => Number(v) === 1;
const str = (v: SqlValue) => (v == null ? '' : String(v));
const strOrNull = (v: SqlValue) => (v == null ? null : String(v));
const cleanTags = (tags: string[]) => [...new Set(tags.map((t) => t.trim().replace(/^#/, '').toLowerCase()).filter(Boolean))].slice(0, 30);
const searchText = (...parts: (string | undefined | null)[]) => normalize(parts.filter(Boolean).join(' '));

const meta = (r: Row) => ({ id: str(r.id), createdAt: str(r.created_at), updatedAt: str(r.updated_at), deletedAt: strOrNull(r.deleted_at), rev: Number(r.rev) });

const toReference = (r: Row): JournalReference => ({
  ...meta(r), key: { kind: r.kind as EntityKey['kind'], id: str(r.entity_id) }, label: str(r.label), subtitle: str(r.subtitle),
  annotation: str(r.annotation), annotationUpdatedAt: strOrNull(r.annotation_updated_at), tags: json(r.tags, []), pinned: bool(r.pinned), accessedAt: strOrNull(r.accessed_at),
});
const toCollection = (r: Row): JournalCollection => ({
  ...meta(r), title: str(r.title), description: str(r.description), cover: strOrNull(r.cover), accent: strOrNull(r.accent), tags: json(r.tags, []),
  privacy: 'private', pinned: bool(r.pinned), parentId: strOrNull(r.parent_id), position: Number(r.position),
});
const toDocument = (r: Row): JournalDocument => {
  const parsed = docContentSchema.safeParse(json(r.content, null));
  return {
    ...meta(r), kind: r.kind as DocKind, title: str(r.title), subtitle: str(r.subtitle), status: r.status as DocStatus,
    content: parsed.success ? parsed.data : emptyContent(), cover: strOrNull(r.cover), tags: json(r.tags, []), pinned: bool(r.pinned),
    platform: str(r.platform) || DEFAULT_PLATFORM, investigationId: strOrNull(r.investigation_id), sourceId: strOrNull(r.source_id),
    wordCount: Number(r.word_count), conflict: bool(r.conflict), publishedAt: strOrNull(r.published_at),
  };
};
const toInvestigation = (r: Row): JournalInvestigation => ({
  ...meta(r), title: str(r.title), description: str(r.description), question: str(r.question), status: r.status as JournalInvestigation['status'],
  cover: strOrNull(r.cover), tags: json(r.tags, []), pinned: bool(r.pinned),
});
const toInvItem = (r: Row): InvestigationItem => ({
  ...meta(r), investigationId: str(r.investigation_id), kind: r.kind as InvItemKind, body: str(r.body), target: strOrNull(r.target),
  provenance: r.provenance as Provenance, status: r.status as InvItemStatus, position: Number(r.position),
});
const toAttachment = (r: Row): JournalAttachment => ({
  ...meta(r), uri: str(r.uri), thumbUri: strOrNull(r.thumb_uri), width: Number(r.width), height: Number(r.height), mime: str(r.mime),
  bytes: Number(r.bytes), caption: str(r.caption), alt: str(r.alt), source: r.source as JournalAttachment['source'],
  uploadState: r.upload_state as JournalAttachment['uploadState'], remotePath: strOrNull(r.remote_path),
});
const toVersion = (r: Row): DocumentVersion => {
  const parsed = docContentSchema.safeParse(json(r.content, null));
  return {
    id: str(r.id), documentId: str(r.document_id), createdAt: str(r.created_at), reason: r.reason as VersionReason, label: str(r.label),
    title: str(r.title), subtitle: str(r.subtitle), content: parsed.success ? parsed.data : emptyContent(), hash: str(r.hash), wordCount: Number(r.word_count),
  };
};
const toItem = (r: Row): CollectionItem => ({
  collectionId: str(r.collection_id), itemType: r.item_type as CollectionItemType, itemId: str(r.item_id), position: Number(r.position), addedAt: str(r.created_at),
});
const toLink = (r: Row): JournalLink => ({
  id: str(r.id), fromType: r.from_type as NodeType, fromId: str(r.from_id), toType: r.to_type as NodeType, toId: str(r.to_id), note: str(r.note), createdAt: str(r.created_at),
});

/** Columns each synced table exposes to the sync engine (everything but local bookkeeping). */
const LOCAL_ONLY = new Set(['synced_rev', 'search']);

export type SortKey = 'saved' | 'modified' | 'title' | 'type';

export interface ReferenceQuery {
  kind?: EntityKey['kind'];
  collectionId?: string;
  tag?: string;
  pinned?: boolean;
  query?: string;
  sort?: SortKey;
  includeDeleted?: boolean;
}

export interface DocumentQuery {
  kinds?: DocKind[];
  statuses?: DocStatus[];
  collectionId?: string;
  investigationId?: string;
  tag?: string;
  query?: string;
  sort?: 'modified' | 'created' | 'title';
  includeArchived?: boolean;
}

export type SearchType = 'reference' | 'collection' | 'document' | 'investigation' | 'tag';
export interface JournalSearchHit {
  type: SearchType;
  id: string;
  title: string;
  /** Text around the match. */
  snippet: string;
  detail: string;
  score: number;
  updatedAt: string;
}

export const backupSchema = z.object({
  format: z.literal('shinobi-journal-backup'),
  version: z.literal(1),
  exportedAt: z.string(),
  tables: z.record(z.string(), z.array(z.record(z.string(), z.union([z.string(), z.number(), z.null()])))),
  /** attachment id → base64 file contents, when images were included */
  files: z.record(z.string(), z.string()).optional(),
});
export type JournalBackup = z.infer<typeof backupSchema>;

const BACKUP_TABLES = [...SYNC_TABLES, 'j_versions', 'j_activity'] as const;

export class JournalStore {
  readonly db: SqlDriver;
  private clock: Clock;
  private listeners = new Set<() => void>();
  private batchDepth = 0;

  constructor(db: SqlDriver, clock: Clock = systemClock) {
    this.db = db;
    this.clock = clock;
    db.exec('PRAGMA foreign_keys = ON');
    migrate(db);
    // An upload interrupted by the app closing is retried, not left "uploading" forever.
    db.run(`UPDATE j_attachments SET upload_state = 'pending' WHERE upload_state = 'uploading'`);
  }

  /* ------------------------------ plumbing ------------------------------ */

  now(): string { return this.clock(); }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  private notify() {
    if (this.batchDepth > 0) return; // the outermost batch notifies once it commits
    for (const l of this.listeners) l();
  }

  /** Runs several writes atomically (one transaction) and notifies listeners once. Nested calls join the outer one. */
  batch<T>(fn: () => T): T {
    if (this.batchDepth > 0) return fn();
    let out!: T;
    this.batchDepth = 1;
    try {
      this.db.transaction(() => { out = fn(); });
    } finally {
      this.batchDepth = 0;
    }
    this.notify();
    return out;
  }

  private write(fn: () => void) {
    this.batch(fn);
  }

  private enqueue(table: SyncTable, id: string) {
    const r = this.db.get<{ rev: number }>(`SELECT rev FROM ${table} WHERE id = ?`, [id]);
    if (!r) return;
    this.db.run(
      `INSERT INTO j_outbox (table_name, row_id, rev, created_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(table_name, row_id) DO UPDATE SET rev = excluded.rev, attempts = 0, last_error = NULL, next_attempt_at = NULL`,
      [table, id, Number(r.rev), this.now()],
    );
  }

  /** Generic patch for a synced table: bumps rev and updated_at, queues for sync. */
  private patch(table: SyncTable, id: string, cols: Record<string, SqlValue>) {
    const keys = Object.keys(cols);
    const sets = keys.map((k) => `${k} = ?`).join(', ');
    this.db.run(`UPDATE ${table} SET ${sets}${sets ? ', ' : ''}updated_at = ?, rev = rev + 1 WHERE id = ?`, [...keys.map((k) => cols[k]), this.now(), id]);
    this.enqueue(table, id);
  }

  private insert(table: SyncTable, cols: Record<string, SqlValue>) {
    const t = this.now();
    const all: Record<string, SqlValue> = { created_at: t, updated_at: t, ...cols };
    const keys = Object.keys(all);
    this.db.run(`INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`, keys.map((k) => all[k]));
    this.enqueue(table, String(cols.id));
  }

  private log(verb: ActivityVerb, itemType: Activity['itemType'], itemId: string, title: string) {
    // Repeated updates to the same item within ten minutes are one activity, not a stream.
    if (verb === 'updated') {
      const last = this.db.get<Row>(`SELECT id, at, verb, item_id FROM j_activity ORDER BY at DESC, rowid DESC LIMIT 1`);
      if (last && last.item_id === itemId && (last.verb === 'updated' || last.verb === 'created') && Date.parse(this.now()) - Date.parse(str(last.at)) < 600_000) {
        this.db.run(`UPDATE j_activity SET at = ?, title = ? WHERE id = ?`, [this.now(), title, str(last.id)]);
        return;
      }
    }
    this.db.run(`INSERT INTO j_activity (id, at, verb, item_type, item_id, title) VALUES (?, ?, ?, ?, ?, ?)`, [newId(), this.now(), verb, itemType, itemId, title]);
    this.db.run(`DELETE FROM j_activity WHERE id IN (SELECT id FROM j_activity ORDER BY at DESC LIMIT -1 OFFSET 500)`);
  }

  getMeta(key: string): string | null {
    return this.db.get<{ value: string }>(`SELECT value FROM j_meta WHERE key = ?`, [key])?.value ?? null;
  }
  setMeta(key: string, value: string) {
    this.db.run(`INSERT INTO j_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, value]);
  }

  /* ------------------------------ references ------------------------------ */

  getReference(id: string): JournalReference | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_references WHERE id = ?`, [id]);
    return r ? toReference(r) : undefined;
  }

  referenceByKey(key: EntityKey): JournalReference | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_references WHERE kind = ? AND entity_id = ? AND deleted_at IS NULL`, [key.kind, key.id]);
    return r ? toReference(r) : undefined;
  }

  /**
   * Saves a canonical record to the Library. Saving something already saved
   * never creates a duplicate: it returns the existing reference (adding any
   * new collections, tags or annotation). A reference removed earlier is
   * brought back with its old annotation intact.
   */
  saveReference(input: {
    key: EntityKey; label: string; subtitle?: string; annotation?: string; tags?: string[]; pinned?: boolean; collectionIds?: string[];
  }): { reference: JournalReference; created: boolean; restored: boolean } {
    let created = false;
    let restored = false;
    let id = '';
    this.write(() => {
      const live = this.referenceByKey(input.key);
      const removed = live ? undefined : this.db.get<Row>(
        `SELECT * FROM j_references WHERE kind = ? AND entity_id = ? AND deleted_at IS NOT NULL ORDER BY deleted_at DESC LIMIT 1`, [input.key.kind, input.key.id],
      );
      if (live) {
        id = live.id;
        const cols: Record<string, SqlValue> = { label: input.label };
        if (input.tags?.length) cols.tags = JSON.stringify(cleanTags([...live.tags, ...input.tags]));
        if (input.annotation?.trim() && input.annotation.trim() !== live.annotation) {
          cols.annotation = live.annotation ? `${live.annotation}\n\n${input.annotation.trim()}` : input.annotation.trim();
          cols.annotation_updated_at = this.now();
        }
        if (input.pinned) cols.pinned = 1;
        cols.search = searchText(input.label, input.subtitle ?? live.subtitle, String(cols.annotation ?? live.annotation), (json<string[]>(cols.tags ?? null, live.tags)).join(' '));
        this.patch('j_references', id, cols);
      } else if (removed) {
        id = str(removed.id);
        restored = true;
        const r = toReference(removed);
        const tags = cleanTags([...r.tags, ...(input.tags ?? [])]);
        const annotation = [r.annotation, input.annotation?.trim()].filter(Boolean).join('\n\n');
        this.patch('j_references', id, {
          deleted_at: null, label: input.label, subtitle: input.subtitle ?? r.subtitle, tags: JSON.stringify(tags), annotation,
          pinned: input.pinned ? 1 : Number(r.pinned), search: searchText(input.label, input.subtitle, annotation, tags.join(' ')),
        });
        this.log('saved', 'reference', id, input.label);
      } else {
        id = newId();
        created = true;
        const tags = cleanTags(input.tags ?? []);
        const annotation = input.annotation?.trim() ?? '';
        this.insert('j_references', {
          id, kind: input.key.kind, entity_id: input.key.id, label: input.label, subtitle: input.subtitle ?? '', annotation,
          annotation_updated_at: annotation ? this.now() : null, tags: JSON.stringify(tags), pinned: input.pinned ? 1 : 0,
          search: searchText(input.label, input.subtitle, annotation, tags.join(' ')),
        });
        this.log('saved', 'reference', id, input.label);
      }
      for (const c of input.collectionIds ?? []) this.addToCollection(c, 'reference', id);
    });
    return { reference: this.getReference(id)!, created, restored };
  }

  updateReference(id: string, patch: Partial<Pick<JournalReference, 'annotation' | 'tags' | 'pinned' | 'label' | 'subtitle'>>) {
    const cur = this.getReference(id);
    if (!cur) return;
    this.write(() => {
      const next = { ...cur, ...patch, tags: patch.tags ? cleanTags(patch.tags) : cur.tags };
      const cols: Record<string, SqlValue> = {
        label: next.label, subtitle: next.subtitle, annotation: next.annotation, tags: JSON.stringify(next.tags), pinned: next.pinned ? 1 : 0,
        search: searchText(next.label, next.subtitle, next.annotation, next.tags.join(' ')),
      };
      if (patch.annotation !== undefined && patch.annotation !== cur.annotation) cols.annotation_updated_at = this.now();
      this.patch('j_references', id, cols);
      if (patch.annotation !== undefined && patch.annotation !== cur.annotation) this.log('annotated', 'reference', id, next.label);
    });
  }

  /** Marks a reference as opened (feeds "Recently accessed"). Not a content change, so it is not synced. */
  touchReference(id: string) {
    this.db.run(`UPDATE j_references SET accessed_at = ? WHERE id = ?`, [this.now(), id]);
  }

  /** Removes a reference from the Library and its collections. Recoverable with `restoreReference`. */
  removeReference(id: string) {
    const cur = this.getReference(id);
    if (!cur || cur.deletedAt) return;
    this.write(() => {
      this.patch('j_references', id, { deleted_at: this.now() });
      for (const m of this.db.all<Row>(`SELECT id FROM j_collection_items WHERE item_type = 'reference' AND item_id = ? AND deleted_at IS NULL`, [id])) {
        this.patch('j_collection_items', str(m.id), { deleted_at: this.now() });
      }
      this.log('deleted', 'reference', id, cur.label);
    });
  }

  restoreReference(id: string) {
    const cur = this.getReference(id);
    if (!cur?.deletedAt) return;
    if (this.referenceByKey(cur.key)) return; // saved again since; the live one wins
    this.write(() => {
      this.patch('j_references', id, { deleted_at: null });
      // Bring back the memberships removed together with it.
      for (const m of this.db.all<Row>(`SELECT id FROM j_collection_items WHERE item_type = 'reference' AND item_id = ? AND deleted_at = ?`, [id, cur.deletedAt])) {
        this.patch('j_collection_items', str(m.id), { deleted_at: null });
      }
    });
  }

  listReferences(q: ReferenceQuery = {}): JournalReference[] {
    const where: string[] = [q.includeDeleted ? '1 = 1' : 'r.deleted_at IS NULL'];
    const params: SqlValue[] = [];
    let join = '';
    if (q.kind) { where.push('r.kind = ?'); params.push(q.kind); }
    if (q.pinned) where.push('r.pinned = 1');
    if (q.tag) { where.push(`r.tags LIKE ?`); params.push(`%"${q.tag.toLowerCase()}"%`); }
    if (q.collectionId) {
      join = `JOIN j_collection_items ci ON ci.item_type = 'reference' AND ci.item_id = r.id AND ci.deleted_at IS NULL AND ci.collection_id = ?`;
      params.unshift(q.collectionId);
    }
    if (q.query?.trim()) {
      for (const w of normalize(q.query).split(' ').filter(Boolean)) { where.push('r.search LIKE ?'); params.push(`%${w}%`); }
    }
    const order = q.sort === 'title' ? 'r.label COLLATE NOCASE ASC'
      : q.sort === 'type' ? 'r.kind ASC, r.label COLLATE NOCASE ASC'
        : q.sort === 'modified' ? 'r.updated_at DESC'
          : q.collectionId ? 'ci.position ASC' : 'r.created_at DESC';
    return this.db.all<Row>(`SELECT r.* FROM j_references r ${join} WHERE ${where.join(' AND ')} ORDER BY r.pinned DESC, ${order}`, params).map(toReference);
  }

  recentlyAccessed(limit = 8): JournalReference[] {
    return this.db.all<Row>(`SELECT * FROM j_references WHERE deleted_at IS NULL AND accessed_at IS NOT NULL ORDER BY accessed_at DESC LIMIT ?`, [limit]).map(toReference);
  }

  /**
   * Saved references that look like the same thing under different records
   * (identical normalised names). Exact duplicates are impossible — the
   * database enforces one live reference per canonical record.
   */
  duplicateGroups(): JournalReference[][] {
    const groups = new Map<string, JournalReference[]>();
    for (const r of this.listReferences()) {
      const k = normalize(r.label);
      groups.set(k, [...(groups.get(k) ?? []), r]);
    }
    return [...groups.values()].filter((g) => g.length > 1);
  }

  counts(): { references: number; collections: number; documents: number; investigations: number; attachments: number; byKind: Record<string, number> } {
    const n = (sql: string) => Number(this.db.get<{ n: number }>(sql)?.n ?? 0);
    const byKind: Record<string, number> = {};
    for (const r of this.db.all<{ kind: string; n: number }>(`SELECT kind, COUNT(*) n FROM j_references WHERE deleted_at IS NULL GROUP BY kind`)) byKind[r.kind] = Number(r.n);
    return {
      references: n(`SELECT COUNT(*) n FROM j_references WHERE deleted_at IS NULL`),
      collections: n(`SELECT COUNT(*) n FROM j_collections WHERE deleted_at IS NULL`),
      documents: n(`SELECT COUNT(*) n FROM j_documents WHERE deleted_at IS NULL`),
      investigations: n(`SELECT COUNT(*) n FROM j_investigations WHERE deleted_at IS NULL`),
      attachments: n(`SELECT COUNT(*) n FROM j_attachments WHERE deleted_at IS NULL`),
      byKind,
    };
  }

  /* ------------------------------ collections ------------------------------ */

  getCollection(id: string): JournalCollection | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_collections WHERE id = ?`, [id]);
    return r ? toCollection(r) : undefined;
  }

  createCollection(input: { title: string; description?: string; accent?: string | null; tags?: string[]; parentId?: string | null; cover?: string | null; pinned?: boolean }): JournalCollection {
    const id = newId();
    const title = input.title.trim() || 'Untitled collection';
    if (input.parentId) this.assertNestable(input.parentId, id);
    this.write(() => {
      const max = Number(this.db.get<{ m: number }>(`SELECT MAX(position) m FROM j_collections WHERE parent_id IS ?`, [input.parentId ?? null])?.m ?? 0);
      const tags = cleanTags(input.tags ?? []);
      this.insert('j_collections', {
        id, title, description: input.description ?? '', accent: input.accent ?? null, tags: JSON.stringify(tags), parent_id: input.parentId ?? null,
        cover: input.cover ?? null, pinned: input.pinned ? 1 : 0, position: max + 1, search: searchText(title, input.description, tags.join(' ')),
      });
      this.log('created', 'collection', id, title);
    });
    return this.getCollection(id)!;
  }

  /** Collections nest one level deep: a subcollection cannot hold further subcollections. Keeps navigation simple on a phone. */
  private assertNestable(parentId: string, childId: string) {
    const parent = this.getCollection(parentId);
    if (!parent || parent.deletedAt) throw new Error('Parent collection not found');
    if (parent.parentId) throw new Error('Subcollections cannot contain further subcollections');
    if (parentId === childId) throw new Error('A collection cannot contain itself');
    const children = this.db.get<{ n: number }>(`SELECT COUNT(*) n FROM j_collections WHERE parent_id = ? AND deleted_at IS NULL`, [childId]);
    if (Number(children?.n ?? 0) > 0) throw new Error('A collection with subcollections cannot become a subcollection');
  }

  updateCollection(id: string, patch: Partial<Pick<JournalCollection, 'title' | 'description' | 'cover' | 'accent' | 'tags' | 'pinned' | 'parentId'>>) {
    const cur = this.getCollection(id);
    if (!cur) return;
    if (patch.parentId) this.assertNestable(patch.parentId, id);
    const next = { ...cur, ...patch, tags: patch.tags ? cleanTags(patch.tags) : cur.tags };
    this.write(() => {
      this.patch('j_collections', id, {
        title: next.title.trim() || cur.title, description: next.description, cover: next.cover, accent: next.accent, tags: JSON.stringify(next.tags),
        pinned: next.pinned ? 1 : 0, parent_id: next.parentId, search: searchText(next.title, next.description, next.tags.join(' ')),
      });
      this.log('updated', 'collection', id, next.title);
    });
  }

  /** Deletes a collection. Its contents are untouched (they live in the Library); subcollections move up a level. Recoverable. */
  deleteCollection(id: string) {
    const cur = this.getCollection(id);
    if (!cur || cur.deletedAt) return;
    this.write(() => {
      this.patch('j_collections', id, { deleted_at: this.now() });
      for (const c of this.db.all<Row>(`SELECT id FROM j_collections WHERE parent_id = ? AND deleted_at IS NULL`, [id])) {
        this.patch('j_collections', str(c.id), { parent_id: cur.parentId });
      }
      this.log('deleted', 'collection', id, cur.title);
    });
  }

  restoreCollection(id: string) {
    const cur = this.getCollection(id);
    if (!cur?.deletedAt) return;
    this.write(() => this.patch('j_collections', id, { deleted_at: null }));
  }

  listCollections(opts: { parentId?: string | null; pinned?: boolean; query?: string; includeDeleted?: boolean } = {}): JournalCollection[] {
    const where: string[] = [opts.includeDeleted ? '1 = 1' : 'deleted_at IS NULL'];
    const params: SqlValue[] = [];
    if (opts.parentId !== undefined) { where.push('parent_id IS ?'); params.push(opts.parentId); }
    if (opts.pinned) where.push('pinned = 1');
    if (opts.query?.trim()) for (const w of normalize(opts.query).split(' ')) { where.push('search LIKE ?'); params.push(`%${w}%`); }
    return this.db.all<Row>(`SELECT * FROM j_collections WHERE ${where.join(' AND ')} ORDER BY pinned DESC, position ASC`, params).map(toCollection);
  }

  deletedCollections(): JournalCollection[] {
    return this.db.all<Row>(`SELECT * FROM j_collections WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC LIMIT 30`).map(toCollection);
  }

  moveCollection(id: string, delta: number) {
    const c = this.getCollection(id);
    if (!c) return;
    const siblings = this.listCollections({ parentId: c.parentId });
    const i = siblings.findIndex((s) => s.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= siblings.length) return;
    this.write(() => {
      this.patch('j_collections', siblings[i].id, { position: siblings[j].position });
      this.patch('j_collections', siblings[j].id, { position: siblings[i].position });
    });
  }

  addToCollection(collectionId: string, itemType: CollectionItemType, itemId: string) {
    const id = `${collectionId}:${itemType}:${itemId}`;
    this.write(() => {
      const existing = this.db.get<Row>(`SELECT * FROM j_collection_items WHERE id = ?`, [id]);
      const max = Number(this.db.get<{ m: number }>(`SELECT MAX(position) m FROM j_collection_items WHERE collection_id = ? AND deleted_at IS NULL`, [collectionId])?.m ?? 0);
      if (existing && existing.deleted_at == null) return;
      if (existing) this.patch('j_collection_items', id, { deleted_at: null, position: max + 1 });
      else this.insert('j_collection_items', { id, collection_id: collectionId, item_type: itemType, item_id: itemId, position: max + 1 });
      this.patch('j_collections', collectionId, {});
    });
  }

  removeFromCollection(collectionId: string, itemType: CollectionItemType, itemId: string) {
    const id = `${collectionId}:${itemType}:${itemId}`;
    this.write(() => {
      const r = this.db.get<Row>(`SELECT id FROM j_collection_items WHERE id = ? AND deleted_at IS NULL`, [id]);
      if (!r) return;
      this.patch('j_collection_items', id, { deleted_at: this.now() });
      this.patch('j_collections', collectionId, {});
    });
  }

  collectionItems(collectionId: string): CollectionItem[] {
    return this.db.all<Row>(`SELECT * FROM j_collection_items WHERE collection_id = ? AND deleted_at IS NULL ORDER BY position ASC`, [collectionId]).map(toItem);
  }

  /** Moves an item up or down by `delta` places within a collection (accessible alternative to dragging). */
  moveInCollection(collectionId: string, itemType: CollectionItemType, itemId: string, delta: number) {
    const items = this.collectionItems(collectionId);
    const i = items.findIndex((x) => x.itemType === itemType && x.itemId === itemId);
    const j = Math.max(0, Math.min(items.length - 1, i + delta));
    if (i < 0 || i === j) return;
    const next = items.slice();
    const [moved] = next.splice(i, 1);
    next.splice(j, 0, moved);
    this.reorderCollection(collectionId, next);
  }

  /** Sets an explicit order (drag and drop). Items not listed keep their relative order after the listed ones. */
  reorderCollection(collectionId: string, ordered: { itemType: CollectionItemType; itemId: string }[]) {
    const items = this.collectionItems(collectionId);
    const keyOf = (x: { itemType: string; itemId: string }) => `${x.itemType}:${x.itemId}`;
    const rank = new Map(ordered.map((x, i) => [keyOf(x), i]));
    const sorted = [...items].sort((a, b) => (rank.get(keyOf(a)) ?? 1e9 + a.position) - (rank.get(keyOf(b)) ?? 1e9 + b.position));
    this.write(() => sorted.forEach((x, i) => { if (x.position !== i + 1) this.patch('j_collection_items', `${collectionId}:${keyOf(x)}`, { position: i + 1 }); }));
  }

  collectionsOf(itemType: CollectionItemType, itemId: string): JournalCollection[] {
    return this.db.all<Row>(
      `SELECT c.* FROM j_collections c JOIN j_collection_items ci ON ci.collection_id = c.id AND ci.deleted_at IS NULL
       WHERE ci.item_type = ? AND ci.item_id = ? AND c.deleted_at IS NULL ORDER BY c.title COLLATE NOCASE`, [itemType, itemId],
    ).map(toCollection);
  }

  collectionCount(collectionId: string): number {
    return Number(this.db.get<{ n: number }>(
      `SELECT COUNT(*) n FROM j_collection_items ci WHERE ci.collection_id = ? AND ci.deleted_at IS NULL AND (
         (ci.item_type = 'reference' AND EXISTS (SELECT 1 FROM j_references r WHERE r.id = ci.item_id AND r.deleted_at IS NULL)) OR
         (ci.item_type = 'document' AND EXISTS (SELECT 1 FROM j_documents d WHERE d.id = ci.item_id AND d.deleted_at IS NULL)) OR
         (ci.item_type = 'investigation' AND EXISTS (SELECT 1 FROM j_investigations i WHERE i.id = ci.item_id AND i.deleted_at IS NULL)))`, [collectionId],
    )?.n ?? 0);
  }

  /* ------------------------------ documents ------------------------------ */

  getDocument(id: string): JournalDocument | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_documents WHERE id = ?`, [id]);
    return r ? toDocument(r) : undefined;
  }

  createDocument(input: {
    kind: DocKind; title?: string; subtitle?: string; content?: DocContent; investigationId?: string | null; sourceId?: string | null;
    platform?: string; tags?: string[]; collectionIds?: string[]; status?: DocStatus;
  }): JournalDocument {
    const id = newId();
    const content = input.content ?? (input.kind === 'thread' ? { v: 1 as const, blocks: [], posts: [blankPost()] } : emptyContent());
    this.write(() => {
      const tags = cleanTags(input.tags ?? []);
      const title = input.title?.trim() ?? '';
      this.insert('j_documents', {
        id, kind: input.kind, title, subtitle: input.subtitle ?? '', status: input.status ?? 'draft', content: JSON.stringify(content),
        tags: JSON.stringify(tags), platform: input.platform ?? DEFAULT_PLATFORM, investigation_id: input.investigationId ?? null, source_id: input.sourceId ?? null,
        word_count: stats(content, input.kind).words, search: searchText(title, input.subtitle, documentText(content, input.kind), tags.join(' ')),
      });
      for (const c of input.collectionIds ?? []) this.addToCollection(c, 'document', id);
      // Notes become investigation material; threads and essays are the investigation's writing (listed by investigation_id).
      if (input.investigationId && input.kind === 'note') this.addInvestigationItem(input.investigationId, { kind: 'document', target: id, body: '' });
      this.log('created', 'document', id, title || 'Untitled');
    });
    return this.getDocument(id)!;
  }

  /**
   * Saves document changes. `checkpoint` asks for a version: 'auto' follows
   * the checkpoint policy (versions.ts), 'manual' always records one.
   */
  updateDocument(
    id: string,
    patch: Partial<Pick<JournalDocument, 'title' | 'subtitle' | 'content' | 'cover' | 'tags' | 'pinned' | 'platform' | 'status' | 'investigationId'>>,
    opts: { checkpoint?: 'auto' | 'manual'; label?: string } = {},
  ): JournalDocument | undefined {
    const cur = this.getDocument(id);
    if (!cur) return undefined;
    const next = { ...cur, ...patch, tags: patch.tags ? cleanTags(patch.tags) : cur.tags };
    const content = docContentSchema.parse(next.content);
    this.write(() => {
      const statusChanged = patch.status && patch.status !== cur.status;
      this.patch('j_documents', id, {
        title: next.title, subtitle: next.subtitle, content: JSON.stringify(content), cover: next.cover, tags: JSON.stringify(next.tags),
        pinned: next.pinned ? 1 : 0, platform: next.platform, status: next.status, investigation_id: next.investigationId,
        word_count: stats(content, next.kind).words,
        published_at: statusChanged && next.status === 'published' ? this.now() : cur.publishedAt,
        search: searchText(next.title, next.subtitle, documentText(content, next.kind), next.tags.join(' ')),
      });
      if (opts.checkpoint || statusChanged) this.checkpoint(id, statusChanged && !opts.checkpoint ? 'auto' : opts.checkpoint ?? 'auto', opts.label);
      if (statusChanged && next.status === 'published') this.log('published', 'document', id, next.title || 'Untitled');
      else if (statusChanged && next.status === 'ready') this.log('completed', 'document', id, next.title || 'Untitled');
      else this.log('updated', 'document', id, next.title || 'Untitled');
    });
    return this.getDocument(id);
  }

  listDocuments(q: DocumentQuery = {}): JournalDocument[] {
    const where = ['d.deleted_at IS NULL'];
    const params: SqlValue[] = [];
    let join = '';
    if (q.kinds?.length) { where.push(`d.kind IN (${q.kinds.map(() => '?').join(',')})`); params.push(...q.kinds); }
    if (q.statuses?.length) { where.push(`d.status IN (${q.statuses.map(() => '?').join(',')})`); params.push(...q.statuses); }
    else if (!q.includeArchived) where.push(`d.status <> 'archived'`);
    if (q.investigationId) { where.push('d.investigation_id = ?'); params.push(q.investigationId); }
    if (q.tag) { where.push('d.tags LIKE ?'); params.push(`%"${q.tag.toLowerCase()}"%`); }
    if (q.collectionId) {
      join = `JOIN j_collection_items ci ON ci.item_type = 'document' AND ci.item_id = d.id AND ci.deleted_at IS NULL AND ci.collection_id = ?`;
      params.unshift(q.collectionId);
    }
    if (q.query?.trim()) for (const w of normalize(q.query).split(' ')) { where.push('d.search LIKE ?'); params.push(`%${w}%`); }
    const order = q.sort === 'title' ? 'd.title COLLATE NOCASE ASC' : q.sort === 'created' ? 'd.created_at DESC' : 'd.updated_at DESC';
    return this.db.all<Row>(`SELECT d.* FROM j_documents d ${join} WHERE ${where.join(' AND ')} ORDER BY d.pinned DESC, ${order}`, params).map(toDocument);
  }

  /** Copies a document (content, tags, collections). The copy starts as a draft. */
  duplicateDocument(id: string): JournalDocument | undefined {
    const cur = this.getDocument(id);
    if (!cur) return undefined;
    return this.batch(() => {
      const copy = this.createDocument({
        kind: cur.kind, title: `${cur.title || 'Untitled'} (copy)`, subtitle: cur.subtitle, content: cur.content, platform: cur.platform, tags: cur.tags,
        investigationId: cur.investigationId, sourceId: cur.id, collectionIds: this.collectionsOf('document', id).map((c) => c.id),
      });
      return copy;
    });
  }

  /**
   * Makes a new document of another kind from an existing one. The source is
   * left exactly as it was (a version of it is recorded for good measure).
   */
  convertDocument(id: string, to: DocKind): JournalDocument | undefined {
    const cur = this.getDocument(id);
    if (!cur) return undefined;
    return this.batch(() => {
      this.checkpoint(id, 'conversion');
      const doc = this.createDocument({
        kind: to, title: cur.title, subtitle: cur.subtitle, content: convertContent(cur.content, cur.kind, to, cur.platform), platform: cur.platform,
        tags: cur.tags, investigationId: cur.investigationId, sourceId: cur.id, collectionIds: this.collectionsOf('document', id).map((c) => c.id),
      });
      this.link('document', doc.id, 'document', cur.id, 'Started from');
      this.log('converted', 'document', doc.id, doc.title || 'Untitled');
      return doc;
    });
  }

  /** Soft delete. Recoverable from Recently deleted. */
  deleteDocument(id: string) {
    const cur = this.getDocument(id);
    if (!cur || cur.deletedAt) return;
    this.write(() => {
      this.checkpoint(id, 'manual', 'Before deleting');
      this.patch('j_documents', id, { deleted_at: this.now() });
      this.log('deleted', 'document', id, cur.title || 'Untitled');
    });
  }

  restoreDocument(id: string) {
    const cur = this.getDocument(id);
    if (!cur?.deletedAt) return;
    this.write(() => this.patch('j_documents', id, { deleted_at: null }));
  }

  deletedDocuments(): JournalDocument[] {
    return this.db.all<Row>(`SELECT * FROM j_documents WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC LIMIT 30`).map(toDocument);
  }

  /* ------------------------------ versions ------------------------------ */

  /** Records a version if the policy says so. Returns the version, or undefined when skipped as redundant. */
  checkpoint(documentId: string, reason: VersionReason, label = ''): DocumentVersion | undefined {
    const doc = this.getDocument(documentId);
    if (!doc) return undefined;
    const body = JSON.stringify({ t: doc.title, s: doc.subtitle, c: doc.content });
    const hash = hashText(body);
    const lastRow = this.db.get<Row>(`SELECT created_at, hash, word_count, reason FROM j_versions WHERE document_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1`, [documentId]);
    const last = lastRow ? { createdAt: str(lastRow.created_at), hash: str(lastRow.hash), wordCount: Number(lastRow.word_count), reason: str(lastRow.reason) } : undefined;
    const policyReason = reason === 'auto' ? 'auto' : reason;
    if (!shouldCheckpoint(policyReason, last, { hash, wordCount: doc.wordCount }, this.now())) {
      // An identical manual save point just names the existing one.
      if (reason === 'manual' && label && last?.hash === hash) {
        this.db.run(`UPDATE j_versions SET label = ? WHERE document_id = ? AND hash = ? AND created_at = ?`, [label, documentId, hash, last.createdAt]);
      }
      return undefined;
    }
    const id = newId();
    this.db.run(
      `INSERT INTO j_versions (id, document_id, created_at, reason, label, title, subtitle, content, hash, word_count) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [id, documentId, this.now(), reason, label, doc.title, doc.subtitle, JSON.stringify(doc.content), hash, doc.wordCount],
    );
    this.db.run(
      `DELETE FROM j_versions WHERE id IN (SELECT id FROM j_versions WHERE document_id = ? AND reason = 'auto' ORDER BY created_at DESC, rowid DESC LIMIT -1 OFFSET ?)`,
      [documentId, MAX_AUTO_VERSIONS],
    );
    return this.getVersion(id);
  }

  /** Explicit save point from the editor. Always kept. */
  savePoint(documentId: string, label = ''): DocumentVersion | undefined {
    let v: DocumentVersion | undefined;
    this.write(() => { v = this.checkpoint(documentId, 'manual', label); });
    return v;
  }

  getVersion(id: string): DocumentVersion | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_versions WHERE id = ?`, [id]);
    return r ? toVersion(r) : undefined;
  }

  listVersions(documentId: string): DocumentVersion[] {
    return this.db.all<Row>(`SELECT * FROM j_versions WHERE document_id = ? ORDER BY created_at DESC, rowid DESC`, [documentId]).map(toVersion);
  }

  /** Restores a version. The current state is kept as a "before restoring" version first, so restoring is itself undoable. */
  restoreVersion(versionId: string): JournalDocument | undefined {
    const v = this.getVersion(versionId);
    if (!v) return undefined;
    return this.batch(() => {
      this.checkpoint(v.documentId, 'before-restore', 'Before restoring');
      const doc = this.updateDocument(v.documentId, { title: v.title, subtitle: v.subtitle, content: v.content });
      this.log('restored', 'document', v.documentId, v.title || 'Untitled');
      return doc;
    });
  }

  /* ------------------------------ investigations ------------------------------ */

  getInvestigation(id: string): JournalInvestigation | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_investigations WHERE id = ?`, [id]);
    return r ? toInvestigation(r) : undefined;
  }

  createInvestigation(input: { title: string; question?: string; description?: string; tags?: string[]; collectionIds?: string[] }): JournalInvestigation {
    const id = newId();
    const title = input.title.trim() || 'Untitled investigation';
    this.write(() => {
      const tags = cleanTags(input.tags ?? []);
      this.insert('j_investigations', {
        id, title, question: input.question ?? '', description: input.description ?? '', tags: JSON.stringify(tags),
        search: searchText(title, input.question, input.description, tags.join(' ')),
      });
      for (const c of input.collectionIds ?? []) this.addToCollection(c, 'investigation', id);
      this.log('created', 'investigation', id, title);
    });
    return this.getInvestigation(id)!;
  }

  updateInvestigation(id: string, patch: Partial<Pick<JournalInvestigation, 'title' | 'question' | 'description' | 'status' | 'cover' | 'tags' | 'pinned'>>) {
    const cur = this.getInvestigation(id);
    if (!cur) return;
    const next = { ...cur, ...patch, tags: patch.tags ? cleanTags(patch.tags) : cur.tags };
    this.write(() => {
      this.patch('j_investigations', id, {
        title: next.title.trim() || cur.title, question: next.question, description: next.description, status: next.status, cover: next.cover,
        tags: JSON.stringify(next.tags), pinned: next.pinned ? 1 : 0, search: searchText(next.title, next.question, next.description, next.tags.join(' ')),
      });
      this.log(patch.status === 'concluded' && cur.status !== 'concluded' ? 'completed' : 'updated', 'investigation', id, next.title);
    });
  }

  deleteInvestigation(id: string) {
    const cur = this.getInvestigation(id);
    if (!cur || cur.deletedAt) return;
    this.write(() => { this.patch('j_investigations', id, { deleted_at: this.now() }); this.log('deleted', 'investigation', id, cur.title); });
  }

  restoreInvestigation(id: string) {
    if (!this.getInvestigation(id)?.deletedAt) return;
    this.write(() => this.patch('j_investigations', id, { deleted_at: null }));
  }

  listInvestigations(opts: { query?: string; status?: JournalInvestigation['status'] } = {}): JournalInvestigation[] {
    const where = ['deleted_at IS NULL'];
    const params: SqlValue[] = [];
    if (opts.status) { where.push('status = ?'); params.push(opts.status); }
    if (opts.query?.trim()) for (const w of normalize(opts.query).split(' ')) { where.push('search LIKE ?'); params.push(`%${w}%`); }
    return this.db.all<Row>(`SELECT * FROM j_investigations WHERE ${where.join(' AND ')} ORDER BY pinned DESC, updated_at DESC`, params).map(toInvestigation);
  }

  investigationItems(investigationId: string): InvestigationItem[] {
    return this.db.all<Row>(`SELECT * FROM j_inv_items WHERE investigation_id = ? AND deleted_at IS NULL ORDER BY position ASC`, [investigationId]).map(toInvItem);
  }

  getInvestigationItem(id: string): InvestigationItem | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_inv_items WHERE id = ?`, [id]);
    return r ? toInvItem(r) : undefined;
  }

  /**
   * Adds material or a working-area entry. Canon provenance is only allowed
   * on links to canonical records; text the user writes can never be filed as canon.
   */
  addInvestigationItem(investigationId: string, input: { kind: InvItemKind; body?: string; target?: string | null; provenance?: Provenance; status?: InvItemStatus }): InvestigationItem | undefined {
    const inv = this.getInvestigation(investigationId);
    if (!inv) return undefined;
    if (input.kind === 'reference' && (!input.target || !parseKey(input.target))) throw new Error('A reference item needs a canonical record');
    // Linking the same record or note twice is pointless; return the existing item.
    if (input.target && (input.kind === 'reference' || input.kind === 'document' || input.kind === 'image')) {
      const dup = this.db.get<Row>(`SELECT * FROM j_inv_items WHERE investigation_id = ? AND kind = ? AND target = ? AND deleted_at IS NULL`, [investigationId, input.kind, input.target]);
      if (dup) return toInvItem(dup);
    }
    let provenance = input.provenance ?? DEFAULT_PROVENANCE[input.kind];
    if (provenance === 'canon' && input.kind !== 'reference') provenance = 'interpretation';
    if (input.kind === 'reference') provenance = 'canon';
    const id = newId();
    this.write(() => {
      const max = Number(this.db.get<{ m: number }>(`SELECT MAX(position) m FROM j_inv_items WHERE investigation_id = ?`, [investigationId])?.m ?? 0);
      this.insert('j_inv_items', {
        id, investigation_id: investigationId, kind: input.kind, body: input.body ?? '', target: input.target ?? null, provenance,
        status: input.status ?? 'to_explore', position: max + 1,
      });
      this.patch('j_investigations', investigationId, { status: inv.status === 'open' ? 'active' : inv.status });
    });
    return this.getInvestigationItem(id);
  }

  updateInvestigationItem(id: string, patch: Partial<Pick<InvestigationItem, 'body' | 'status' | 'provenance' | 'kind'>>) {
    const cur = this.getInvestigationItem(id);
    if (!cur) return;
    const kind = patch.kind ?? cur.kind;
    let provenance = patch.provenance ?? cur.provenance;
    if (kind === 'reference') provenance = 'canon';
    else if (provenance === 'canon') provenance = 'interpretation';
    this.write(() => {
      this.patch('j_inv_items', id, { body: patch.body ?? cur.body, status: patch.status ?? cur.status, provenance, kind });
      this.patch('j_investigations', cur.investigationId, {});
    });
  }

  removeInvestigationItem(id: string) {
    const cur = this.getInvestigationItem(id);
    if (!cur) return;
    this.write(() => this.patch('j_inv_items', id, { deleted_at: this.now() }));
  }

  restoreInvestigationItem(id: string) {
    this.write(() => this.patch('j_inv_items', id, { deleted_at: null }));
  }

  moveInvestigationItem(id: string, delta: number) {
    const cur = this.getInvestigationItem(id);
    if (!cur) return;
    const items = this.investigationItems(cur.investigationId);
    const i = items.findIndex((x) => x.id === id);
    const j = i + delta;
    if (j < 0 || j >= items.length) return;
    this.write(() => {
      this.patch('j_inv_items', items[i].id, { position: items[j].position });
      this.patch('j_inv_items', items[j].id, { position: items[i].position });
    });
  }

  /**
   * Starts an investigation from a Field Note. The note is linked as
   * material and its references are added; the note itself is unchanged.
   */
  investigationFromNote(noteId: string): JournalInvestigation | undefined {
    const note = this.getDocument(noteId);
    if (!note) return undefined;
    return this.batch(() => {
      const inv = this.createInvestigation({ title: note.title || 'Investigation', tags: note.tags });
      this.addInvestigationItem(inv.id, { kind: 'document', target: noteId });
      for (const r of referencesIn(note.content)) this.addInvestigationItem(inv.id, { kind: 'reference', target: keyString(r.key), body: r.annotation ?? '' });
      for (const a of attachmentsIn(note.content)) this.addInvestigationItem(inv.id, { kind: 'image', target: a });
      this.link('investigation', inv.id, 'document', noteId, 'Started from');
      this.log('converted', 'investigation', inv.id, inv.title);
      return this.getInvestigation(inv.id)!;
    });
  }

  /** A dispatch drafted from an investigation: its references become the first post's reference chips, nothing is written for the user. */
  dispatchFromInvestigation(investigationId: string, kind: 'thread' | 'essay' = 'thread'): JournalDocument | undefined {
    const inv = this.getInvestigation(investigationId);
    if (!inv) return undefined;
    const refs: RefLink[] = [];
    for (const i of this.investigationItems(investigationId)) {
      const key = i.kind === 'reference' && i.target ? parseKey(i.target) : null;
      if (key) refs.push({ key, label: this.referenceByKey(key)?.label ?? (i.body || i.target!) });
    }
    const content: DocContent = kind === 'thread'
      ? { v: 1, blocks: [], posts: [{ ...blankPost(), refs }] }
      : { v: 1, blocks: refs.map((r) => ({ id: newBlockId(), type: 'reference' as const, text: '', ref: r })), posts: [] };
    return this.createDocument({ kind, title: inv.title, content, investigationId, tags: inv.tags });
  }

  /* ------------------------------ attachments ------------------------------ */

  getAttachment(id: string): JournalAttachment | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_attachments WHERE id = ?`, [id]);
    return r ? toAttachment(r) : undefined;
  }

  addAttachment(input: Omit<JournalAttachment, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'rev' | 'uploadState' | 'remotePath'> & { id?: string }): JournalAttachment {
    const id = input.id ?? newId();
    this.write(() => {
      this.insert('j_attachments', {
        id, uri: input.uri, thumb_uri: input.thumbUri, width: input.width, height: input.height, mime: input.mime, bytes: input.bytes,
        caption: input.caption, alt: input.alt, source: input.source, upload_state: input.source === 'shinobi' ? 'uploaded' : 'local',
      });
    });
    return this.getAttachment(id)!;
  }

  updateAttachment(id: string, patch: Partial<Pick<JournalAttachment, 'caption' | 'alt'>>) {
    const cur = this.getAttachment(id);
    if (!cur) return;
    this.write(() => this.patch('j_attachments', id, { caption: patch.caption ?? cur.caption, alt: patch.alt ?? cur.alt }));
  }

  /** Upload bookkeeping, used by the sync engine. Not a user edit, so it does not bump the revision. */
  setUploadState(id: string, state: JournalAttachment['uploadState'], remotePath?: string | null) {
    this.db.run(`UPDATE j_attachments SET upload_state = ?, remote_path = COALESCE(?, remote_path) WHERE id = ?`, [state, remotePath ?? null, id]);
  }

  /** Points an attachment at a new local file (after restoring a backup). Device-local, not a content change. */
  relinkAttachmentFile(id: string, uri: string, thumbUri: string | null) {
    this.db.run(`UPDATE j_attachments SET uri = ?, thumb_uri = ? WHERE id = ?`, [uri, thumbUri, id]);
    this.notify();
  }

  listAttachments(): JournalAttachment[] {
    return this.db.all<Row>(`SELECT * FROM j_attachments WHERE deleted_at IS NULL ORDER BY created_at DESC`).map(toAttachment);
  }

  /** Documents and investigations that use an attachment. */
  attachmentUsage(id: string): { documents: JournalDocument[]; investigations: string[] } {
    const docs = this.db.all<Row>(`SELECT * FROM j_documents WHERE deleted_at IS NULL AND content LIKE ?`, [`%${id}%`]).map(toDocument)
      .filter((d) => attachmentsIn(d.content).includes(id) || d.cover === id);
    const invs = this.db.all<{ investigation_id: string }>(`SELECT investigation_id FROM j_inv_items WHERE kind = 'image' AND target = ? AND deleted_at IS NULL`, [id]).map((r) => r.investigation_id);
    return { documents: docs, investigations: invs };
  }

  removeAttachment(id: string) {
    this.write(() => this.patch('j_attachments', id, { deleted_at: this.now() }));
  }

  /* ------------------------------ links ------------------------------ */

  link(fromType: NodeType, fromId: string, toType: NodeType, toId: string, note = '') {
    const id = `${fromType}:${fromId}>${toType}:${toId}`;
    this.write(() => {
      const r = this.db.get<Row>(`SELECT deleted_at FROM j_links WHERE id = ?`, [id]);
      if (!r) this.insert('j_links', { id, from_type: fromType, from_id: fromId, to_type: toType, to_id: toId, note });
      else if (r.deleted_at != null) this.patch('j_links', id, { deleted_at: null, note });
    });
  }

  unlink(fromType: NodeType, fromId: string, toType: NodeType, toId: string) {
    const id = `${fromType}:${fromId}>${toType}:${toId}`;
    this.write(() => { if (this.db.get(`SELECT 1 FROM j_links WHERE id = ? AND deleted_at IS NULL`, [id])) this.patch('j_links', id, { deleted_at: this.now() }); });
  }

  linksFrom(type: NodeType, id: string): JournalLink[] {
    return this.db.all<Row>(`SELECT * FROM j_links WHERE from_type = ? AND from_id = ? AND deleted_at IS NULL ORDER BY created_at`, [type, id]).map(toLink);
  }
  linksTo(type: NodeType, id: string): JournalLink[] {
    return this.db.all<Row>(`SELECT * FROM j_links WHERE to_type = ? AND to_id = ? AND deleted_at IS NULL ORDER BY created_at`, [type, id]).map(toLink);
  }

  /** Every Journal item that points at a canonical record: references, documents that cite it, investigations that use it. */
  usesOfEntity(key: EntityKey): { reference?: JournalReference; documents: JournalDocument[]; investigations: JournalInvestigation[] } {
    const k = keyString(key);
    const documents = this.db.all<Row>(`SELECT * FROM j_documents WHERE deleted_at IS NULL AND content LIKE ?`, [`%"id":"${key.id}"%`]).map(toDocument)
      .filter((d) => referencesIn(d.content).some((r) => r.key.kind === key.kind && r.key.id === key.id));
    const investigations = this.db.all<Row>(
      `SELECT DISTINCT i.* FROM j_investigations i JOIN j_inv_items it ON it.investigation_id = i.id AND it.deleted_at IS NULL
       WHERE i.deleted_at IS NULL AND it.kind = 'reference' AND it.target = ?`, [k],
    ).map(toInvestigation);
    return { reference: this.referenceByKey(key), documents, investigations };
  }

  /* ------------------------------ overview ------------------------------ */

  activity(limit = 20): Activity[] {
    return this.db.all<Row>(`SELECT * FROM j_activity ORDER BY at DESC, rowid DESC LIMIT ?`, [limit]).map((r) => ({
      id: str(r.id), at: str(r.at), verb: r.verb as ActivityVerb, itemType: r.item_type as Activity['itemType'], itemId: str(r.item_id), title: str(r.title),
    }));
  }

  /** Recently edited work of every kind, newest first. */
  recentWork(limit = 8): ({ type: 'document'; item: JournalDocument } | { type: 'investigation'; item: JournalInvestigation } | { type: 'collection'; item: JournalCollection })[] {
    const docs = this.listDocuments().slice(0, limit).map((item) => ({ type: 'document' as const, item }));
    const invs = this.listInvestigations().slice(0, limit).map((item) => ({ type: 'investigation' as const, item }));
    const cols = this.db.all<Row>(`SELECT * FROM j_collections WHERE deleted_at IS NULL ORDER BY updated_at DESC LIMIT ?`, [limit]).map(toCollection).map((item) => ({ type: 'collection' as const, item }));
    return [...docs, ...invs, ...cols].sort((a, b) => compareText(b.item.updatedAt, a.item.updatedAt)).slice(0, limit);
  }

  allTags(): { tag: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const table of ['j_references', 'j_collections', 'j_documents', 'j_investigations']) {
      for (const r of this.db.all<{ tags: string }>(`SELECT tags FROM ${table} WHERE deleted_at IS NULL AND tags <> '[]'`)) {
        for (const t of json<string[]>(r.tags, [])) counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || compareText(a.tag, b.tag));
  }

  /* ------------------------------ search ------------------------------ */

  /**
   * Searches everything in the Journal on the device (works offline; never
   * a network request). Every word of the query must appear; results are
   * ranked by where the match is (title first) and recency.
   */
  search(query: string, opts: { types?: SearchType[]; collectionId?: string; limit?: number } = {}): JournalSearchHit[] {
    const words = normalize(query).split(' ').filter(Boolean);
    if (!words.length) return [];
    const want = (t: SearchType) => !opts.types?.length || opts.types.includes(t);
    const like = words.map(() => 'search LIKE ?').join(' AND ');
    const params = words.map((w) => `%${w}%`);
    const inCollection = (type: CollectionItemType, id: string) => !opts.collectionId
      || !!this.db.get(`SELECT 1 FROM j_collection_items WHERE collection_id = ? AND item_type = ? AND item_id = ? AND deleted_at IS NULL`, [opts.collectionId, type, id]);
    const score = (title: string, updatedAt: string) => {
      const t = normalize(title);
      const base = words.every((w) => t.includes(w)) ? (t.startsWith(words[0]) ? 100 : 80) : 50;
      const ageDays = (Date.parse(this.now()) - Date.parse(updatedAt)) / 86_400_000;
      return base + Math.max(0, 10 - ageDays / 3);
    };
    const snippet = (text: string) => {
      const n = normalize(text);
      const at = n.indexOf(words[0]);
      if (at < 0) return text.slice(0, 120);
      // normalize() keeps lengths close to the original for Latin text; good enough to centre the excerpt.
      const start = Math.max(0, at - 50);
      return `${start > 0 ? '…' : ''}${text.slice(start, start + 140).replace(/\s+/g, ' ').trim()}${start + 140 < text.length ? '…' : ''}`;
    };
    const hits: JournalSearchHit[] = [];
    if (want('reference')) {
      for (const r of this.db.all<Row>(`SELECT * FROM j_references WHERE deleted_at IS NULL AND ${like}`, params).map(toReference)) {
        if (!inCollection('reference', r.id)) continue;
        hits.push({ type: 'reference', id: r.id, title: r.label, detail: r.subtitle, snippet: r.annotation ? snippet(r.annotation) : r.subtitle, score: score(r.label, r.updatedAt), updatedAt: r.updatedAt });
      }
    }
    if (want('document')) {
      for (const d of this.db.all<Row>(`SELECT * FROM j_documents WHERE deleted_at IS NULL AND ${like}`, params).map(toDocument)) {
        if (!inCollection('document', d.id)) continue;
        hits.push({ type: 'document', id: d.id, title: d.title || 'Untitled', detail: d.kind, snippet: snippet(documentText(d.content, d.kind) || previewLine(d.content, d.kind)), score: score(d.title, d.updatedAt), updatedAt: d.updatedAt });
      }
    }
    if (want('investigation')) {
      for (const i of this.db.all<Row>(`SELECT * FROM j_investigations WHERE deleted_at IS NULL AND ${like}`, params).map(toInvestigation)) {
        if (!inCollection('investigation', i.id)) continue;
        hits.push({ type: 'investigation', id: i.id, title: i.title, detail: i.status, snippet: snippet(i.question || i.description), score: score(i.title, i.updatedAt), updatedAt: i.updatedAt });
      }
      // Working-area entries are found too, and lead to their investigation.
      const itemLike = words.map(() => 'LOWER(it.body) LIKE ?').join(' AND ');
      for (const r of this.db.all<Row>(
        `SELECT it.body, i.id, i.title, i.updated_at FROM j_inv_items it JOIN j_investigations i ON i.id = it.investigation_id
         WHERE it.deleted_at IS NULL AND i.deleted_at IS NULL AND ${itemLike}`, params,
      )) {
        if (hits.some((h) => h.type === 'investigation' && h.id === str(r.id))) continue;
        hits.push({ type: 'investigation', id: str(r.id), title: str(r.title), detail: 'working area', snippet: snippet(str(r.body)), score: 40, updatedAt: str(r.updated_at) });
      }
    }
    if (want('collection') && !opts.collectionId) {
      for (const c of this.db.all<Row>(`SELECT * FROM j_collections WHERE deleted_at IS NULL AND ${like}`, params).map(toCollection)) {
        hits.push({ type: 'collection', id: c.id, title: c.title, detail: `${this.collectionCount(c.id)} items`, snippet: c.description, score: score(c.title, c.updatedAt), updatedAt: c.updatedAt });
      }
    }
    if (want('tag') && !opts.collectionId) {
      for (const t of this.allTags()) {
        if (words.every((w) => t.tag.includes(w))) hits.push({ type: 'tag', id: t.tag, title: `#${t.tag}`, detail: `${t.count} item${t.count === 1 ? '' : 's'}`, snippet: '', score: 60, updatedAt: '' });
      }
    }
    return hits.sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 60);
  }

  /** Everything carrying a tag. */
  tagged(tag: string): { references: JournalReference[]; documents: JournalDocument[]; collections: JournalCollection[]; investigations: JournalInvestigation[] } {
    const t = tag.toLowerCase();
    return {
      references: this.listReferences({ tag: t }),
      documents: this.listDocuments({ tag: t, includeArchived: true }),
      collections: this.listCollections().filter((c) => c.tags.includes(t)),
      investigations: this.listInvestigations().filter((i) => i.tags.includes(t)),
    };
  }

  /* ------------------------------ sync plumbing ------------------------------ */

  /** Outbox entries due for upload. */
  pendingSync(now = this.now(), limit = 100): { seq: number; table: SyncTable; id: string; rev: number; attempts: number }[] {
    return this.db.all<Row>(
      `SELECT * FROM j_outbox WHERE next_attempt_at IS NULL OR next_attempt_at <= ? ORDER BY seq ASC LIMIT ?`, [now, limit],
    ).map((r) => ({ seq: Number(r.seq), table: r.table_name as SyncTable, id: str(r.row_id), rev: Number(r.rev), attempts: Number(r.attempts) }));
  }

  pendingCount(): number {
    return Number(this.db.get<{ n: number }>(`SELECT COUNT(*) n FROM j_outbox`)?.n ?? 0);
  }

  /** The syncable columns of a row, or undefined if it no longer exists. */
  rawRow(table: SyncTable, id: string): Row | undefined {
    const r = this.db.get<Row>(`SELECT * FROM ${table} WHERE id = ?`, [id]);
    if (!r) return undefined;
    const out: Row = {};
    for (const [k, v] of Object.entries(r)) if (!LOCAL_ONLY.has(k)) out[k] = v;
    return out;
  }

  syncedRev(table: SyncTable, id: string): number {
    return Number(this.db.get<{ s: number }>(`SELECT synced_rev s FROM ${table} WHERE id = ?`, [id])?.s ?? 0);
  }

  /** The server accepted revision `rev` of a row (sent while the local row was at `localRev`). */
  markSynced(table: SyncTable, id: string, serverRev: number, localRev: number) {
    this.db.transaction(() => {
      this.db.run(`UPDATE ${table} SET synced_rev = ? WHERE id = ?`, [serverRev, id]);
      // Only clear the outbox entry if nothing changed since it was sent.
      this.db.run(`DELETE FROM j_outbox WHERE table_name = ? AND row_id = ? AND rev <= ?`, [table, id, localRev]);
      // Keep the local revision ahead of or equal to the server's so later edits compare correctly.
      this.db.run(`UPDATE ${table} SET rev = MAX(rev, ?) WHERE id = ?`, [serverRev, id]);
    });
  }

  markSyncFailed(table: SyncTable, id: string, error: string, now = this.now()) {
    const r = this.db.get<{ attempts: number }>(`SELECT attempts FROM j_outbox WHERE table_name = ? AND row_id = ?`, [table, id]);
    const attempts = Number(r?.attempts ?? 0) + 1;
    // Exponential backoff: 5 s, 10 s, 20 s … capped at 10 minutes.
    const wait = Math.min(600_000, 5000 * 2 ** (attempts - 1));
    this.db.run(`UPDATE j_outbox SET attempts = ?, last_error = ?, next_attempt_at = ? WHERE table_name = ? AND row_id = ?`,
      [attempts, error.slice(0, 300), new Date(Date.parse(now) + wait).toISOString(), table, id]);
  }

  /**
   * Writes a row that came from the server. Used only when there are no
   * unsent local changes to that row (the sync engine checks).
   */
  applyRemoteRow(table: SyncTable, row: Row, serverRev: number) {
    const id = String(row.id);
    const cols = { ...row, rev: serverRev, synced_rev: serverRev } as Row;
    if (table === 'j_attachments' && String(row.source ?? 'device') === 'device') {
      // Where the image file lives is this device's business, not the row's:
      // another device's `uri` is a path on *that* device. Keep this device's
      // own file columns; a row seen for the first time starts with no local
      // file (the sync engine downloads it) and is never re-uploaded from here.
      const mine = this.db.get<Row>(`SELECT uri, thumb_uri, upload_state, remote_path FROM j_attachments WHERE id = ?`, [id]);
      if (mine) {
        cols.uri = mine.uri; cols.thumb_uri = mine.thumb_uri; cols.upload_state = mine.upload_state; cols.remote_path = mine.remote_path;
      } else {
        cols.thumb_uri = null; cols.upload_state = 'uploaded'; cols.remote_path = null;
      }
    }
    // Rebuild the local search column for searchable tables.
    if (table === 'j_documents') {
      const d = toDocument(row);
      cols.search = searchText(d.title, d.subtitle, documentText(d.content, d.kind), d.tags.join(' '));
    } else if (table === 'j_references') {
      const r = toReference(row);
      cols.search = searchText(r.label, r.subtitle, r.annotation, r.tags.join(' '));
    } else if (table === 'j_collections') {
      const c = toCollection(row);
      cols.search = searchText(c.title, c.description, c.tags.join(' '));
    } else if (table === 'j_investigations') {
      const i = toInvestigation(row);
      cols.search = searchText(i.title, i.question, i.description, i.tags.join(' '));
    }
    const keys = Object.keys(cols);
    this.db.transaction(() => {
      this.db.run(
        `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})
         ON CONFLICT(id) DO UPDATE SET ${keys.filter((k) => k !== 'id').map((k) => `${k} = excluded.${k}`).join(', ')}`,
        keys.map((k) => cols[k]),
      );
      this.db.run(`DELETE FROM j_outbox WHERE table_name = ? AND row_id = ?`, [table, id]);
    });
    this.notify();
  }

  /**
   * Another device changed a document this device also changed. Neither is
   * thrown away: the other device's version is stored in this document's
   * history and the document is flagged until the user chooses.
   */
  recordRemoteConflict(documentId: string, remote: Row, serverRev: number) {
    const theirs = toDocument(remote);
    this.db.transaction(() => {
      const id = newId();
      this.db.run(
        `INSERT INTO j_versions (id, document_id, created_at, reason, label, title, subtitle, content, hash, word_count) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [id, documentId, this.now(), 'conflict-remote', `From another device · ${theirs.updatedAt.slice(0, 16).replace('T', ' ')}`, theirs.title, theirs.subtitle,
          JSON.stringify(theirs.content), hashText(JSON.stringify({ t: theirs.title, s: theirs.subtitle, c: theirs.content })), theirs.wordCount],
      );
      this.db.run(`UPDATE j_documents SET conflict = 1, synced_rev = ? WHERE id = ?`, [serverRev, documentId]);
    });
    this.notify();
  }

  /** The other device's version waiting for a decision, if any. */
  conflictVersion(documentId: string): DocumentVersion | undefined {
    const r = this.db.get<Row>(`SELECT * FROM j_versions WHERE document_id = ? AND reason = 'conflict-remote' ORDER BY created_at DESC, rowid DESC LIMIT 1`, [documentId]);
    return r ? toVersion(r) : undefined;
  }

  /**
   * Resolves a conflict. 'mine' keeps this device's text (the other version
   * stays in history); 'theirs' switches to the other device's text (this
   * device's text is kept as a version). Either way the result is uploaded
   * as the new shared version.
   */
  resolveConflict(documentId: string, choice: 'mine' | 'theirs') {
    const doc = this.getDocument(documentId);
    if (!doc?.conflict) return;
    this.batch(() => {
      if (choice === 'theirs') {
        const v = this.conflictVersion(documentId);
        if (v) this.restoreVersion(v.id);
      } else {
        this.checkpoint(documentId, 'manual', 'Kept on this device');
      }
      this.db.run(`UPDATE j_documents SET conflict = 0 WHERE id = ?`, [documentId]);
      this.patch('j_documents', documentId, {});
    });
  }

  /** Remote text change on a small record (annotation, item body) that was also edited here: keep both texts. */
  mergeTextConflict(table: 'j_references' | 'j_inv_items', id: string, remote: Row, serverRev: number) {
    const field = table === 'j_references' ? 'annotation' : 'body';
    const local = this.db.get<Row>(`SELECT ${field} v FROM ${table} WHERE id = ?`, [id]);
    const mine = str(local?.v ?? '');
    const theirs = str(remote[field]);
    const merged = !theirs || mine.includes(theirs) ? mine : !mine ? theirs : `${mine}\n\n— From another device —\n${theirs}`;
    this.db.run(`UPDATE ${table} SET synced_rev = ? WHERE id = ?`, [serverRev, id]);
    // Already contains both texts: nothing new to write; the queued local row will be uploaded on the new base.
    if (merged === mine) { this.notify(); return; }
    this.write(() => this.patch(table, id, { [field]: merged }));
  }

  /**
   * The server has no row this device believes it already uploaded (the row
   * was never stored, or the account's data was removed): send it again as a
   * new row instead of retrying the same refused base revision forever.
   */
  forgetSyncedRev(table: SyncTable, id: string) {
    this.db.run(`UPDATE ${table} SET synced_rev = 0 WHERE id = ?`, [id]);
    this.db.run(`UPDATE j_outbox SET attempts = 0, last_error = NULL, next_attempt_at = NULL WHERE table_name = ? AND row_id = ?`, [table, id]);
  }

  /** Device images whose file is not on this device (synced from another device). */
  attachmentsMissingFiles(exists: (uri: string) => boolean): { id: string; mime: string }[] {
    return this.db.all<{ id: string; uri: string; mime: string }>(
      `SELECT id, uri, mime FROM j_attachments WHERE deleted_at IS NULL AND source = 'device'`,
    ).filter((a) => !a.uri || !exists(a.uri)).map(({ id, mime }) => ({ id, mime }));
  }

  /* ------------------------------ backup ------------------------------ */

  /** Every Journal row, with ids and relationships intact. Images are added by the caller (files live outside the database). */
  exportBackup(): JournalBackup {
    const tables: JournalBackup['tables'] = {};
    for (const t of BACKUP_TABLES) {
      tables[t] = this.db.all<Row>(`SELECT * FROM ${t}`).map((r) => {
        const out: Row = {};
        for (const [k, v] of Object.entries(r)) if (k !== 'search' && k !== 'synced_rev') out[k] = v;
        return out;
      });
    }
    return { format: 'shinobi-journal-backup', version: 1, exportedAt: this.now(), tables };
  }

  /**
   * Restores a backup. 'merge' adds what is missing and keeps whichever copy
   * of a row is newer; 'replace' makes the Journal exactly the backup (the
   * current Journal should be exported first — the screen insists on it).
   */
  importBackup(raw: unknown, mode: 'merge' | 'replace'): { added: number; updated: number; skipped: number } {
    const backup = backupSchema.parse(raw);
    let added = 0;
    let updated = 0;
    let skipped = 0;
    this.batch(() => {
      if (mode === 'replace') for (const t of BACKUP_TABLES) this.db.run(`DELETE FROM ${t}`);
      for (const t of BACKUP_TABLES) {
        const rows = backup.tables[t] ?? [];
        const columns = new Set(this.db.all<{ name: string }>(`PRAGMA table_info(${t})`).map((c) => c.name));
        for (const raw of rows) {
          const row: Row = {};
          for (const [k, v] of Object.entries(raw)) if (columns.has(k)) row[k] = v;
          if (row.id == null) { skipped += 1; continue; }
          const existing = this.db.get<Row>(`SELECT * FROM ${t} WHERE id = ?`, [row.id]);
          if (existing) {
            if (!('updated_at' in row) || str(existing.updated_at) >= str(row.updated_at)) { skipped += 1; continue; }
            updated += 1;
          } else added += 1;
          if (columns.has('search')) row.search = '';
          if (columns.has('synced_rev')) row.synced_rev = 0;
          const keys = Object.keys(row);
          this.db.run(
            `INSERT INTO ${t} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')}) ON CONFLICT(id) DO UPDATE SET ${keys.filter((k) => k !== 'id').map((k) => `${k} = excluded.${k}`).join(', ')}`,
            keys.map((k) => row[k]),
          );
          if ((SYNC_TABLES as readonly string[]).includes(t)) this.enqueue(t as SyncTable, String(row.id));
        }
      }
      this.reindexSearch();
      this.log('imported', 'backup', 'backup', `Backup from ${backup.exportedAt.slice(0, 10)}`);
    });
    return { added, updated, skipped };
  }

  /** Rebuilds the search column for every row (after a restore). */
  reindexSearch() {
    for (const r of this.db.all<Row>(`SELECT * FROM j_references`).map(toReference)) this.db.run(`UPDATE j_references SET search = ? WHERE id = ?`, [searchText(r.label, r.subtitle, r.annotation, r.tags.join(' ')), r.id]);
    for (const c of this.db.all<Row>(`SELECT * FROM j_collections`).map(toCollection)) this.db.run(`UPDATE j_collections SET search = ? WHERE id = ?`, [searchText(c.title, c.description, c.tags.join(' ')), c.id]);
    for (const d of this.db.all<Row>(`SELECT * FROM j_documents`).map(toDocument)) this.db.run(`UPDATE j_documents SET search = ? WHERE id = ?`, [searchText(d.title, d.subtitle, documentText(d.content, d.kind), d.tags.join(' ')), d.id]);
    for (const i of this.db.all<Row>(`SELECT * FROM j_investigations`).map(toInvestigation)) this.db.run(`UPDATE j_investigations SET search = ? WHERE id = ?`, [searchText(i.title, i.question, i.description, i.tags.join(' ')), i.id]);
  }
}
