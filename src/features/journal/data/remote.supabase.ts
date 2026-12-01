/**
 * Supabase implementation of the Journal sync contract (migration 0005).
 *
 * Built by the account sync runtime (features/account/syncRuntime.ts) for the
 * signed-in user's *own* Journal file once they turn sync on; the guest
 * Journal never gets a remote. Rows may only be stored for an authenticated
 * user: row-level security on `auth.uid()` decides ownership, never a user id
 * sent by the app.
 *
 * Images travel as plain bytes (the same lesson as the profile picture,
 * Issue C): a React Native `Blob` from `fetch(file://…)` is a native handle,
 * and uploading one produced a 14-byte object instead of the picture. The
 * platform supplies `files` to read and write the bytes themselves.
 */
import { exactBuffer, sniffImageType } from '../../account/imageBytes.ts';

import type { SqlValue } from './driver.ts';
import type { SyncTable } from './schema.ts';
import { NetworkError, type PushChange, type PushResult, type RemoteAdapter, type RemoteRow } from './sync.ts';

/** How this platform reads and saves image files. */
export interface JournalFiles {
  read(uri: string): Promise<Uint8Array>;
  /** Saves an image from another device; returns its local URI. */
  save(attachmentId: string, mime: string, bytes: Uint8Array): Promise<string>;
}

export interface JournalRemoteOptions {
  url: string;
  /** The project's publishable key: `apikey` only, never a Bearer token (D17). */
  apiKey: string;
  accessToken: () => Promise<string | null>;
  userId: () => string | null;
  files?: JournalFiles;
  fetchImpl?: typeof fetch;
}

/** The storage path of an image: always under the owner's folder (the bucket's policy insists). */
export function journalFilePath(userId: string, attachmentId: string, mime: string): string {
  const ext = (mime.split('/')[1] ?? 'jpg').replace(/[^a-z0-9]/gi, '') || 'jpg';
  return `${userId}/${attachmentId}.${ext}`;
}

export function supabaseRemote(options: JournalRemoteOptions): RemoteAdapter {
  const base = options.url.replace(/\/+$/, '');
  const doFetch = options.fetchImpl ?? fetch;

  const auth = async () => {
    const token = await options.accessToken();
    if (!token) throw new Error('Not signed in');
    return { apikey: options.apiKey, Authorization: `Bearer ${token}` };
  };
  interface Init { method: string; body?: string | ArrayBuffer; headers?: Record<string, string> }
  const send = async (path: string, init: Init) => {
    const headers = { ...(await auth()), ...(init.headers ?? {}) };
    try {
      return await doFetch(`${base}${path}`, { ...init, headers });
    } catch (e) {
      throw new NetworkError(e instanceof Error ? e.message : 'Network request failed');
    }
  };
  const call = async (path: string, init: Init) => {
    const res = await send(path, { ...init, headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) } });
    if (res.status >= 500 || res.status === 429) throw new NetworkError(`Server error ${res.status}`);
    if (!res.ok) throw new Error(`Sync request failed: ${res.status} ${await res.text().catch(() => '')}`.trim());
    return res;
  };

  const adapter: RemoteAdapter = {
    async push(changes: PushChange[]): Promise<PushResult[]> {
      const body = changes.map((c) => ({ table: c.table, id: c.id, base_rev: c.baseRev, op_id: c.opId, data: c.data }));
      const res = await call('/rest/v1/rpc/journal_push', { method: 'POST', body: JSON.stringify({ changes: body }) });
      const out = (await res.json()) as { table: SyncTable; id: string; status: string; rev?: number; error?: string; remote?: { rev: number; data: Record<string, SqlValue> } }[];
      return out.map((r): PushResult => {
        if (r.status === 'ok') return { table: r.table, id: r.id, status: 'ok', rev: r.rev! };
        if (r.status === 'conflict' && r.remote) {
          return { table: r.table, id: r.id, status: 'conflict', remote: { table: r.table, id: r.id, rev: r.remote.rev, data: r.remote.data, updatedAt: String(r.remote.data.updated_at ?? '') } };
        }
        return { table: r.table, id: r.id, status: 'error', error: r.error ?? 'unknown error' };
      });
    },

    async pull(cursor: string | null) {
      const since = Number(cursor ?? 0);
      const res = await call(`/rest/v1/journal_rows?select=table_name,id,rev,data,seq&seq=gt.${since}&order=seq.asc&limit=500`, { method: 'GET' });
      const rows = (await res.json()) as { table_name: SyncTable; id: string; rev: number; data: Record<string, SqlValue>; seq: number }[];
      return {
        rows: rows.map((r): RemoteRow => ({ table: r.table_name, id: r.id, rev: r.rev, data: r.data, updatedAt: String(r.data.updated_at ?? '') })),
        cursor: rows.length ? String(rows[rows.length - 1].seq) : cursor,
      };
    },
  };

  const files = options.files;
  if (files) {
    adapter.uploadFile = async (attachmentId: string, localUri: string, mime: string) => {
      const uid = options.userId();
      if (!uid) throw new Error('Not signed in');
      let bytes: Uint8Array;
      try {
        bytes = await files.read(localUri);
      } catch {
        throw new Error('Image file is missing on this device');
      }
      const type = sniffImageType(bytes);
      if (!type) throw new Error('This file is not an image SHINOBI can sync');
      const path = journalFilePath(uid, attachmentId, mime);
      const res = await send(`/storage/v1/object/journal/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': type, 'x-upsert': 'true' },
        body: exactBuffer(bytes),
      });
      if (res.status >= 500 || res.status === 429) throw new NetworkError(`Upload failed: ${res.status}`);
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      return path;
    };

    adapter.downloadFile = async (attachmentId: string, mime: string) => {
      const uid = options.userId();
      if (!uid) throw new Error('Not signed in');
      const res = await send(`/storage/v1/object/authenticated/journal/${journalFilePath(uid, attachmentId, mime)}`, { method: 'GET' });
      // Not there yet: the device that added the image uploads it on its next sync.
      if (res.status === 404 || res.status === 400) return null;
      if (res.status >= 500 || res.status === 429) throw new NetworkError(`Download failed: ${res.status}`);
      if (!res.ok) throw new Error(`Download failed: ${res.status}`);
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (!sniffImageType(bytes)) throw new Error('The stored image is not readable');
      return files.save(attachmentId, mime, bytes);
    };
  }

  return adapter;
}
