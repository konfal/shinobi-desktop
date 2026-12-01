/**
 * What turns an account into a syncing account.
 *
 * One object owns the lifecycle: when an identity becomes active it builds an
 * engine for that user, watches the stores for local changes, and syncs on the
 * events worth syncing on (plan 3.5). When the identity goes away it stops,
 * and on sign-out it forgets that account's bookkeeping.
 *
 * Rules it exists to keep:
 * - Only ever one engine, for one account. Switching accounts tears the old
 *   one down first, so two engines can never push the same store.
 * - Sync only for a *verified* account. An unverified sign-up has no business
 *   writing to the cloud, and the server would refuse it anyway.
 * - Nothing here blocks the user. Every trigger is fire-and-forget; the engine
 *   already keeps one round at a time and retries on its own.
 *
 * Deliberately not here: the identity vaults (Phase 5). This controller stops
 * and starts syncing; moving an account's data in and out of the local stores
 * on sign-out is a separate step that will hook into the same identity change.
 */
import {
  AccountSyncEngine, type AccountSyncStatus, type KeyValueStorage, type RecordsRemote, type SyncDomain,
} from './sync/engine.ts';

export type SyncTrigger = 'sign-in' | 'launch' | 'resume' | 'reconnect' | 'local-change' | 'manual' | 'periodic';

export interface ControllerOptions {
  /** The stores to sync, built fresh for each identity. */
  domains: (userId: string) => SyncDomain[];
  /** The server side, or null to run local-only (no project configured). */
  remote: (userId: string) => RecordsRemote | null;
  storage: KeyValueStorage;
  /** Stable per-installation id, used to build operation ids. */
  deviceId: string;
  /** How long to wait after a local change before pushing (bursts become one push). */
  debounceMs?: number;
  now?: () => number;
}

export interface ControllerState {
  userId: string | null;
  status: AccountSyncStatus;
}

const IDLE: AccountSyncStatus = { state: 'disabled', pending: 0, failed: 0, lastSyncAt: null, lastError: null };

export class AccountSyncController {
  private options: ControllerOptions;
  private engine: AccountSyncEngine | null = null;
  private stopWatching: (() => void) | null = null;
  private listeners = new Set<(s: ControllerState) => void>();
  private offStatus: (() => void) | null = null;
  /** The last status seen, so a screen can read it before the first sync. */
  private status: AccountSyncStatus = IDLE;

  constructor(options: ControllerOptions) {
    this.options = options;
  }

  /* ----------------------------- state ----------------------------- */

  get userId(): string | null {
    return this.engine?.userId ?? null;
  }

  getState(): ControllerState {
    return { userId: this.userId, status: this.engine?.getStatus() ?? this.status };
  }

