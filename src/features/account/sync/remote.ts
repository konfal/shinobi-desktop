/**
 * Supabase implementation of `RecordsRemote` (engine.ts), over migration 0007.
 *
 * Push goes through the `user_push` RPC, which does the compare-and-set and
 * the idempotency check inside one transaction; pull is an ordinary select on
 * `user_records` paged by the server's `seq`. Row-level security decides what
 * belongs to whom, so neither call filters by owner — a request carrying
 * someone else's token simply sees nothing.
 *
 * The engine reacts to exactly three kinds of failure, so this is where an
 * HTTP response becomes one of them:
 *   NetworkError  the request never arrived or the server is unwell → retry later
 *   AuthError     the session is gone → stop syncing until the user signs in
 *   anything else a real problem with this change → back off, then give up on it
 *
 * Built with the same shape as the Journal's adapter
 * (features/journal/data/remote.supabase.ts), which uses the same protocol.
 */
import { AuthError, NetworkError, type Envelope, type PushChange, type PushResult, type RecordsRemote, type RemoteRecord } from './engine.ts';
import type { Json } from './json.ts';

/** `user_push` refuses more than 200 changes in one call. */
export const PUSH_LIMIT = 200;
/** Rows per pull. The engine keeps paging while a full page comes back. */
export const PULL_PAGE = 500;
/** `user_records.data` is capped at 256 KB by a check constraint. */
export const MAX_RECORD_BYTES = 262_144;

export interface RemoteOptions {
  url: string;
  /** The project's publishable key. Sent in `apikey` only, never as a Bearer token. */
  apiKey: string;
  /** The current access token, or null when nobody is signed in. */
  accessToken: () => Promise<string | null>;
  /** Injected for tests. */
  fetchImpl?: typeof fetch;
}

interface PushRow {
  kind?: unknown;
  key?: unknown;
  status?: unknown;
  rev?: unknown;
  error?: unknown;
  remote?: { rev?: unknown; data?: unknown; deleted?: unknown } | null;
}

interface PullRow {
  kind?: unknown;
  key?: unknown;
  rev?: unknown;
  data?: unknown;
  deleted?: unknown;
  seq?: unknown;
}

function envelope(raw: unknown): Envelope | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const e = raw as { v?: unknown; at?: unknown };
  if (!('v' in e)) return null;
  return { v: (e.v ?? null) as Json, at: typeof e.at === 'string' ? e.at : '1970-01-01T00:00:00.000Z' };
}

export function supabaseRecordsRemote(options: RemoteOptions): RecordsRemote {
  const base = options.url.replace(/\/+$/, '');
  const doFetch = options.fetchImpl ?? fetch;

  async function headers(): Promise<Record<string, string>> {
    const token = await options.accessToken();
    // No token is not a network problem: the engine must stop, not retry.
    if (!token) throw new AuthError('Not signed in');
    return {
      apikey: options.apiKey,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  async function call(path: string, init: RequestInit): Promise<Response> {
    const h = await headers();
    let res: Response;
    try {
      res = await doFetch(`${base}${path}`, { ...init, headers: h });
    } catch (e) {
      // A request that never arrived says nothing about the data: try again later.
      throw new NetworkError(e instanceof Error ? e.message : 'Network request failed');
    }
    if (res.status === 401 || res.status === 403) {
      throw new AuthError(`Not authorised (${res.status})`);
    }
    if (res.status === 408 || res.status === 429 || res.status >= 500) {
      throw new NetworkError(`Server unavailable (${res.status})`);
    }
    if (!res.ok) {
      throw new Error(`Sync request failed: ${res.status} ${await res.text().catch(() => '')}`.trim());
    }
    return res;
  }

  return {
    async push(changes: PushChange[]): Promise<PushResult[]> {
      if (!changes.length) return [];
      if (changes.length > PUSH_LIMIT) {
        // The engine batches at 100, so this would be a programming error.
        throw new Error(`Too many changes in one push: ${changes.length} (the limit is ${PUSH_LIMIT})`);
      }

      // A record the server would refuse on size is reported here rather than
      // sent, so the message says what is actually wrong with it.
      const oversize: PushResult[] = [];
      const sendable: PushChange[] = [];
      for (const c of changes) {
        const bytes = JSON.stringify(c.data).length;
        if (bytes > MAX_RECORD_BYTES) {
          oversize.push({ kind: c.kind, key: c.key, status: 'error', error: `record is too large to sync (${bytes} bytes; the limit is ${MAX_RECORD_BYTES})` });
        } else {
          sendable.push(c);
        }
      }
      if (!sendable.length) return oversize;

      const body = sendable.map((c) => ({
        kind: c.kind, key: c.key, base_rev: c.base_rev, op_id: c.op_id,
        data: c.data, deleted: c.deleted,
      }));
      const res = await call('/rest/v1/rpc/user_push', { method: 'POST', body: JSON.stringify({ changes: body }) });
      const raw: unknown = await res.json().catch(() => null);
      if (!Array.isArray(raw)) throw new Error('user_push did not answer with a list of results');

      const results = (raw as PushRow[]).map((r): PushResult => {
        const kind = String(r.kind ?? '');
        const key = String(r.key ?? '');
        if (r.status === 'ok' && typeof r.rev === 'number') return { kind, key, status: 'ok', rev: r.rev };
        if (r.status === 'conflict' && r.remote && typeof r.remote.rev === 'number') {
          return {
            kind, key, status: 'conflict',
            remote: { rev: r.remote.rev, data: envelope(r.remote.data), deleted: r.remote.deleted === true },
          };
        }
        return { kind, key, status: 'error', error: typeof r.error === 'string' ? r.error : 'unknown error' };
      });
      return [...results, ...oversize];
    },

    async pull(cursor: string | null): Promise<{ rows: RemoteRecord[]; cursor: string | null }> {
      const since = Number(cursor ?? 0);
      const from = Number.isFinite(since) && since > 0 ? Math.floor(since) : 0;
      const res = await call(
        `/rest/v1/user_records?select=kind,key,rev,data,deleted,seq&seq=gt.${from}&order=seq.asc&limit=${PULL_PAGE}`,
        { method: 'GET' },
      );
      const raw: unknown = await res.json().catch(() => null);
      if (!Array.isArray(raw)) throw new Error('user_records did not answer with a list of rows');

      const rows: RemoteRecord[] = [];
      let highest = from;
      for (const r of raw as PullRow[]) {
        const kind = typeof r.kind === 'string' ? r.kind : null;
        const key = typeof r.key === 'string' ? r.key : null;
        const rev = typeof r.rev === 'number' ? r.rev : null;
        const seq = typeof r.seq === 'number' ? r.seq : Number(r.seq);
        // The cursor must advance past a row that cannot be read, or the pull
        // would ask for the same page for ever.
        if (Number.isFinite(seq)) highest = Math.max(highest, seq);
        if (!kind || !key || rev == null) {
          console.warn('[account-sync] skipping an unreadable record from the server', { kind, key });
          continue;
        }
        rows.push({ kind, key, rev, data: envelope(r.data), deleted: r.deleted === true });
      }
      // `null` tells the engine to stop paging; a number is where to resume.
      return { rows, cursor: raw.length ? String(highest) : cursor };
    },
  };
}
