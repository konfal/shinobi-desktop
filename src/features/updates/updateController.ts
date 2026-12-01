/**
 * One update state machine for SHINOBI, shared by the Android app (EAS Update,
 * see expoUpdatesAdapter.ts) and the desktop app (Tauri updater, see
 * desktop/src/platform/tauriUpdater.ts). Each platform supplies an adapter
 * that knows how to check, download and apply; this file decides *when*, keeps
 * the state the UI shows, and makes sure a failure never escapes as a crash.
 *
 * States
 *   disabled     updates cannot work in this build (Expo Go, dev server, no
 *                updater configured) — nothing is shown
 *   idle         not checked yet
 *   checking     asking the server
 *   upToDate     nothing newer for this build
 *   available    a newer version exists, not downloaded (desktop asks first)
 *   downloading  fetching it (progress 0–1, or null when unknown)
 *   ready        downloaded and verified; applies on restart
 *   installing   being applied
 *   failed       the last step failed; the app keeps running what it has
 *   offline      the server could not be reached; tried again later
 *
 * Pure TypeScript with injected dependencies, so every transition is tested
 * under Node (updateController.test.ts).
 */

export interface UpdateInfo {
  /** Stable id of the update (EAS update id, or the desktop version). */
  id: string;
  /** Version shown to people, when known. */
  version: string | null;
  /** Short release summary, when the server gives one. */
  notes: string | null;
  /** A rollback to the build's embedded bundle (EAS), not a new version. */
  rollback?: boolean;
}

export type CheckResult =
  | { kind: 'available'; update: UpdateInfo }
  | { kind: 'none' }
  /** The server has an update, but not for this build's runtime (native changes): never applied. */
  | { kind: 'incompatible'; reason: string }
  /** This build has no update source configured (a local desktop build): stay silent. */
  | { kind: 'unconfigured'; reason: string };

export interface UpdateAdapter {
  /** Why updates are off in this build, or null when they can work. */
  disabledReason(): string | null;
  check(): Promise<CheckResult>;
  /** Downloads (and verifies) the update found by the last check. Resolves false when it turned out not to be new. */
  download(onProgress: (fraction: number | null) => void): Promise<boolean>;
  /** Applies a downloaded update: reload (Android) or install + relaunch (desktop). */
  apply(): Promise<void>;
}

export type UpdatePhase =
  | 'disabled' | 'idle' | 'checking' | 'upToDate' | 'available'
  | 'downloading' | 'ready' | 'installing' | 'failed' | 'offline';

export interface UpdateState {
  phase: UpdatePhase;
  update: UpdateInfo | null;
  progress: number | null;
  /** A sentence for a person when phase is failed / offline / disabled. */
  message: string | null;
  /** Epoch ms of the last completed check. */
  lastCheckedAt: number | null;
  /** The user said "later" for this update: do not prompt again for it. */
  postponed: boolean;
}

export interface UpdatePolicy {
  /** Download as soon as an update is found (Android OTA) or wait for the user (desktop). */
  autoDownload: boolean;
  /** Minimum time between automatic checks (a manual check ignores it). */
  minCheckIntervalMs: number;
}

export interface UpdateDeps {
  now?: () => number;
  /** Remembers postponed update ids across launches. Failures are ignored. */
  storage?: { getItem(key: string): PromiseLike<string | null> | string | null; setItem(key: string, value: string): PromiseLike<unknown> | unknown };
  log?: (message: string, detail?: Record<string, unknown>) => void;
}

export const POSTPONED_KEY = 'shinobi-update-postponed';

/** True when an error means "no network", not "the update is broken". */
export function isOfflineError(error: unknown): boolean {
  const text = (error instanceof Error ? `${error.name} ${error.message}` : String(error ?? '')).toLowerCase();
  return /network|offline|timed? ?out|timeout|failed to fetch|unable to resolve host|enotfound|econn|internet|unreachable|dns|no route|connection (refused|reset|closed)/.test(text);
}

/** Signature / integrity failures: never retried silently, never installed. */
export function isVerificationError(error: unknown): boolean {
  const text = (error instanceof Error ? error.message : String(error ?? '')).toLowerCase();
  return /signature|minisign|pubkey|public key|verif|checksum|hash mismatch|integrity/.test(text);
}

const MESSAGES = {
  offline: 'SHINOBI could not reach the update server. It will try again later.',
  verification: 'An update was downloaded but did not pass its signature check, so it was not installed. Your current version keeps working.',
  download: 'The update could not be downloaded. Your current version keeps working; SHINOBI will try again later.',
  check: 'SHINOBI could not check for updates right now.',
  apply: 'The update could not be installed. Your current version keeps working.',
} as const;

export interface UpdateController {
  getState(): UpdateState;
  subscribe(listener: (state: UpdateState) => void): () => void;
  /** Reads remembered choices, then checks if the interval allows. Never throws. */
  start(): Promise<void>;
  /** Checks now (manual) or if due (automatic). Never throws. */
  check(options?: { manual?: boolean }): Promise<void>;
  /** Downloads the available update (desktop "Install", or a retry). Never throws. */
  download(): Promise<void>;
  /** Applies a ready update (restart). Never throws. */
  apply(): Promise<void>;
  /** "Later": keep the update, stop prompting for it; it applies at the next launch (Android) or when chosen (desktop). */
  postpone(): Promise<void>;
  /** Whether a prompt should be on screen now. */
  shouldPrompt(): boolean;
}