  onChange(listener: (state: ControllerState) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private publish() {
    const state = this.getState();
    for (const l of [...this.listeners]) {
      try { l(state); } catch (e) { console.error('[account-sync] a status listener failed', e); }
    }
  }

  /** Local changes the server has not accepted yet — checked before signing out. */
  hasUnsynced(): boolean {
    return this.engine?.hasUnsynced() ?? false;
  }

  /* --------------------------- lifecycle --------------------------- */

  /**
   * Points the controller at an account, or at nobody. Called from the account
   * store's `onIdentity`, and again when verification completes.
   *
   * `verified` false means an account exists but has not confirmed its email:
   * the engine is not started, because the server would refuse its writes.
   */
  async setIdentity(userId: string | null, options: { verified?: boolean } = {}): Promise<void> {
    const verified = options.verified ?? true;
    const wanted = userId && verified ? userId : null;
    if (this.engine?.userId === wanted) return;

    await this.teardown();
    if (!wanted) { this.publish(); return; }

    const engine = new AccountSyncEngine({
      userId: wanted,
      deviceId: this.options.deviceId,
      remote: this.options.remote(wanted),
      storage: this.options.storage,
      domains: this.options.domains(wanted),
      ...(this.options.now ? { now: this.options.now } : {}),
    });
    this.engine = engine;
    this.offStatus = engine.onStatus((status) => { this.status = status; this.publish(); });

    await engine.load();
    // Queue what is already on this device before anything else happens, so a
    // first sync carries the local state rather than overwriting it.
    engine.scan();
    this.stopWatching = engine.watch({
      debounceMs: this.options.debounceMs,
      onLocalChange: () => { void this.sync('local-change'); },
    });
    this.publish();
    void this.sync('sign-in');
  }

  /** Stops syncing but keeps the account's bookkeeping, for a later sign-in. */
  async teardown(): Promise<void> {
    this.stopWatching?.();
    this.stopWatching = null;
    this.offStatus?.();
    this.offStatus = null;
    this.engine = null;
    this.status = IDLE;
  }

  /**
   * Stops syncing *and* forgets this account's sync state on this device —
   * the sign-out and account-deletion path. Any unsynced change is lost, so
   * check `hasUnsynced()` and let the user decide first.
   */
  async forget(): Promise<void> {
    const engine = this.engine;
    this.stopWatching?.();
    this.stopWatching = null;
    this.offStatus?.();
    this.offStatus = null;
    this.engine = null;
    this.status = IDLE;
    if (engine) {
      try { await engine.forget(); } catch (e) { console.warn('[account-sync] could not clear the sync state', e); }
    }
    this.publish();
  }

  /* ---------------------------- triggers --------------------------- */

  /**
   * Asks for a sync. Safe to call from anywhere and as often as you like: the
   * engine shares one round, so a burst of triggers is one request.
   * Resolves when the round this trigger joined has finished.
   */
  async sync(trigger: SyncTrigger = 'manual'): Promise<AccountSyncStatus> {
    const engine = this.engine;
    if (!engine) return this.status;
    try {
      return await engine.sync();
    } catch (e) {
      // The engine turns failures into a status rather than throwing; this is
      // only here so a trigger can never take a screen down with it.
      console.error(`[account-sync] the ${trigger} sync failed unexpectedly`, e);
      return engine.getStatus();
    }
  }

  /** The app came back to the foreground, or the window was focused again. */
  resumed(): void { void this.sync('resume'); }

  /** The device is back online. */
  reconnected(): void { void this.sync('reconnect'); }

  /** The app started (after the stored session was restored). */
  launched(): void { void this.sync('launch'); }
}

/* ------------------------------------------------------------------ */
/* Device identity                                                     */
/* ------------------------------------------------------------------ */

export const DEVICE_ID_KEY = 'shinobi-device-id';

/**
 * A stable id for this installation. It only has to be unique per device, so
 * operation ids from two devices never collide; it says nothing about the
 * device or the person, and is never sent anywhere on its own.
 */
export async function deviceId(storage: KeyValueStorage): Promise<string> {
  try {
    const stored = await storage.getItem(DEVICE_ID_KEY);
    if (stored && /^[a-z0-9-]{6,64}$/.test(stored)) return stored;
  } catch (e) {
    console.warn('[account-sync] could not read the device id', e);
  }
  const fresh = `d-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
  try {
    await storage.setItem(DEVICE_ID_KEY, fresh);
  } catch (e) {
    // A device that cannot remember its id still works: it just looks like a
    // new device to the outbox after a restart, which the op ids tolerate.
    console.warn('[account-sync] could not store the device id', e);
  }
  return fresh;
}

/* ------------------------------------------------------------------ */
/* As the coordinator sees it                                          */
/* ------------------------------------------------------------------ */

/** The controller behind the narrow interface the sync coordinator uses. */
export function recordsLink(controller: AccountSyncController) {
  return {
    setIdentity: (userId: string | null) => controller.setIdentity(userId),
    sync: (trigger?: string) => controller.sync((trigger ?? 'manual') as SyncTrigger),
    hasUnsynced: () => controller.hasUnsynced(),
    getStatus: () => controller.getState().status,
    onChange: (listener: () => void) => controller.onChange(() => listener()),
  };
}
