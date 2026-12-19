import { useEffect, useMemo, useRef, useState } from 'react';
import { answer, prompts, type Prompt } from './questions';
import type { Reader } from './resolve';

/** The sheet can close while a question is pending. A chapter/gate change
 * unmounts the keyed reader, cancelling the work and discarding the answer. */
export function useGuide(reader: Reader, visible: boolean) {
  const [query, setQuery] = useState('');
  const [reply, setReply] = useState<Prompt>();
  const [busy, setBusy] = useState(false);
  const pending = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (pending.current != null) cancelAnimationFrame(pending.current);
    },
    [],
  );
  const suggestions = useMemo(() => (visible ? prompts(reader) : []), [visible, reader]);
  const ask = (q: string) => {
    const question = q.trim();
    if (!question) return;
    if (pending.current != null) cancelAnimationFrame(pending.current);
    setBusy(true);
    setQuery('');
    pending.current = requestAnimationFrame(() => {
      try {
        setReply(answer(reader, question, reader.progress));
      } catch {
        setReply({ question, passages: [], note: 'Unable to open the chapter records. Try asking again.' });
      } finally {
        setBusy(false);
        pending.current = undefined;
      }
    });
  };
  return { query, setQuery, suggestions, reply, busy, ask };
}
export type Guide = ReturnType<typeof useGuide>;
