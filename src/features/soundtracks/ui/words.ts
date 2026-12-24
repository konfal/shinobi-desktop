import type { Failure, Status } from '../core/types.ts';

import { NATIVE_STEP, nativeTitleSize } from './geometry.ts';

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
export const spoken = (s: number) => {
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  return [m ? count(m, 'minute') : '', r || !m ? count(r, 'second') : ''].filter(Boolean).join(' ');
};

export const tracksCount = (n: number) => count(n, 'track');
/** The length of a collection: nobody plans by the second. */
export const length = (s: number) => {
  const all = Math.max(1, Math.round(s / 60)), h = Math.floor(all / 60), m = all % 60;
  return [h ? `${h} hr` : '', m || !h ? `${m} min` : ''].filter(Boolean).join(' ');
};
/** What happens when nothing more is listed. */
export const endNote = (q: { repeat: 'off' | 'all' | 'one'; autoNext: boolean }) =>
  (!q.autoNext ? 'Automatic next track is off, so music stops when this one ends.'
    : q.repeat === 'off' ? 'Music stops after this. Turn on repeat, or add something from the library.'
      : q.repeat === 'one' ? 'This track repeats until you press Next.' : 'The collection starts again after this.');

/** Whether Next has somewhere to go. */
export const somethingFollows = (q: { manual: readonly unknown[]; order: readonly unknown[]; index: number; repeat: string }) => q.manual.length > 0 || q.index + 1 < q.order.length || q.repeat === 'all';

/** What a list says beside a track: sound now, sound on its way, or neither. */
export type Mark = 'playing' | 'waiting' | 'paused' | 'ended' | 'failed';
export const MARKS: Record<Mark, string> = { playing: 'Playing', waiting: 'Loading', paused: 'Paused', ended: 'Finished', failed: 'Unavailable' };
export function markOf(s: { track: { id: string } | null; status: Status; intent: 'play' | 'pause' }, id: string): Mark | null {
  if (s.track?.id !== id || s.status === 'idle') return null;
  if (s.status === 'error') return 'failed';
  if (s.status === 'ended') return 'ended';
  if (s.intent === 'pause' || s.status === 'interrupted') return 'paused';
  return s.status === 'playing' ? 'playing' : 'waiting';
}

export interface Notice { text: string; retry?: boolean }
/** Plain words for the state, or nothing when there is nothing to say. */
export function noticeFor(s: { status: Status; error: Failure | null; skipped: string | null; waiting: boolean }): Notice | null {
  if (s.status === 'error') return { text: s.error === 'network' ? 'No connection. Your place is kept.' : 'This track isn’t available right now.', retry: true };
  if (s.status === 'interrupted') return { text: 'Paused by another app' };
  if (s.waiting && s.status === 'buffering') return { text: 'Waiting for the connection…' };
  if (s.skipped) return { text: `Skipped “${s.skipped}”: not available` };
  return null;
}

/** Marks that turn when Japanese is written downwards. React Native has no vertical writing. */
const TURNED: Record<string, string> = { 'ー': '︱', '―': '︱', '—': '︱', '-': '︱', '～': '︴', '〜': '︴', '「': '﹁', '」': '﹂', '『': '﹃', '』': '﹄', '（': '︵', '）': '︶', '(': '︵', ')': '︶', '、': '︑', '。': '︒', '…': '︙' };

/** The track's Japanese name for the margin of the mounted scroll. `across`: one line, turned on its side. */
export function verticalTitle(title: string, height: number): { across: boolean; text: string; size: number } {
  if (/[A-Za-z]{2}/.test(title)) return { across: true, text: title, size: 16 };
  let marks = [...title];
  const size = nativeTitleSize(marks.length, height);
  const room = Math.max(1, Math.floor(height / (size * NATIVE_STEP)));
  if (marks.length > room) marks = [...marks.slice(0, room - 1), '…'];
  return { across: false, text: marks.map((c) => TURNED[c] ?? c).join('\n'), size };
}

const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;
type Named = { title: string; altTitles?: readonly string[]; nativeTitle?: string; series: string };
/** What a Japanese title means, for a reader who cannot read it. */
export const aliasOf = (t: Pick<Named, 'title' | 'altTitles'>) => (JAPANESE.test(t.title) ? t.altTitles?.find((x) => !JAPANESE.test(x)) : undefined);
/** The track's name in Japanese, wherever it is kept; its series when it has none. */
export const nativeOf = (t: Named) => t.nativeTitle ?? (JAPANESE.test(t.title) ? t.title : t.series);

export function dropTarget(from: number, dy: number, row: number, length: number): number {
  'worklet';
  return Math.max(0, Math.min(length - 1, from + Math.round(dy / row)));
}
