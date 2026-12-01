/**
 * Journal synchronisation — local first.
 *
 * The device is the source of truth for the user: every edit is committed
 * to SQLite immediately and queued in the outbox. When a signed-in remote is
 * available, `SyncEngine.sync()` pushes queued rows, pulls rows changed
 * elsewhere, and uploads images.
 *
 * Rules:
 * - Compare-and-set: each push carries the server revision the change was
 *   based on. The server refuses a push whose base is stale (see
 *   supabase/migrations/0005_journal.sql, `journal_push`).
 * - Idempotent: each push carries an operation id; resending one the server
 *   already applied (lost response, retry) is acknowledged, not applied twice.
 * - No silent last-write-wins on writing. A document changed on two devices
 *   keeps both texts (the other one goes into version history) and is
 *   flagged until the user picks. Annotations and investigation notes
 *   edited on both sides keep both texts, merged. Small records (titles,
 *   positions, tags) take the most recent change.
 * - A deletion elsewhere never destroys local unsent work: the local copy wins.
 * - Failures leave the outbox intact and back off; nothing is lost offline.
 */
import { hashText } from '../model/ids.ts';

import type { SqlValue } from './driver.ts';
import { SYNC_TABLES, type SyncTable } from './schema.ts';
import type { JournalStore } from './store.ts';

type Row = Record<string, SqlValue>;

export interface RemoteRow { table: SyncTable; id: string; rev: number; data: Row; updatedAt: string }

export interface PushChange { table: SyncTable; id: string; baseRev: number; data: Row; opId: string }
export type PushResult =
  | { table: SyncTable; id: string; status: 'ok'; rev: number }
  | { table: SyncTable; id: string; status: 'conflict'; remote: RemoteRow }
  | { table: SyncTable; id: string; status: 'error'; error: string };

export interface RemoteAdapter {
  push(changes: PushChange[]): Promise<PushResult[]>;
  pull(cursor: string | null): Promise<{ rows: RemoteRow[]; cursor: string | null }>;
  /** Uploads an image file; returns its storage path. Optional: without it images stay on the device. */
  uploadFile?(attachmentId: string, localUri: string, mime: string): Promise<string>;
  /**
   * Fetches an image another device uploaded and saves it on this device.
   * Returns the local file URI, or null when the server does not have the
   * file (yet): the other device uploads it on its next sync.
   */
  downloadFile?(attachmentId: string, mime: string): Promise<string | null>;
}

export interface SyncEngineOptions {
  /** Whether a local image file exists; without it, images from other devices are not fetched. */
  fileExists?: (uri: string) => boolean;
}

export type SyncState = 'disabled' | 'idle' | 'syncing' | 'offline' | 'error';
export interface SyncStatus { state: SyncState; pending: number; conflicts: number; lastSyncAt: string | null; lastError: string | null }

export class NetworkError extends Error {}

const contentHash = (r: Row) => hashText(JSON.stringify({ t: r.title, s: r.subtitle, c: r.content }));

export class SyncEngine {
  private store: JournalStore;
  private remote: RemoteAdapter | null;
  private deviceId: string;
  private running: Promise<SyncStatus> | null = null;
  private status: SyncStatus;
  private listeners = new Set<(s: SyncStatus) => void>();
  private fileExists: ((uri: string) => boolean) | null;

  constructor(store: JournalStore, remote: RemoteAdapter | null, deviceId: string, options: SyncEngineOptions = {}) {
    this.store = store;
    this.remote = remote;
    this.deviceId = deviceId;
    this.fileExists = options.fileExists ?? null;
    this.status = { state: remote ? 'idle' : 'disabled', pending: store.pendingCount(), conflicts: this.conflictCount(), lastSyncAt: store.getMeta('sync.lastAt'), lastError: null };
  }

  private conflictCount(): number {
    return Number(this.store.db.get<{ n: number }>(`SELECT COUNT(*) n FROM j_documents WHERE conflict = 1 AND deleted_at IS NULL`)?.n ?? 0);
  }

  getStatus(): SyncStatus { return { ...this.status, pending: this.store.pendingCount(), conflicts: this.conflictCount() }; }

