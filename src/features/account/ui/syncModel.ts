/**
 * What the account screens say about sync, decided in one pure function so
 * every state has exactly one sentence and the sentences are tested.
 *
 * Kept deliberately quiet: no pop-ups for routine syncing, no counts unless
 * something is waiting, and every problem says what happens next.
 */
import type { SyncOverview } from '../coordinator.ts';

export type SyncTone = 'neutral' | 'good' | 'busy' | 'warning';

export interface SyncDescription {
  /** One short line: the state. */
  title: string;
  /** What it means for the user's data, and what happens next. */
  detail: string;
  tone: SyncTone;
  /** "Sync now" makes sense in this state. */
  canSyncNow: boolean;
}

/** "just now", "5 minutes ago", "3 hours ago", "on 2 Dec". */
export function ago(iso: string | null, now: number): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  return `on ${new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;
}

const changes = (n: number) => `${n} change${n === 1 ? '' : 's'}`;

export function describeSync(o: SyncOverview, now: number = Date.now()): SyncDescription {
  const last = ago(o.lastSyncAt, now);
  const lastLine = last ? `Last synced ${last}.` : '';
  const waiting = o.pending > 0 ? ` ${changes(o.pending)} waiting to upload.` : '';
  const conflicts = o.conflicts > 0
    ? ` ${o.conflicts} Journal document${o.conflicts === 1 ? ' was' : 's were'} edited on two devices: open ${o.conflicts === 1 ? 'it' : 'them'} to choose which text to keep.`
    : '';

  if (!o.enabled) {
    if (o.owner && o.owner === o.userId) {
      return {
        title: 'Sync is paused',
        detail: 'Your account’s progress, bookmarks and Journal stay on this device and keep working. Nothing is sent or fetched until you turn sync back on.',
        tone: 'neutral',
        canSyncNow: false,
      };
    }
    return {
      title: 'Sync is off',
      detail: o.hasPrivateCopy
        ? 'A private copy of this account’s data from an earlier session is kept on this device. Turn sync on to bring it back and finish uploading it.'
        : 'Your progress, bookmarks and Journal are saved on this device only. Turn sync on to keep them in your account and on every device you sign in on.',
      tone: 'neutral',
      canSyncNow: false,
    };
  }

  switch (o.phase) {
    case 'starting':
      return { title: 'Setting up sync…', detail: 'Preparing this device’s data. You can keep using SHINOBI.', tone: 'busy', canSyncNow: false };
    case 'syncing':
      return { title: 'Syncing…', detail: `${lastLine}${waiting}`.trim() || 'Bringing this device and your account up to date.', tone: 'busy', canSyncNow: false };
    case 'offline':
      return {
        title: 'Offline',
        detail: `Everything keeps working on this device.${o.pending ? ` ${changes(o.pending)} will upload when you are back online.` : ''} ${lastLine}`.trim(),
        tone: 'warning',
        canSyncNow: true,
      };
    case 'auth':
      return {
        title: 'Sign in again to keep syncing',
        detail: 'Your session has ended. Nothing on this device is lost; sign out and back in to resume.',
        tone: 'warning',
        canSyncNow: false,
      };
    case 'error':
      return {
        title: 'Sync did not finish',
        detail: `Your data is safe on this device and SHINOBI will try again shortly.${waiting} ${lastLine}`.replace(/\s+/g, ' ').trim(),
        tone: 'warning',
        canSyncNow: true,
      };
    default: {
      const failed = o.failed > 0 ? ` ${o.failed} item${o.failed === 1 ? '' : 's'} could not be saved to your account and will retry after the next change.` : '';
      const upToDate = o.pending === 0 && o.failed === 0;
      return {
        title: upToDate ? 'Up to date' : 'Synced, with changes waiting',
        detail: `${lastLine}${waiting}${failed}${conflicts}`.trim() || 'Your progress, bookmarks and Journal are in your account.',
        tone: upToDate && !o.conflicts ? 'good' : 'warning',
        canSyncNow: true,
      };
    }
  }
}

/** A few words for a row caption (Profile tab). */
export function syncCaption(o: SyncOverview, now: number = Date.now()): string {
  if (!o.enabled) return o.owner && o.owner === o.userId ? 'Sync paused · data kept on this device' : 'Sync off · data on this device only';
  const d = describeSync(o, now);
  if (o.phase === 'idle' && o.pending === 0) return `Synced${o.lastSyncAt ? ` ${ago(o.lastSyncAt, now)}` : ''}`;
  return d.title.replace(/…$/, '…');
}
