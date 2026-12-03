/**
 * Account sync coordinator — the one place that decides whose data the local
 * stores hold, and whether it is being synced.
 *
 * Sync is opt-in, per account, per device. Until someone turns it on, nothing
 * here does anything: the stores and the Journal behave exactly as they always
 * have, signed in or not, and nothing personal is sent anywhere.
 *
 * Turning it on makes the account the *owner* of the local data:
 * - The guest's data is first saved in the guest vault, so it is never lost
 *   and comes back when the account leaves the device (DECISIONS.md → D10).
 * - "Bring" (merge): this device's data stays in the stores and is merged into
 *   the account — union/furthest/newest per record kind (D8), dated at the
 *   epoch so it never overrides the account by recency (D9). The guest Journal
 *   is copied into the account's own Journal file (D11).
 * - "Separate": the stores start from a fresh install and fill from the
 *   account; the guest's data waits in the vault.
 *
 * Leaving (sign-out, another account, a session that ended on its own):
 * - Everything synced → the account's local copy is removed; it is in the cloud.
 * - Unsynced changes, or sync turned off → the user chooses to keep a private
 *   copy (restored only when the same account signs in again) or remove it.
 *   An identity change nobody asked for always keeps the copy: nothing is lost.
 * Either way the guest's data comes back.
 *
 * Invariants this file keeps, and the tests check:
 * - The guest vault exists exactly while an account owns the stores.
 * - An account's sync bookkeeping and Journal file exist exactly while it owns
 *   the stores or has a private copy put aside — so a first sync always starts
 *   clean and a stale "last agreed" state can never turn into deletions.
 * - Each step is recorded before it changes anything, and replayed after a
 *   crash, so an interrupted switch never mixes two people's data.
 *
 * Plain TypeScript; storage, stores, Journal, records sync and clock are injected.
 */
import { stateKey, type AccountSyncStatus, type KeyValueStorage } from './sync/engine.ts';
import type { Json } from './sync/json.ts';
import type { VaultStore } from './vault.ts';

/* ------------------------------------------------------------------ */
/* Contracts                                                           */
/* ------------------------------------------------------------------ */

export interface JournalSyncStatus { state: string; pending: number; conflicts: number; lastError: string | null }

/** The Journal as the coordinator needs it: one file per identity (D11). */
export interface JournalLink {
  /** Shows this identity's Journal (null = guest). */
  switchTo(identity: string | null): void;
  /** Merges the guest Journal into an account's file, queuing every row. */
  adopt(from: string | null, to: string): void;
  /** Deletes an account's Journal file from the device. */
  remove(userId: string): void;
  hasContent(identity: string | null): boolean;
  /** Connects the shown (account) Journal to the server; `null` disconnects. */
  connect(userId: string | null): void;
  sync(): Promise<JournalSyncStatus>;
  pending(): number;
  onChange(listener: () => void): () => void;
}

/** The records sync (AccountSyncController) as the coordinator needs it. */
export interface RecordsLink {
  setIdentity(userId: string | null): Promise<void>;
  sync(trigger?: string): Promise<AccountSyncStatus>;
  hasUnsynced(): boolean;
  getStatus(): AccountSyncStatus;
  onChange(listener: () => void): () => void;
}

export type FirstSyncChoice = 'merge' | 'separate';
export type LeaveChoice = 'keep' | 'remove';

export type SyncPhase = 'off' | 'starting' | 'idle' | 'syncing' | 'offline' | 'error' | 'auth';

export interface SyncOverview {
  /** The signed-in, verified account, if any. */
  userId: string | null;
  /** Sync is on for this account on this device. */
  enabled: boolean;
  /** Whose data the stores hold: null for this device's own (guest) data. */
  owner: string | null;
  phase: SyncPhase;
  /** Local changes not yet accepted by the server (records + Journal). */
  pending: number;
  /** Records the server keeps refusing. */
  failed: number;
  /** Journal documents edited on two devices, waiting for a choice. */
  conflicts: number;
  lastSyncAt: string | null;
  lastError: string | null;
  /** A switch of whose data is shown is in progress. */
  switching: boolean;
  /** A private copy of this account's data is kept on this device. */
  hasPrivateCopy: boolean;
}

interface Transition { kind: 'enter' | 'leave'; userId: string; mode?: 'merge' | 'separate' | 'stash'; keep?: boolean }

