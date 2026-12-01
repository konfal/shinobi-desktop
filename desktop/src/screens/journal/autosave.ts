import { useCallback, useEffect, useRef, useState } from 'react';

import { onBeforeJournalSwitch } from '@/features/journal/state/beforeSwitch';

export type SaveState = 'saved' | 'unsaved' | 'error';

/**
 * Debounced autosave for an editor (mobile features/journal/state/autosave).
 * `schedule()` after each change saves after `delay` ms of quiet; `flush()`
 * saves now (leaving the screen, opening a linked record, the window hiding).
 * A failing save keeps the text on screen and retries on the next change.
 * Before the Journal switches to another identity's file (sign-in with sync,
 * sign-out, account deletion), pending text is saved into the file it was
 * written in — never into the next person's, never lost (beforeSwitch.ts).
 */
export function useAutosave(save: () => void, delay = 600) {
  const [state, setState] = useState<SaveState>('saved');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef(false);
  const saveRef = useRef(save);
  useEffect(() => { saveRef.current = save; });

  const flush = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (!dirty.current) return true;
    try {
      saveRef.current();
      dirty.current = false;
      setState('saved');
      setError(null);
      setLastSavedAt(Date.now());
      return true;
    } catch (e) {
      setState('error');
      setError(e instanceof Error ? e.message : String(e));
      return false;
    }
  }, []);

  const schedule = useCallback(() => {
    dirty.current = true;
    setState('unsaved');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, delay);
  }, [delay, flush]);

  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flush);
    const offSwitch = onBeforeJournalSwitch(() => { flush(); });
    return () => { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', flush); offSwitch(); flush(); };
  }, [flush]);

  return { state, lastSavedAt, error, schedule, flush };
}

export const tagsFrom = (s: string) => s.split(/[,\s]+/).map((t) => t.replace(/^#/, '').trim()).filter(Boolean);
