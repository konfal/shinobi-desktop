/**
 * What the account-deletion screen says. Pure, so the wording for each
 * situation is tested without a device.
 */
import type { DeletionStep } from '../deleteAccount.ts';

/** The step being worked on, as a short sentence for the busy state. */
export function deletionStepLabel(step: DeletionStep | null): string | null {
  switch (step) {
    case 'verify': return 'Checking your password…';
    case 'files': return 'Removing your picture and Journal images…';
    case 'account': return 'Deleting your account…';
    case 'device': return 'Removing your account’s data from this device…';
    default: return null;
  }
}

/**
 * What happens to the data on this device. `owner` is the account whose data
 * the stores hold (null when sync was never turned on here); `hasPrivateCopy`
 * is a copy kept at an earlier sign-out.
 */
export function deletionDeviceSentence(input: { userId: string | null; owner: string | null; hasPrivateCopy: boolean }): string {
  const syncedHere = !!input.userId && input.owner === input.userId;
  if (syncedHere) {
    return 'On this device, your account’s progress, bookmarks and Journal are removed, and what was here before you turned on sync comes back.';
  }
  if (input.hasPrivateCopy) {
    return 'The private copy this device kept for your account is removed. The progress, bookmarks and Journal you see now belong to this device and stay.';
  }
  return 'Sync is not on for this account on this device, so the progress, bookmarks and Journal you see here belong to the device and stay after deletion.';
}

export const DELETION_SERVER_SENTENCE =
  'Your profile, username and picture, and everything synced to your account — reading progress, bookmarks, learning and investigation progress, and your Journal with its images — are permanently deleted from the server.';

export const DELETION_OTHER_DEVICES_SENTENCE =
  'Other devices signed in to this account can no longer sync with it. Anything they never synced stays only on them.';

/** The message after a successful deletion. */
export function deletionDoneMessage(deviceCleared: boolean): string {
  return deviceCleared
    ? 'Your account has been deleted.'
    : 'Your account has been deleted. Some of its data could not be removed from this device, but nobody can sign in to the account any more.';
}
