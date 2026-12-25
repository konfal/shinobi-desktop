/**
 * Account sync engine — local first, for every personal record outside the
 * Journal (the Journal has its own engine, features/journal/data/sync.ts,
 * built on the same protocol).
 *
 * How it works
 * - Features keep their data in their existing Zustand stores. A *domain*
 *   (see domains.ts) presents a store as records: `kind|key → value`.
 * - `scan()` compares the current records with what was last agreed with
 *   the server (by fingerprint) and queues every difference in a persistent
 *   outbox. Nothing waits for the network: the store already changed.
 * - `sync()` pushes the outbox with compare-and-set (`user_push`, migration
 *   0007), merges conflicts with the record kind's policy, then pulls rows
 *   changed elsewhere (paged by server `seq`) and writes them into the store.
 * - Each push carries a unique operation id, so a retried request is never
 *   applied twice. Failures keep the outbox and back off; permanent errors
 *   stop retrying until the record changes again.
 *
 * The engine is plain TypeScript with injected storage, remote and clock so
 * it runs (and is tested) under Node exactly as in the apps.
 */
import { fingerprint, toJson, type Json } from './json.ts';
import { sameValue, type Policy, type Side } from './policies.ts';

/* ------------------------------------------------------------------ */
/* Contracts                                                           */
/* ------------------------------------------------------------------ */

export interface KindSpec {
  kind: string;
  policy: Policy;
  /** Whether a record of this kind disappearing locally means "deleted" (true for per-item records). */
  deletable: boolean;
  /** Values equal to a fresh install's default are never pushed by the first scan. */
  isDefault?: (v: Json) => boolean;
}

/** A Zustand store (or any local state) seen as records. Ids are `kind|key`. */
export interface SyncDomain {
  name: string;
  kinds: KindSpec[];
  read(): Record<string, Json>;
  /** Applies values that came from the server or a merge; `null` deletes the record. */
  write(changes: Record<string, Json | null>): void;
  subscribe(listener: () => void): () => void;
}

/** What the server stores in `user_records.data`. */
export interface Envelope { v: Json; at: string }

export interface PushChange { kind: string; key: string; base_rev: number; op_id: string; data: Envelope; deleted: boolean }
export type PushResult =
  | { kind: string; key: string; status: 'ok'; rev: number }
  | { kind: string; key: string; status: 'conflict'; remote: { rev: number; data: Envelope | null; deleted: boolean } }
  | { kind: string; key: string; status: 'error'; error: string };
export interface RemoteRecord { kind: string; key: string; rev: number; data: Envelope | null; deleted: boolean }

export interface RecordsRemote {
  push(changes: PushChange[]): Promise<PushResult[]>;
  pull(cursor: string | null): Promise<{ rows: RemoteRecord[]; cursor: string | null }>;
}

/** No connection, timeout, or a 5xx: try again later. */
export class NetworkError extends Error {}
/** The session is missing, expired or revoked: sync stops until the user signs in again. */
export class AuthError extends Error {}

export interface KeyValueStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): unknown;
  removeItem(key: string): unknown;
}

export type AccountSyncState = 'disabled' | 'idle' | 'syncing' | 'offline' | 'error' | 'auth';
export interface AccountSyncStatus {
  state: AccountSyncState;
  /** Local changes not yet accepted by the server. */
  pending: number;
  /** Changes the server keeps refusing (shown, not retried until changed again). */
  failed: number;
  lastSyncAt: string | null;
  lastError: string | null;
}

/* ------------------------------------------------------------------ */
/* Persistent state                                                    */
/* ------------------------------------------------------------------ */

interface Known { rev: number; hash: string; v: Json | null }
interface Pending {
  op: string;
  v: Json | null;
  at: string;
  hash: string;
  /** The value agreed with the server before this change (for policies that need it). */
  base: Json | null | undefined;
  attempts: number;
  nextAt: number;
  error?: string;
  failed?: boolean;
}
interface PersistedState {
  version: 1;
  cursor: string | null;
  /** Monotonic counter for operation ids. */
  seq: number;
  /** The first scan has run (its values are dated at the epoch, see scan()). */
  scanned: boolean;
  lastSyncAt: string | null;
  known: Record<string, Known>;
  outbox: Record<string, Pending>;
  /** The record kinds this device has pulled so far. A kind added by an app update is pulled from the start. */
  kinds?: string[];
}

const EPOCH = '1970-01-01T00:00:00.000Z';
const MAX_ATTEMPTS = 6;
const BATCH = 100;

const emptyState = (): PersistedState => ({ version: 1, cursor: null, seq: 0, scanned: false, lastSyncAt: null, known: {}, outbox: {} });