export function createUpdateController(adapter: UpdateAdapter, policy: UpdatePolicy, deps: UpdateDeps = {}): UpdateController {
  const now = deps.now ?? Date.now;
  const log = deps.log ?? (() => {});
  const listeners = new Set<(s: UpdateState) => void>();
  let postponedIds = new Set<string>();
  let busy: Promise<void> | null = null;

  const disabledReason = adapter.disabledReason();
  let state: UpdateState = {
    phase: disabledReason ? 'disabled' : 'idle',
    update: null, progress: null, message: disabledReason, lastCheckedAt: null, postponed: false,
  };

  const set = (patch: Partial<UpdateState>) => {
    state = { ...state, ...patch };
    for (const l of [...listeners]) { try { l(state); } catch { /* a listener never breaks updates */ } }
  };

  /** One operation at a time: a second tap or a resume during a check shares the running one. */
  const exclusive = (fn: () => Promise<void>): Promise<void> => {
    if (busy) return busy;
    busy = fn().catch((e) => { log('unexpected update error', { error: String(e) }); }).finally(() => { busy = null; });
    return busy;
  };

  const savePostponed = async () => {
    try { await deps.storage?.setItem(POSTPONED_KEY, JSON.stringify([...postponedIds].slice(-20))); } catch { /* best effort */ }
  };

  const fail = (stage: 'check' | 'download' | 'apply', error: unknown) => {
    const offline = isOfflineError(error);
    const verification = !offline && isVerificationError(error);
    log(`update ${stage} failed`, { offline, verification, error: error instanceof Error ? error.message : String(error) });
    set({
      phase: offline ? 'offline' : 'failed',
      progress: null,
      message: offline ? MESSAGES.offline : verification ? MESSAGES.verification : MESSAGES[stage],
      // After a failed check nothing is known; after a failed download the update
      // is kept so it can be retried — unless it failed verification, which a
      // retry of the same artifact cannot fix.
      update: stage === 'check' || verification ? null : state.update,
    });
  };

  async function runDownload() {
    const update = state.update;
    if (!update) return;
    set({ phase: 'downloading', progress: null, message: null });
    try {
      const fresh = await adapter.download((p) => set({ progress: p === null ? null : Math.max(0, Math.min(1, p)) }));
      if (!fresh) {
        log('downloaded update was not new');
        set({ phase: 'upToDate', update: null, progress: null });
        return;
      }
      log('update ready', { id: update.id });
      set({ phase: 'ready', progress: 1, postponed: postponedIds.has(update.id) });
    } catch (e) {
      fail('download', e);
    }
  }

  async function runCheck(manual: boolean) {
    if (state.phase === 'disabled') return;
    // Something is already downloaded or being applied: nothing to check.
    if (state.phase === 'ready' || state.phase === 'installing' || state.phase === 'downloading') return;
    if (!manual && state.lastCheckedAt !== null && now() - state.lastCheckedAt < policy.minCheckIntervalMs) return;
    set({ phase: 'checking', message: null });
    let result: CheckResult;
    try {
      result = await adapter.check();
    } catch (e) {
      set({ lastCheckedAt: now() });
      fail('check', e);
      return;
    }
    set({ lastCheckedAt: now() });
    if (result.kind === 'none') { set({ phase: 'upToDate', update: null }); return; }
    if (result.kind === 'unconfigured') {
      log('updates not configured in this build', { reason: result.reason });
      set({ phase: 'disabled', update: null, message: result.reason });
      return;
    }
    if (result.kind === 'incompatible') {
      // Native changes need a new build: an OTA update for another runtime is never applied.
      log('update rejected: incompatible with this build', { reason: result.reason });
      set({ phase: 'upToDate', update: null });
      return;
    }
    log('update available', { id: result.update.id, version: result.update.version });
    set({ phase: 'available', update: result.update, postponed: postponedIds.has(result.update.id) });
    if (policy.autoDownload) await runDownload();
  }

  return {
    getState: () => state,
    subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },

    start() {
      return exclusive(async () => {
        if (state.phase === 'disabled') { log('updates disabled', { reason: state.message }); return; }
        try {
          const raw = await deps.storage?.getItem(POSTPONED_KEY);
          const list: unknown = raw ? JSON.parse(raw) : [];
          if (Array.isArray(list)) postponedIds = new Set(list.filter((x): x is string => typeof x === 'string'));
        } catch { /* a corrupt record only means the prompt may show again */ }
        await runCheck(false);
      });
    },

    check(options) { return exclusive(() => runCheck(options?.manual === true)); },

    download() {
      return exclusive(async () => {
        if (state.phase === 'available' || ((state.phase === 'failed' || state.phase === 'offline') && state.update)) await runDownload();
      });
    },

    apply() {
      return exclusive(async () => {
        if (state.phase !== 'ready') return;
        set({ phase: 'installing', message: null });
        try {
          await adapter.apply();
          // On Android the app reloads and this line is never reached; elsewhere the app relaunches.
        } catch (e) {
          fail('apply', e);
          // The downloaded update is still there: stay ready so "restart" can be tried again.
          if (state.update) set({ phase: 'ready' });
        }
      });
    },

    async postpone() {
      const id = state.update?.id;
      if (!id) return;
      postponedIds.add(id);
      set({ postponed: true });
      await savePostponed();
    },

    shouldPrompt() {
      if (state.postponed) return false;
      return state.phase === 'ready' || (!policy.autoDownload && state.phase === 'available');
    },
  };
}