  onStatus(fn: (s: SyncStatus) => void): () => void {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  private set(patch: Partial<SyncStatus>) {
    this.status = { ...this.status, ...patch };
    const s = this.getStatus();
    for (const l of this.listeners) l(s);
  }

  /** One full round. Concurrent calls share the round already running (no duplicate submissions). */
  sync(): Promise<SyncStatus> {
    if (!this.remote) return Promise.resolve(this.getStatus());
    this.running ??= this.round().finally(() => { this.running = null; });
    return this.running;
  }

  private async round(): Promise<SyncStatus> {
    const remote = this.remote!;
    this.set({ state: 'syncing', lastError: null });
    try {
      await this.push(remote);
      await this.pull(remote);
      // Rows merged or kept during this round (conflicts, deletions elsewhere) go up straight away.
      await this.push(remote);
      await this.uploadImages(remote);
      await this.downloadImages(remote);
      const at = this.store.now();
      this.store.setMeta('sync.lastAt', at);
      this.set({ state: 'idle', lastSyncAt: at });
    } catch (e) {
      const offline = e instanceof NetworkError;
      this.set({ state: offline ? 'offline' : 'error', lastError: e instanceof Error ? e.message : String(e) });
    }
    return this.getStatus();
  }

  private async push(remote: RemoteAdapter) {
    // Parents before children so the server never sees an item before its collection.
    const order = new Map(SYNC_TABLES.map((t, i) => [t, i]));
    const due = this.store.pendingSync().sort((a, b) => (order.get(a.table)! - order.get(b.table)!) || a.seq - b.seq);
    const changes: (PushChange & { localRev: number })[] = [];
    for (const entry of due) {
      const data = this.store.rawRow(entry.table, entry.id);
      if (!data) { this.store.db.run(`DELETE FROM j_outbox WHERE table_name = ? AND row_id = ?`, [entry.table, entry.id]); continue; }
      // A document waiting for the user's decision is not uploaded until they choose.
      if (entry.table === 'j_documents' && Number(data.conflict) === 1) continue;
      const localRev = Number(data.rev);
      changes.push({ table: entry.table, id: entry.id, baseRev: this.store.syncedRev(entry.table, entry.id), data, opId: `${this.deviceId}:${entry.table}:${entry.id}:${localRev}`, localRev });
    }
    if (!changes.length) return;
    let results: PushResult[];
    try {
      results = await remote.push(changes.map(({ localRev: _l, ...c }) => c));
    } catch (e) {
      for (const c of changes) this.store.markSyncFailed(c.table, c.id, e instanceof Error ? e.message : String(e));
      throw e instanceof NetworkError ? e : new NetworkError(e instanceof Error ? e.message : String(e));
    }
    for (const r of results) {
      const sent = changes.find((c) => c.table === r.table && c.id === r.id);
      if (!sent) continue;
      if (r.status === 'ok') this.store.markSynced(r.table, r.id, r.rev, sent.localRev);
      else if (r.status === 'conflict') this.resolveIncoming(r.remote, true);
      else if (r.error === 'row not found') this.store.forgetSyncedRev(r.table, r.id);
      else this.store.markSyncFailed(r.table, r.id, r.error);
    }
  }

  private async pull(remote: RemoteAdapter) {
    let cursor = this.store.getMeta('sync.cursor');
    for (let page = 0; page < 50; page++) {
      const { rows, cursor: next } = await remote.pull(cursor);
      for (const row of rows) this.resolveIncoming(row, false);
      if (next) { this.store.setMeta('sync.cursor', next); cursor = next; }
      if (!rows.length || next == null) break;
    }
  }

  /** Decides what to do with a row from the server. */
  private resolveIncoming(remote: RemoteRow, fromRejectedPush: boolean) {
    const s = this.store;
    const local = s.rawRow(remote.table, remote.id);
    const synced = s.syncedRev(remote.table, remote.id);
    const hasLocalChanges = !!local && (Number(local.rev) > synced || fromRejectedPush)
      && !!s.db.get(`SELECT 1 FROM j_outbox WHERE table_name = ? AND row_id = ?`, [remote.table, remote.id]);

    if (!local || !hasLocalChanges) {
      if (remote.rev > synced || !local) s.applyRemoteRow(remote.table, remote.data, remote.rev);
      return;
    }
    // Both sides changed the row.
    const remoteDeleted = remote.data.deleted_at != null;
    if (remote.table === 'j_documents') {
      if (remoteDeleted || contentHash(remote.data) === contentHash(local)) {
        // Deleted elsewhere but edited here: keep the local writing. Same text: nothing to resolve.
        s.markSynced(remote.table, remote.id, remote.rev, -1);
        s.db.run(`UPDATE j_documents SET synced_rev = ? WHERE id = ?`, [remote.rev, remote.id]);
        return;
      }
      s.recordRemoteConflict(remote.id, remote.data, remote.rev);
      return;
    }
    if ((remote.table === 'j_references' || remote.table === 'j_inv_items') && !remoteDeleted) {
      s.mergeTextConflict(remote.table, remote.id, remote.data, remote.rev);
      return;
    }
    // Small records: the most recent change wins; a remote deletion never beats a local edit.
    if (!remoteDeleted && String(remote.data.updated_at) > String(local.updated_at)) {
      s.applyRemoteRow(remote.table, remote.data, remote.rev);
    } else {
      s.db.run(`UPDATE ${remote.table} SET synced_rev = ? WHERE id = ?`, [remote.rev, remote.id]);
    }
  }

  /** Images added on another device: fetched once their file has reached the server. */
  private async downloadImages(remote: RemoteAdapter) {
    if (!remote.downloadFile || !this.fileExists) return;
    for (const a of this.store.attachmentsMissingFiles(this.fileExists)) {
      try {
        const uri = await remote.downloadFile(a.id, a.mime);
        if (uri) this.store.relinkAttachmentFile(a.id, uri, null);
      } catch (e) {
        if (e instanceof NetworkError) throw e;
        console.warn('[journal-sync] could not fetch an image from another device', e instanceof Error ? e.message : e);
      }
    }
  }

  private async uploadImages(remote: RemoteAdapter) {
    if (!remote.uploadFile) return;
    const rows = this.store.db.all<{ id: string; uri: string; mime: string }>(
      `SELECT id, uri, mime FROM j_attachments WHERE deleted_at IS NULL AND source = 'device' AND upload_state IN ('local', 'pending', 'failed')`,
    );
    for (const a of rows) {
      this.store.setUploadState(a.id, 'uploading');
      try {
        const path = await remote.uploadFile(a.id, a.uri, a.mime);
        this.store.setUploadState(a.id, 'uploaded', path);
      } catch (e) {
        this.store.setUploadState(a.id, 'failed');
        if (e instanceof NetworkError) throw e;
      }
    }
  }
}
