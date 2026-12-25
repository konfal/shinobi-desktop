/**
 * Cross-device sync in the running app: builds the coordinator from the real
 * stores, the Journal and Supabase, and gives the screens its state and
 * actions. Started by `startAccounts()` (runtime.ts) once the account system
 * is up; nothing here runs in a build without a Supabase project.
 *
 * Sync is opt-in (SyncCoordinator explains the model). What is synced:
 * - `shinobi-user`: reading progress, saved records, Academy, discoveries.
 * - `shinobi-manga`: Manga Archive trail, bookmarks, reading positions.
 * - `shinobi-history`, `shinobi-scenarios`, `shinobi-intel`: learning and
 *   investigation progress (domains/progress.ts).
 * - Soundtracks: favourites only.
 * - The Journal: every collection, reference, document, investigation,
 *   link and image, through its own engine (journal_rows / journal bucket).
 * Device-only by design (D13): recent lists, searches, scroll positions
 * outside the reader, diagnostics, display preferences.
 */
import { create } from 'zustand';

import { quizSessions } from '@/features/academy/quizSessionStoreApp';
import { useIntel } from '@/features/intel/store';
import { supabaseRemote } from '@/features/journal/data/remote.supabase';
import { journalFileExists, journalFiles } from '@/features/journal/media/syncFiles';
import {
  adoptJournal, deleteJournalFor, getJournal, getSyncEngine, journalHasContent, onJournalChange, setJournalRemote, switchJournal,
} from '@/features/journal/state/journal';
import { useMangaTrail } from '@/features/manga/store';
import { useScenarios } from '@/features/scenario/store';
import { runtime as soundtracks } from '@/features/soundtracks/player';
import { setReader } from '@/features/search/reader';
import { useHistory } from '@/features/timeline/store/history';
import { persistStorage } from '@/services/storage/persist';
import { getAccessToken, getSupabase } from '@/services/supabase/client';
import { useUser } from '@/store/user';
import { completeUser } from '@/store/userMigration';

import { useAccount } from './auth.ts';
import { accountConfig } from './config.ts';
import { AccountSyncController, deviceId, recordsLink } from './controller.ts';
import { SyncCoordinator, type FirstSyncChoice, type JournalLink, type LeaveChoice, type SyncOverview } from './coordinator.ts';
import { mangaDomain } from './domains/manga.ts';
import { historyDomain, intelDomain, scenarioDomain } from './domains/progress.ts';
import { soundtracksDomain } from './domains/soundtracks.ts';
import { userDomain } from './domains/user.ts';
import type { KeyValueStorage } from './sync/engine.ts';
import { supabaseRecordsRemote } from './sync/remote.ts';
import { zustandVault, type PersistedStoreLike, type VaultStore } from './vault.ts';

/* ------------------------------------------------------------------ */
/* What the screens read                                                */
/* ------------------------------------------------------------------ */

const OFF: SyncOverview = {
  userId: null, enabled: false, owner: null, phase: 'off', pending: 0, failed: 0, conflicts: 0,
  lastSyncAt: null, lastError: null, switching: false, hasPrivateCopy: false,
};

/** The sync state for the account screens. `available` is false in a build without accounts. */
export const useSync = create<SyncOverview & { available: boolean }>()(() => ({ ...OFF, available: false }));

let coordinator: SyncCoordinator | null = null;
let starting: Promise<void> | null = null;

/* ------------------------------------------------------------------ */
/* Wiring                                                               */
/* ------------------------------------------------------------------ */

/** Personal fields of each store: what a vault saves and restores (each store's own `partialize`). */
function vaults(): VaultStore[] {
  const asVault = <S,>(store: unknown) => store as PersistedStoreLike<S>;
  return [
    zustandVault('shinobi-user', asVault<ReturnType<typeof useUser.getState>>(useUser),
      ['progress', 'position', 'places', 'series', 'recent', 'saved', 'searchHistory', 'discovered', 'identity', 'mastered', 'missed', 'quizzes', 'regions'],
      completeUser),
    zustandVault('shinobi-manga', asVault<ReturnType<typeof useMangaTrail.getState>>(useMangaTrail),
      ['explored', 'lastChapter', 'recentChapters', 'recentArcs', 'recentSearches', 'bookmarks', 'positions']),
    zustandVault('shinobi-history', asVault<ReturnType<typeof useHistory.getState>>(useHistory), ['records']),
    zustandVault('shinobi-scenarios', asVault<ReturnType<typeof useScenarios.getState>>(useScenarios), ['plays', 'history']),
    zustandVault('shinobi-intel', asVault<ReturnType<typeof useIntel.getState>>(useIntel), ['cases', 'active', 'records']),
    // A quiz in progress belongs to whoever started it: it is put aside with the rest when the identity changes.
    zustandVault('shinobi-quiz', asVault<ReturnType<typeof quizSessions.getState>>(quizSessions), ['sessions']),
    zustandVault('shinobi-soundtracks', soundtracks.personal, ['favourites', 'history']),
  ];
}

