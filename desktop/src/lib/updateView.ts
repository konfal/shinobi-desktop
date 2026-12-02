/**
 * What the desktop update notice and the Settings card show for a given
 * update state. Pure, so every state is covered by updateView.test.ts.
 */
import type { UpdateState } from '@/features/updates/updateController';

export type NoticeAction = 'install' | 'retry' | 'restart' | 'later' | 'dismiss';

export interface NoticeView {
  title: string;
  body: string | null;
  /** 0–1 for a determinate bar, null for an indeterminate one, undefined for none. */
  progress?: number | null;
  actions: NoticeAction[];
  tone: 'info' | 'warn';
}

const versionLabel = (s: UpdateState) => (s.update?.version ? `SHINOBI ${s.update.version}` : 'A new version of SHINOBI');

/** The floating notice, or null when nothing should float over the app. */
export function noticeView(s: UpdateState): NoticeView | null {
  if (s.postponed && s.phase !== 'downloading' && s.phase !== 'installing') return null;
  switch (s.phase) {
    case 'available':
      return { title: `${versionLabel(s)} is available`, body: s.update?.notes ?? null, actions: ['install', 'later'], tone: 'info' };
    case 'downloading':
      return { title: `Downloading ${s.update?.version ?? 'the update'}`, body: 'You can keep using SHINOBI while it downloads.', progress: s.progress, actions: [], tone: 'info' };
    case 'ready':
      return { title: `${versionLabel(s)} is ready`, body: s.message ?? 'Restart SHINOBI to finish installing. Your saved data stays as it is.', actions: ['restart', 'later'], tone: s.message ? 'warn' : 'info' };
    case 'installing':
      return { title: 'Installing the update', body: 'SHINOBI will close and reopen in a moment.', progress: null, actions: [], tone: 'info' };
    case 'failed':
    case 'offline':
      // Only a failed download is worth interrupting for: a failed check stays in Settings.
      if (!s.update) return null;
      return { title: 'The update did not finish', body: s.message, actions: ['retry', 'dismiss'], tone: 'warn' };
    default:
      return null;
  }
}

/** One line for the Settings card. */
export function statusLine(s: UpdateState, now: number = Date.now()): string {
  switch (s.phase) {
    case 'disabled': return s.message ?? 'Automatic updates are off in this build.';
    case 'idle': return 'Updates are checked automatically.';
    case 'checking': return 'Checking for updates…';
    case 'upToDate': return `You have the latest version.${s.lastCheckedAt !== null ? ` Checked ${ago(now - s.lastCheckedAt)}.` : ''}`;
    case 'available': return `${versionLabel(s)} is available.`;
    case 'downloading': return s.progress == null ? 'Downloading the update…' : `Downloading the update… ${Math.round(s.progress * 100)}%`;
    case 'ready': return `${versionLabel(s)} is downloaded. Restart to install it.`;
    case 'installing': return 'Installing…';
    case 'failed':
    case 'offline': return s.message ?? 'The last update check did not finish.';
  }
}

function ago(ms: number): string {
  const min = Math.round(ms / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
}

/** The second line of the sidebar's Settings entry: an update that needs the person is named; otherwise what Settings holds. */
export function settingsCaption(s: UpdateState): { text: string; attention: boolean } {
  if (s.phase === 'available') return { text: s.update?.version ? `Update available: ${s.update.version}` : 'Update available', attention: true };
  if (s.phase === 'ready' || s.phase === 'installing') return { text: 'Restart to update', attention: true };
  if (s.phase === 'downloading') return { text: 'Downloading update…', attention: false };
  return { text: 'Updates, this computer', attention: false };
}