interface DeviceState {
  version: 1;
  owner: string | null;
  enabled: Record<string, true>;
  stashed: Record<string, true>;
  lastSyncAt: Record<string, string>;
  transition: Transition | null;
}

export const DEVICE_STATE_KEY = 'shinobi-sync-device';
export const vaultKey = (identity: string | null) => `shinobi-vault:${identity ?? 'guest'}`;

const emptyState = (): DeviceState => ({ version: 1, owner: null, enabled: {}, stashed: {}, lastSyncAt: {}, transition: null });

export interface CoordinatorOptions {
  storage: KeyValueStorage;
  stores: VaultStore[];
  journal: JournalLink;
  records: RecordsLink;
  now?: () => number;
  /** Timers, injected so tests control time. */
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
  /** Delay before syncing after a Journal edit. */
  journalDebounceMs?: number;
  /** While in the foreground and idle, pull changes from other devices this often. */
  periodicMs?: number;
}

const RETRY_BASE_MS = 15_000;
const RETRY_MAX_MS = 5 * 60_000;

/* ------------------------------------------------------------------ */
/* Coordinator                                                         */
/* ------------------------------------------------------------------ */

export class SyncCoordinator {
  private o: Required<Pick<CoordinatorOptions, 'now' | 'setTimer' | 'clearTimer' | 'journalDebounceMs' | 'periodicMs'>> & CoordinatorOptions;
  private st: DeviceState = emptyState();
  private ready: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  /** The verified account currently signed in. */
  private active: string | null = null;
  /** Sync is running for this account right now. */
  private running: string | null = null;
  private switching = false;
  private journalStatus: JournalSyncStatus | null = null;
  private journalRound: Promise<JournalSyncStatus> | null = null;
  private lastError: string | null = null;
  private listeners = new Set<(o: SyncOverview) => void>();
  private foreground = true;
  private retryTimer: unknown = null;
  private retries = 0;
  private periodicTimer: unknown = null;
  private journalTimer: unknown = null;
  private offRecords: (() => void) | null = null;
  private offJournal: (() => void) | null = null;

  constructor(options: CoordinatorOptions) {
    this.o = {
      now: Date.now,
      setTimer: (fn, ms) => setTimeout(fn, ms),
      clearTimer: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
      journalDebounceMs: 2000,
      periodicMs: 5 * 60_000,
      ...options,
    };
  }

  /* ----------------------------- state ----------------------------- */

  /** Loads the device state and finishes any switch a crash interrupted. Safe to call more than once. */
  init(): Promise<void> {
    this.ready ??= (async () => {
      await Promise.all(this.o.stores.map((s) => s.ready().catch(() => {})));
      try {
        const raw = await this.o.storage.getItem(DEVICE_STATE_KEY);
        const parsed = raw ? (JSON.parse(raw) as DeviceState) : null;
        this.st = parsed?.version === 1 ? { ...emptyState(), ...parsed } : emptyState();
      } catch (e) {
        console.warn('[account-sync] device sync state unreadable; starting with this device’s own data', e);
        this.st = emptyState();
      }
      if (this.st.transition) await this.replay(this.st.transition);
      // The Journal module starts every launch on the guest file, but the
      // stores (and so the Journal) belong to whoever owned them when the app
      // closed. Without this, the owner's Journal stayed hidden after a
      // relaunch and turning sync on failed with "The guest Journal is never
      // synced". Only opens a file: nothing is copied, merged or removed.
      this.o.journal.switchTo(this.st.owner);
      this.offRecords = this.o.records.onChange(() => this.publish());
      this.offJournal = this.o.journal.onChange(() => this.journalChanged());
    })();
    return this.ready;
  }

  private async save() {
    await this.o.storage.setItem(DEVICE_STATE_KEY, JSON.stringify(this.st));
  }