export const recordId = (kind: string, key: string) => `${kind}|${key}`;
export function splitId(id: string): { kind: string; key: string } {
  const i = id.indexOf('|');
  return { kind: id.slice(0, i), key: id.slice(i + 1) };
}

export interface EngineOptions {
  userId: string;
  deviceId: string;
  remote: RecordsRemote | null;
  storage: KeyValueStorage;
  domains: SyncDomain[];
  now?: () => number;
}

export const stateKey = (userId: string) => `shinobi-account-sync:${userId}`;

/* ------------------------------------------------------------------ */
/* Engine                                                              */
/* ------------------------------------------------------------------ */

export class AccountSyncEngine {
  readonly userId: string;
  private deviceId: string;
  private remote: RecordsRemote | null;
  private storage: KeyValueStorage;
  private domains: SyncDomain[];
  private specs = new Map<string, { spec: KindSpec; domain: SyncDomain }>();
  private now: () => number;
  private st: PersistedState = emptyState();
  private loaded = false;
  private running: Promise<AccountSyncStatus> | null = null;
  private applying = false;
  private status: AccountSyncStatus;
  private listeners = new Set<(s: AccountSyncStatus) => void>();

  constructor(o: EngineOptions) {
    this.userId = o.userId;
    this.deviceId = o.deviceId;
    this.remote = o.remote;
    this.storage = o.storage;
    this.domains = o.domains;
    this.now = o.now ?? Date.now;
    for (const d of o.domains) for (const spec of d.kinds) this.specs.set(spec.kind, { spec, domain: d });
    this.status = { state: o.remote ? 'idle' : 'disabled', pending: 0, failed: 0, lastSyncAt: null, lastError: null };
  }

  /* ----------------------------- state ----------------------------- */

  async load(): Promise<void> {
    if (this.loaded) return;
    try {
      const raw = await this.storage.getItem(stateKey(this.userId));
      const parsed = raw ? (JSON.parse(raw) as PersistedState) : null;
      this.st = parsed && parsed.version === 1 ? { ...emptyState(), ...parsed } : emptyState();
      // Rows of a kind the previous version did not know were skipped for good; read the table once more.
      const kinds = [...this.specs.keys()].sort();
      if (this.st.cursor !== null && kinds.some((k) => !this.st.kinds?.includes(k))) this.st.cursor = null;
      this.st.kinds = kinds;
    } catch (e) {
      console.warn('[account-sync] sync state unreadable; starting from the server copy', e);
      this.st = emptyState();
    }
    this.loaded = true;
    this.set({ lastSyncAt: this.st.lastSyncAt });
  }

  private async save(): Promise<void> {
    await this.storage.setItem(stateKey(this.userId), JSON.stringify(this.st));
  }

  /** Removes this account's sync bookkeeping from the device (sign-out, deletion). */
  async forget(): Promise<void> {
    await this.storage.removeItem(stateKey(this.userId));
    this.st = emptyState();
  }

  /* ----------------------------- status ---------------------------- */

  getStatus(): AccountSyncStatus {
    const items = Object.values(this.st.outbox);
    return { ...this.status, pending: items.filter((p) => !p.failed).length, failed: items.filter((p) => p.failed).length };
  }

