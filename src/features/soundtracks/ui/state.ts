import { useEffect, useState } from 'react';

import { advance } from '../core/queue';
import type { Track } from '../core/types';
import { usePlayer, useQueue, useTrack } from '../player';

import { noticeFor, type Notice } from './words';

/** What the controls say, on the phone and on the desktop alike. */
export const wantsMusic = (s: { intent: string }) => s.intent === 'play';

/** Loading is only worth showing once it lasts: a flicker on every track is noise. */
export function useWaiting(): boolean {
  const waiting = usePlayer((s) => s.intent === 'play' && (s.status === 'loading' || s.status === 'buffering'));
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => setLate(true), 350);
    return () => { clearTimeout(t); setLate(false); };
  }, [waiting]);
  return waiting && late;
}
export function useNotice(): Notice | null {
  const status = usePlayer((s) => s.status), error = usePlayer((s) => s.error), skipped = usePlayer((s) => s.skipped);
  return noticeFor({ status, error, skipped, waiting: useWaiting() });
}

/** The track Next would bring. A shuffled collection starting over is not predicted. */
export function useNextUp(): Track | undefined {
  const q = useQueue();
  return useTrack(q.manual[0]?.trackId ?? q.order[q.index + 1] ?? (q.shuffle ? undefined : advance(q, 'skip', () => 0)?.current?.trackId));
}
export const useFavourite = (id: string | undefined) => usePlayer((s) => !!id && s.favourites.includes(id));