  /** Runs one lifecycle step at a time, in order. */
  private serial<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.queue.then(() => this.init()).then(fn);
    this.queue = next.catch(() => {});
    return next;
  }

  overview(): SyncOverview {
    const uid = this.active;
    const enabled = !!uid && !!this.st.enabled[uid];
    const records = this.running ? this.o.records.getStatus() : null;
    const journal = this.journalStatus;
    const pending = (records?.pending ?? 0) + (this.running ? this.o.journal.pending() : 0);
    let phase: SyncPhase = 'off';
    if (enabled) {
      if (this.switching || !this.running) phase = 'starting';
      else {
        const states = [records?.state, journal?.state];
        phase = states.includes('syncing') || this.journalRound ? 'syncing'
          : states.includes('auth') ? 'auth'
            : states.includes('error') ? 'error'
              : states.includes('offline') ? 'offline'
                : 'idle';
      }
    }
    return {
      userId: uid,
      enabled,
      owner: this.st.owner,
      phase,
      pending,
      failed: records?.failed ?? 0,
      conflicts: journal?.conflicts ?? 0,
      lastSyncAt: uid ? this.st.lastSyncAt[uid] ?? null : null,
      lastError: phase === 'idle' ? null : this.lastError ?? records?.lastError ?? journal?.lastError ?? null,
      switching: this.switching,
      hasPrivateCopy: !!uid && !!this.st.stashed[uid],
    };
  }

  onChange(listener: (o: SyncOverview) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private publish() {
    const o = this.overview();
    for (const l of [...this.listeners]) {
      try { l(o); } catch (e) { console.error('[account-sync] an overview listener failed', e); }
    }
  }

  /* ---------------------------- identity --------------------------- */

  /**
   * The signed-in, *verified* account (or null). Called on every identity
   * change, at launch included. An unverified sign-up counts as no account:
   * its data is not its own yet.
   */
  setIdentity(userId: string | null): Promise<void> {
    return this.serial(async () => {
      this.active = userId;
      const owner = this.st.owner;
      // The stores belong to someone who is no longer here, and nobody chose
      // what happens to their data (session expired, revoked, another account):
      // keep a private copy so nothing unsynced is lost.
      if (owner && owner !== userId) await this.leave(owner, 'keep');
      if (userId && this.st.enabled[userId]) {
        if (this.st.owner !== userId) await this.enter(userId, this.st.stashed[userId] ? 'stash' : 'separate');
        await this.startSync(userId);
      }
      this.publish();
    });
  }

  /**
   * Turns sync on for the signed-in account. `choice` only matters the first
   * time (or after the account's data was removed from this device): bring
   * this device's data into the account, or keep it apart.
   */
  enable(choice: FirstSyncChoice): Promise<void> {
    return this.serial(async () => {
      const uid = this.active;
      if (!uid) throw new Error('Sign in to a verified account to turn sync on');
      if (this.st.owner !== uid) {
        if (this.st.owner) await this.leave(this.st.owner, 'keep');
        await this.enter(uid, this.st.stashed[uid] ? 'stash' : choice);
      }
      // Recorded only once the data is in place: a crash before this leaves
      // sync off with nothing lost, rather than on with the wrong first sync.
      this.st.enabled[uid] = true;
      await this.save();
      await this.startSync(uid);
      this.publish();
    });
  }

  /**
   * Turns sync off. Nothing is uploaded or fetched any more; the account's
   * data stays in the stores and keeps working, exactly as before.
   */
  disable(): Promise<void> {
    return this.serial(async () => {
      const uid = this.active;
      if (!uid) return;
      delete this.st.enabled[uid];
      await this.save();
      await this.stopSync();
      this.publish();
    });
  }

  /** What signing out would mean for the data on this device — asked before the dialog. */
  signOutPlan(): { owner: string | null; enabled: boolean; unsynced: number; failed: number } {
    const uid = this.st.owner;
    const records = this.running ? this.o.records.getStatus() : null;
    return {
      owner: uid,
      enabled: !!uid && !!this.st.enabled[uid],
      // Sync off means nothing since then has reached the account.
      unsynced: !uid ? 0 : (this.running ? (records?.pending ?? 0) + (records?.failed ?? 0) + this.o.journal.pending() : Number.POSITIVE_INFINITY),
      failed: records?.failed ?? 0,
    };
  }

  /**
   * Puts the account's data away before the session ends: called by the
   * sign-out flow *before* the auth sign-out, so the identity change that
   * follows finds the guest's data already back.
   */
  prepareSignOut(choice: LeaveChoice): Promise<void> {
    return this.serial(async () => {
      if (this.st.owner) await this.leave(this.st.owner, choice);
      this.active = null;
      this.publish();
    });
  }

  /**
   * Removes everything this device holds for an account (account deletion):
   * its stores' copy, Journal file, private copy and settings. The guest's
   * data comes back.
   */
  forgetAccount(userId: string): Promise<void> {
    return this.serial(async () => {
      if (this.st.owner === userId) await this.leave(userId, 'remove');
      await this.dropPrivateCopy(userId);
      delete this.st.enabled[userId];
      delete this.st.lastSyncAt[userId];
      await this.save();
      if (this.active === userId) this.active = null;
      this.publish();
    });
  }

  /** Whether this device holds data a guest has collected (for the first-sync choice). */
  guestHasData(): boolean {
    if (this.st.owner) return true; // the guest's data is in the vault
    return this.o.stores.some((s) => s.hasData()) || this.o.journal.hasContent(null);
  }

  /* --------------------------- transitions ------------------------- */

  /** Guest → account. */
  private async enter(userId: string, mode: 'merge' | 'separate' | 'stash') {
    if (this.st.owner === userId) return;
    this.switching = true;
    this.publish();
    try {
      if (mode !== 'stash') {
        // Nothing of an earlier visit may survive into a fresh first sync.
        await this.o.storage.removeItem(stateKey(userId));
        this.o.journal.remove(userId);
      }
      const guest: Record<string, Json> = {};
      for (const s of this.o.stores) guest[s.name] = s.snapshot();
      await this.o.storage.setItem(vaultKey(null), JSON.stringify(guest));
      this.st.transition = { kind: 'enter', userId, mode };
      await this.save();
      await this.replay(this.st.transition);
    } finally {
      this.switching = false;
    }
  }

  /** Account → guest. `keep` puts the account's data aside for its next sign-in. */
  private async leave(userId: string, choice: LeaveChoice) {
    this.switching = true;
    this.publish();
    try {
      if (this.running === userId) await this.stopSync();
      const keep = choice === 'keep';
      if (keep) {
        const copy: Record<string, Json> = {};
        for (const s of this.o.stores) copy[s.name] = s.snapshot();
        await this.o.storage.setItem(vaultKey(userId), JSON.stringify(copy));
        this.st.stashed[userId] = true;
      }
      this.st.transition = { kind: 'leave', userId, keep };
      await this.save();
      await this.replay(this.st.transition);
    } finally {
      this.switching = false;
    }
  }

  /** The part of a switch that changes the stores. Idempotent: replayed after a crash. */
  private async replay(t: Transition) {
    if (t.kind === 'enter') {
      if (t.mode === 'separate') for (const s of this.o.stores) s.restore(null);
      if (t.mode === 'stash') {
        const copy = await this.readVault(t.userId);
        // Without the copy, the bookkeeping that matched it would read the
        // empty stores as "everything was deleted": start that part afresh.
        if (!copy) await this.o.storage.removeItem(stateKey(t.userId));
        for (const s of this.o.stores) s.restore(copy?.[s.name] ?? null);
      }
      // 'merge' keeps what the stores hold: it becomes the account's first scan.
      this.o.journal.switchTo(t.userId);
      if (t.mode === 'merge') this.o.journal.adopt(null, t.userId);
      this.st.owner = t.userId;
      this.st.transition = null;
      if (t.mode === 'stash') delete this.st.stashed[t.userId];
      await this.save();
      if (t.mode === 'stash') await this.o.storage.removeItem(vaultKey(t.userId));
      return;
    }
    // leave
    const guest = await this.readVault(null);
    for (const s of this.o.stores) s.restore(guest?.[s.name] ?? null);
    this.o.journal.switchTo(null);
    if (!t.keep) {
      await this.o.storage.removeItem(stateKey(t.userId));
      this.o.journal.remove(t.userId);
    }
    this.st.owner = null;
    this.st.transition = null;
    await this.save();
    await this.o.storage.removeItem(vaultKey(null));
  }

  private async readVault(identity: string | null): Promise<Record<string, Json> | null> {
    try {
      const raw = await this.o.storage.getItem(vaultKey(identity));
      const parsed = raw ? (JSON.parse(raw) as unknown) : null;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, Json>) : null;
    } catch (e) {
      console.warn('[account-sync] a saved copy could not be read', e);
      return null;
    }
  }

  private async dropPrivateCopy(userId: string) {
    if (!this.st.stashed[userId]) return;
    delete this.st.stashed[userId];
    await this.save();
    await this.o.storage.removeItem(vaultKey(userId));
    await this.o.storage.removeItem(stateKey(userId));
    this.o.journal.remove(userId);
  }

  /* ------------------------------ sync ----------------------------- */

  private async startSync(userId: string) {
    if (this.running === userId) return;
    if (this.running) await this.stopSync();
    // Sync only ever runs for the owner of this device's data: make sure their Journal is the one shown.
    this.o.journal.switchTo(userId);
    this.o.journal.connect(userId);
    await this.o.records.setIdentity(userId); // queues local data and starts its first round
    this.running = userId;
    this.retries = 0;
    void this.sync('sign-in');
    this.schedulePeriodic();
  }

  private async stopSync() {
    this.clearTimers();
    await this.o.records.setIdentity(null);
    this.o.journal.connect(null);
    this.running = null;
    this.journalStatus = null;
    this.lastError = null;
  }

  /**
   * One round of both syncs. Never throws and never blocks the caller's
   * screen: failures become the status, and a retry is scheduled.
   */
  async sync(trigger = 'manual'): Promise<SyncOverview> {
    const uid = this.running;
    if (!uid) return this.overview();
    this.publish();
    const [records, journal] = await Promise.all([
      this.o.records.sync(trigger).catch((e: unknown) => ({ state: 'error', lastError: String(e) }) as AccountSyncStatus),
      this.syncJournal(),
    ]);
    if (this.running !== uid) return this.overview();
    const ok = records.state === 'idle' && journal.state === 'idle';
    if (ok) {
      this.st.lastSyncAt[uid] = new Date(this.o.now()).toISOString();
      this.lastError = null;
      this.retries = 0;
      await this.save().catch(() => {});
    } else {
      this.lastError = records.state !== 'idle' ? records.lastError : journal.lastError;
      if (records.state !== 'auth' && journal.state !== 'auth') this.scheduleRetry();
    }
    this.publish();
    return this.overview();
  }

  private syncJournal(): Promise<JournalSyncStatus> {
    this.journalRound ??= this.o.journal.sync()
      .catch((e: unknown): JournalSyncStatus => ({ state: 'error', pending: this.o.journal.pending(), conflicts: 0, lastError: String(e) }))
      .then((s) => { this.journalStatus = s; return s; })
      .finally(() => { this.journalRound = null; });
    return this.journalRound;
  }

  /** A Journal edit: push it shortly after the burst ends. */
  private journalChanged() {
    this.publish();
    if (!this.running || this.o.journal.pending() === 0) return;
    if (this.journalTimer) this.o.clearTimer(this.journalTimer);
    this.journalTimer = this.o.setTimer(() => {
      this.journalTimer = null;
      void this.syncJournal().then(() => this.publish());
    }, this.o.journalDebounceMs);
  }

  /** The app came back to the foreground (or went to the background). */
  setForeground(foreground: boolean) {
    this.foreground = foreground;
    if (!foreground) { this.clearTimers(); return; }
    if (this.running) {
      void this.sync('resume');
      this.schedulePeriodic();
    }
  }

  /** Retries after a failure, backing off; this is also how a returning connection is noticed. */
  private scheduleRetry() {
    if (!this.foreground || !this.running) return;
    if (this.retryTimer) this.o.clearTimer(this.retryTimer);
    const wait = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** this.retries);
    this.retries += 1;
    this.retryTimer = this.o.setTimer(() => { this.retryTimer = null; void this.sync('reconnect'); }, wait);
  }

  private schedulePeriodic() {
    if (!this.foreground || !this.running) return;
    if (this.periodicTimer) this.o.clearTimer(this.periodicTimer);
    this.periodicTimer = this.o.setTimer(() => {
      this.periodicTimer = null;
      void this.sync('periodic').then(() => this.schedulePeriodic());
    }, this.o.periodicMs);
  }

  private clearTimers() {
    for (const t of [this.retryTimer, this.periodicTimer, this.journalTimer]) if (t) this.o.clearTimer(t);
    this.retryTimer = null;
    this.periodicTimer = null;
    this.journalTimer = null;
  }

  /** Stops everything (tests, hot reload). */
  dispose() {
    this.clearTimers();
    this.offRecords?.();
    this.offJournal?.();
  }
}