  onStatus(fn: (s: AccountSyncStatus) => void): () => void {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  private set(patch: Partial<AccountSyncStatus>) {
    this.status = { ...this.status, ...patch };
    const s = this.getStatus();
    for (const l of this.listeners) l(s);
  }

  /** Any local change the server has not accepted yet (including ones it refused). */
  hasUnsynced(): boolean { return Object.keys(this.st.outbox).length > 0; }

  /* ----------------------------- local ----------------------------- */

  private readAll(): Map<string, Json> {
    const out = new Map<string, Json>();
    for (const d of this.domains) {
      for (const [id, v] of Object.entries(d.read())) {
        if (this.specs.get(splitId(id).kind)?.domain === d) out.set(id, toJson(v));
      }
    }
    return out;
  }

  private enqueue(id: string, v: Json | null, at: string) {
    const known = this.st.known[id];
    this.st.seq += 1;
    this.st.outbox[id] = {
      op: `${this.deviceId}:${this.st.seq}`,
      v, at, hash: fingerprint(v),
      base: this.st.outbox[id]?.base ?? (known ? known.v : undefined),
      attempts: 0, nextAt: 0,
    };
  }

  /**
   * Queues every local difference from the agreed state. Returns how many
   * records changed. The first scan for an account on this device dates its
   * values at the epoch and skips defaults: data that existed before the
   * account (guest data being adopted) then merges with the account's data
   * instead of overriding it by recency.
   */
  scan(): number {
    if (!this.loaded) return 0;
    const first = !this.st.scanned;
    const at = first ? EPOCH : new Date(this.now()).toISOString();
    const current = this.readAll();
    let changed = 0;
    for (const [id, v] of current) {
      const spec = this.specs.get(splitId(id).kind)!.spec;
      const h = fingerprint(v);
      const pending = this.st.outbox[id];
      if (pending ? pending.hash === h : this.st.known[id]?.hash === h) continue;
      // A fresh install's default for a record the server has never had is
      // not a choice anyone made: never push it, on the first scan or later
      // (a later scan would date it "now" and let it beat real account data).
      if (!pending && !this.st.known[id] && spec.isDefault?.(v)) continue;
      // Changed back to exactly what the server has: nothing to send any more.
      if (pending && this.st.known[id]?.hash === h) { delete this.st.outbox[id]; changed += 1; continue; }
      this.enqueue(id, v, at);
      changed += 1;
    }
    // Per-item records that disappeared locally were deleted here.
    const ids = new Set([...Object.keys(this.st.known).filter((id) => this.st.known[id].v !== null), ...Object.keys(this.st.outbox).filter((id) => this.st.outbox[id].v !== null)]);
    for (const id of ids) {
      if (current.has(id)) continue;
      const entry = this.specs.get(splitId(id).kind);
      if (!entry?.spec.deletable) continue;
      if (this.st.outbox[id] && this.st.outbox[id].v === null) continue;
      if (!this.st.known[id] || this.st.known[id].v === null) { delete this.st.outbox[id]; changed += 1; continue; } // never reached the server
      this.enqueue(id, null, at);
      changed += 1;
    }
    if (first) this.st.scanned = true;
    if (changed || first) void this.save().catch((e) => console.warn('[account-sync] could not save sync state', e));
    if (changed) this.set({});
    return changed;
  }

  /** Writes values into their domains without the writes being seen as new local changes. */
  private apply(changes: Map<string, Json | null>) {
    if (!changes.size) return;
    const byDomain = new Map<SyncDomain, Record<string, Json | null>>();
    for (const [id, v] of changes) {
      const entry = this.specs.get(splitId(id).kind);
      if (!entry) continue;
      const bucket = byDomain.get(entry.domain) ?? {};
      bucket[id] = v;
      byDomain.set(entry.domain, bucket);
    }
    this.applying = true;
    try {
      for (const [d, c] of byDomain) {
        try { d.write(c); } catch (e) { console.error(`[account-sync] ${d.name}: could not apply synced records`, e); }
      }
    } finally {
      this.applying = false;
    }
  }

  /** Records the server's copy as agreed, re-reading what the domain actually holds. */
  private agree(id: string, rev: number, v: Json | null) {
    this.st.known[id] = { rev, hash: fingerprint(v), v };
  }

  /* ----------------------------- remote ---------------------------- */

  /** One full round. Concurrent calls share the round already running. */
  sync(): Promise<AccountSyncStatus> {
    if (!this.remote) return Promise.resolve(this.getStatus());
    this.running ??= this.round().finally(() => { this.running = null; });
    return this.running;
  }

  private async round(): Promise<AccountSyncStatus> {
    await this.load();
    const remote = this.remote!;
    this.set({ state: 'syncing', lastError: null });
    try {
      this.scan();
      // Push → pull → push: rows merged during the pull go up in the same round.
      for (let pass = 0; pass < 3; pass++) {
        const more = await this.push(remote);
        if (!more) break;
      }
      await this.pull(remote);
      for (let pass = 0; pass < 3; pass++) {
        const more = await this.push(remote);
        if (!more) break;
      }
      this.st.lastSyncAt = new Date(this.now()).toISOString();
      await this.save();
      this.set({ state: 'idle', lastSyncAt: this.st.lastSyncAt });
    } catch (e) {
      await this.save().catch(() => {});
      const state: AccountSyncState = e instanceof AuthError ? 'auth' : e instanceof NetworkError ? 'offline' : 'error';
      this.set({ state, lastError: e instanceof Error ? e.message : String(e) });
    }
    return this.getStatus();
  }

  /** Pushes due outbox entries. Returns true if a conflict was merged and needs pushing again. */
  private async push(remote: RecordsRemote): Promise<boolean> {
    const t = this.now();
    const due = Object.entries(this.st.outbox).filter(([, p]) => !p.failed && p.nextAt <= t).slice(0, BATCH);
    if (!due.length) return false;
    const sent = due.map(([id, p]) => {
      const { kind, key } = splitId(id);
      const change: PushChange = { kind, key, base_rev: this.st.known[id]?.rev ?? 0, op_id: p.op, data: { v: p.v, at: p.at }, deleted: p.v === null };
      return { id, op: p.op, p, change };
    });
    let results: PushResult[];
    try {
      results = await remote.push(sent.map((s) => s.change));
    } catch (e) {
      if (!(e instanceof AuthError)) for (const s of sent) this.backoff(s.id, s.op, e instanceof Error ? e.message : String(e), false);
      throw e instanceof AuthError || e instanceof NetworkError ? e : new NetworkError(e instanceof Error ? e.message : String(e));
    }
    let again = false;
    const toApply = new Map<string, Json | null>();
    for (const r of results) {
      const s = sent.find((x) => x.change.kind === r.kind && x.change.key === r.key);
      if (!s) continue;
      if (r.status === 'ok') {
        this.agree(s.id, r.rev, s.p.v);
        // Only clear the entry if nothing changed locally while the request was in flight.
        if (this.st.outbox[s.id]?.op === s.op) delete this.st.outbox[s.id];
      } else if (r.status === 'conflict') {
        const remoteSide: Side = { v: r.remote.deleted ? null : (r.remote.data?.v ?? null), at: r.remote.data?.at ?? EPOCH };
        if (this.resolve(s.id, r.remote.rev, remoteSide, toApply)) again = true;
      } else if (r.error === 'row not found') {
        // The server lost (or never had) the row this device thinks it has: send it as new.
        if (this.st.known[s.id]) this.st.known[s.id].rev = 0;
        this.backoff(s.id, s.op, r.error, false);
        this.st.outbox[s.id] && (this.st.outbox[s.id].nextAt = 0);
        again = true;
      } else {
        this.backoff(s.id, s.op, r.error, true);
      }
    }
    this.apply(toApply);
    await this.save();
    return again;
  }

  private backoff(id: string, op: string, error: string, countsTowardFailure: boolean) {
    const p = this.st.outbox[id];
    if (!p || p.op !== op) return;
    p.attempts += 1;
    p.error = error.slice(0, 300);
    p.nextAt = this.now() + Math.min(600_000, 5000 * 2 ** (p.attempts - 1));
    if (countsTowardFailure && p.attempts >= MAX_ATTEMPTS) p.failed = true;
  }

  /**
   * Both sides changed `id`. Merges with the kind's policy; the merged value
   * is applied locally and, if it differs from the server's, queued for push.
   * Returns true if something new was queued.
   */
  private resolve(id: string, remoteRev: number, remote: Side, toApply: Map<string, Json | null>): boolean {
    const entry = this.specs.get(splitId(id).kind);
    const pending = this.st.outbox[id];
    this.agree(id, remoteRev, remote.v);
    if (!entry || !pending) {
      toApply.set(id, remote.v);
      return false;
    }
    const local: Side = { v: pending.v, at: pending.at };
    const merged = entry.spec.policy(local, remote, { base: pending.base });
    toApply.set(id, merged.v);
    if (sameValue(merged, remote)) {
      delete this.st.outbox[id];
      return false;
    }
    this.st.seq += 1;
    this.st.outbox[id] = { op: `${this.deviceId}:${this.st.seq}`, v: merged.v, at: merged.at, hash: fingerprint(merged.v), base: remote.v, attempts: 0, nextAt: 0 };
    return true;
  }

  private async pull(remote: RecordsRemote) {
    for (let page = 0; page < 100; page++) {
      const { rows, cursor } = await remote.pull(this.st.cursor);
      const toApply = new Map<string, Json | null>();
      for (const row of rows) {
        if (!this.specs.has(row.kind)) continue; // a newer app version's record: leave it alone
        const id = recordId(row.kind, row.key);
        if ((this.st.known[id]?.rev ?? 0) >= row.rev) continue; // our own write coming back
        const side: Side = { v: row.deleted ? null : (row.data?.v ?? null), at: row.data?.at ?? EPOCH };
        if (this.st.outbox[id]) this.resolve(id, row.rev, side, toApply);
        else { this.agree(id, row.rev, side.v); toApply.set(id, side.v); }
      }
      this.apply(toApply);
      if (cursor != null) this.st.cursor = cursor;
      await this.save();
      if (!rows.length || cursor == null) break;
    }
  }

  /* ----------------------------- wiring ---------------------------- */

  /**
   * Watches the domains: local changes are queued straight away (cheap) and
   * a sync is scheduled shortly after, so bursts of edits become one push.
   * Returns a function that stops watching.
   */
  watch(opts: { debounceMs?: number; onLocalChange?: () => void } = {}): () => void {
    const wait = opts.debounceMs ?? 1500;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const changed = () => {
      if (this.applying) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        if (this.scan() > 0) opts.onLocalChange?.();
      }, wait);
    };
    const offs = this.domains.map((d) => d.subscribe(changed));
    return () => {
      if (timer) clearTimeout(timer);
      offs.forEach((off) => off());
    };
  }
}
