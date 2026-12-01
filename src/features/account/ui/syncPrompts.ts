/**
 * The questions sync asks the user, decided in one pure module so the phone
 * (Alert.alert) and the desktop (dialogs) ask exactly the same thing with the
 * same choices, and the wording is tested without a device.
 *
 * - Turning sync on for the first time with data on the device: bring it in
 *   or keep it apart (SyncCoordinator → enable).
 * - Turning sync off.
 * - Signing out: what happens to the account's data on this device
 *   (SyncCoordinator → signOutPlan / prepareSignOut).
 */
import type { LeaveChoice } from '../coordinator.ts';

export interface PromptAction<C> {
  label: string;
  /** What choosing it means; `null` for "go ahead, nothing to choose". */
  choice: C;
  destructive?: boolean;
}

export interface Prompt<C> {
  title: string;
  body: string;
  /** In display order, Cancel excluded (every prompt can be cancelled). */
  actions: PromptAction<C>[];
}

/* ------------------------------------------------------------------ */
/* Turning sync on                                                      */
/* ------------------------------------------------------------------ */

/**
 * Whether turning sync on has to ask first. A device with nothing on it has
 * nothing to choose about, and a private copy of this account always comes
 * back as it was (the choice was made when it was kept).
 */
export function firstSyncNeedsChoice(input: { hasPrivateCopy: boolean; guestHasData: boolean }): boolean {
  return !input.hasPrivateCopy && input.guestHasData;
}

export const FIRST_SYNC_PROMPT: Prompt<'merge' | 'separate'> = {
  title: 'What about the data on this device?',
  body: 'You have progress, bookmarks or Journal entries on this device. You can bring them into your account, where they are merged with anything already there — nothing is overwritten. Or keep them apart: they stay on this device for when you are signed out, and your account starts from what it already has.',
  actions: [
    { label: 'Keep them apart', choice: 'separate' },
    { label: 'Bring them in', choice: 'merge' },
  ],
};

/* ------------------------------------------------------------------ */
/* Turning sync off                                                     */
/* ------------------------------------------------------------------ */

export const TURN_OFF_PROMPT: Prompt<null> = {
  title: 'Turn off sync?',
  body: 'Everything stays on this device and keeps working. Changes from now on are not sent to your account, and changes made on your other devices do not arrive here, until you turn sync back on.',
  actions: [{ label: 'Turn off', choice: null, destructive: true }],
};

/* ------------------------------------------------------------------ */
/* Signing out                                                          */
/* ------------------------------------------------------------------ */

export interface SignOutPlan { owner: string | null; enabled: boolean; unsynced: number; failed: number }

/**
 * What signing out asks. The choice is `null` when there is nothing of the
 * account's on the device to put away (sync was never on here).
 */
export function signOutPrompt(plan: SignOutPlan): Prompt<LeaveChoice | null> {
  if (!plan.owner) {
    return {
      title: 'Sign out?',
      body: 'You can sign back in at any time. Sync is not on for this account, so your reading progress, bookmarks and Journal belong to this device and stay here after you sign out.',
      actions: [{ label: 'Sign out', choice: null, destructive: true }],
    };
  }
  if (plan.enabled && plan.unsynced === 0) {
    return {
      title: 'Sign out?',
      body: 'Everything is saved in your account. Your account’s progress, bookmarks and Journal are removed from this device and come back when you sign in again. What was on this device before you turned on sync is restored.',
      actions: [{ label: 'Sign out', choice: 'remove', destructive: true }],
    };
  }
  const why = plan.enabled
    ? 'Some changes on this device have not reached your account yet (you may be offline). Sync now first from the Account screen, or choose what happens to them.'
    : 'Sync is paused, so changes made since then are only on this device.';
  return {
    title: 'Changes not in your account',
    body: `${why}\n\nKeep a private copy: hidden from anyone else using this device, and brought back when you sign in again.\nRemove: the changes not in your account are lost.`,
    actions: [
      { label: 'Keep a private copy', choice: 'keep' },
      { label: 'Remove', choice: 'remove', destructive: true },
    ],
  };
}

/** Said when the account's data could not be put away, so the session is kept. */
export const SIGN_OUT_FAILED = {
  title: 'Could not sign out',
  body: 'Your data on this device could not be put away safely, so you are still signed in. Please try again.',
};