function journalLink(): JournalLink {
  const url = accountConfig.url;
  const apiKey = accountConfig.publishableKey;
  return {
    switchTo: switchJournal,
    adopt: (from, to) => { adoptJournal(from, to); },
    remove: deleteJournalFor,
    hasContent: journalHasContent,
    connect(userId) {
      if (!userId) { setJournalRemote(null); return; }
      setJournalRemote(
        supabaseRemote({ url, apiKey, accessToken: getAccessToken, userId: () => useAccount.getState().session?.userId ?? null, files: journalFiles }),
        { fileExists: journalFileExists },
      );
    },
    async sync() {
      const engine = getSyncEngine();
      // A build without the Journal database has nothing to sync: not a failure.
      if (!engine) return { state: 'idle', pending: 0, conflicts: 0, lastError: null };
      const s = await engine.sync();
      return { state: s.state, pending: s.pending, conflicts: s.conflicts, lastError: s.lastError };
    },
    pending: () => getJournal()?.pendingCount() ?? 0,
    onChange: onJournalChange,
  };
}

/** The verified account on this device, or null (an unverified sign-up's data is not its own yet). */
const activeUser = () => {
  const a = useAccount.getState();
  return a.isActive() ? a.session!.userId : null;
};

/**
 * Starts sync for the running app. Safe to call more than once. Resolves when
 * the device's sync state is loaded and the current identity applied.
 */
export function startSync(): Promise<void> {
  starting ??= (async () => {
    if (!getSupabase()) return;
    // The app's key-value storage (SQLite on device), seen as the engines' interface.
    const storage: KeyValueStorage = {
      getItem: (key) => Promise.resolve(persistStorage.getItem(key)),
      setItem: (key, value) => persistStorage.setItem(key, value),
      removeItem: (key) => persistStorage.removeItem(key),
    };
    const id = await deviceId(storage);
    const controller = new AccountSyncController({
      deviceId: id,
      storage,
      domains: () => [
        userDomain(useUser),
        mangaDomain(useMangaTrail),
        historyDomain(useHistory),
        scenarioDomain(useScenarios),
        intelDomain(useIntel),
        soundtracksDomain(soundtracks.personal),
      ],
      remote: () => supabaseRecordsRemote({ url: accountConfig.url, apiKey: accountConfig.publishableKey, accessToken: getAccessToken }),
    });
    coordinator = new SyncCoordinator({ storage, stores: vaults(), journal: journalLink(), records: recordsLink(controller) });
    coordinator.onChange((o) => { setReader(o.owner); useSync.setState({ ...o, available: true }); });
    useSync.setState({ available: true });
    await coordinator.init();

    // Every change of the verified account — sign-in, verification finishing,
    // sign-out, a session ending on its own — goes through the coordinator.
    let last: string | null | undefined;
    const apply = () => {
      if (useAccount.getState().phase === 'loading') return;
      const next = activeUser();
      if (next === last) return;
      last = next;
      void coordinator!.setIdentity(next).catch((e) => console.error('[account-sync] could not apply the identity change', e));
    };
    useAccount.subscribe(apply);
    apply();
  })();
  return starting;
}

/* ------------------------------------------------------------------ */
/* Actions for the screens                                              */
/* ------------------------------------------------------------------ */

const need = () => {
  if (!coordinator) throw new Error('Sync is not available in this build');
  return coordinator;
};

/** Turns sync on for the signed-in account (the first time: bring this device's data, or keep it apart). */
export async function enableSync(choice: FirstSyncChoice): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await need().enable(choice);
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Sync could not be turned on.' };
  }
}

export async function disableSync(): Promise<void> {
  await coordinator?.disable();
}

/** "Sync now": one round of records and Journal. Never throws. */
export async function syncNow(): Promise<SyncOverview> {
  return coordinator ? coordinator.sync('manual') : useSync.getState();
}

/** Whether this device has guest data worth asking about before the first sync. */
export const guestHasData = () => coordinator?.guestHasData() ?? false;

/** What signing out would do to the data on this device. */
export const signOutPlan = () => coordinator?.signOutPlan() ?? { owner: null, enabled: false, unsynced: 0, failed: 0 };

/** Puts the account's local data away (kept privately or removed) before the session ends. */
export async function leaveDevice(choice: LeaveChoice): Promise<void> {
  await coordinator?.prepareSignOut(choice);
}

/** Removes everything this device holds for an account (after the account is deleted). */
export async function forgetAccountOnDevice(userId: string): Promise<void> {
  await coordinator?.forgetAccount(userId);
}

/** The app moved to the foreground or background. */
export function setSyncForeground(foreground: boolean): void {
  coordinator?.setForeground(foreground);
}

/**
 * The network came back (desktop: the window's `online` event). One round
 * straight away instead of waiting for the next retry; does nothing while
 * sync is off. Phones notice a returning connection through the retry backoff.
 */
export function syncOnReconnect(): void {
  if (coordinator && useSync.getState().enabled) void coordinator.sync('reconnect');
}
