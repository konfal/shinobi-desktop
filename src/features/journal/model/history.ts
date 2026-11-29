/**
 * Undo / redo for the editors. Snapshots are whole document states, which
 * is cheap because unchanged blocks and posts are shared between states.
 * Typing in the same block within a short window is coalesced into one
 * step, so undo goes back a phrase at a time rather than a letter.
 */

export interface UndoState<T> {
  past: T[];
  present: T;
  future: T[];
  /** Coalescing key of the last recorded change (e.g. the post being typed in). */
  lastKey: string | null;
  lastAt: number;
}

const LIMIT = 200;
const COALESCE_MS = 1200;

export const initUndo = <T>(present: T): UndoState<T> => ({ past: [], present, future: [], lastKey: null, lastAt: 0 });

/**
 * Records a new state. Pass a `key` for continuous edits (typing) so
 * consecutive edits with the same key inside the window merge; structural
 * edits (add, delete, move) pass no key and always create a step.
 */
export function record<T>(s: UndoState<T>, next: T, key: string | null = null, now = Date.now()): UndoState<T> {
  if (next === s.present) return s;
  const merge = key != null && key === s.lastKey && now - s.lastAt < COALESCE_MS && s.past.length > 0;
  const past = merge ? s.past : [...s.past, s.present].slice(-LIMIT);
  return { past, present: next, future: [], lastKey: key, lastAt: now };
}

export function undo<T>(s: UndoState<T>): UndoState<T> {
  if (!s.past.length) return s;
  const prev = s.past[s.past.length - 1];
  return { past: s.past.slice(0, -1), present: prev, future: [s.present, ...s.future], lastKey: null, lastAt: 0 };
}

export function redo<T>(s: UndoState<T>): UndoState<T> {
  if (!s.future.length) return s;
  const [next, ...rest] = s.future;
  return { past: [...s.past, s.present], present: next, future: rest, lastKey: null, lastAt: 0 };
}

export const canUndo = <T>(s: UndoState<T>) => s.past.length > 0;
export const canRedo = <T>(s: UndoState<T>) => s.future.length > 0;
