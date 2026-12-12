/**
 * Reading history, as pure functions (tested in progressModel.test.ts).
 *
 * `read` is the furthest fraction of an entry's page the reader has actually
 * scrolled through (0–1), measured on the entry screen. Nothing is estimated:
 * a page opened and closed straight away stays near its first screen.
 */
export interface Visit { id: string; at: number; read: number }

export const HISTORY_LIMIT = 30;
/** Scrolled this far = the entry counts as completed. */
export const COMPLETE_AT = 0.92;

export function recordVisit(history: readonly Visit[], id: string, at: number): Visit[] {
  const prev = history.find((v) => v.id === id);
  return [{ id, at, read: prev?.read ?? 0 }, ...history.filter((v) => v.id !== id)].slice(0, HISTORY_LIMIT);
}

/** Raises the furthest point read; never lowers it. Returns the same array when nothing changes. */
export function recordReading(history: Visit[], id: string, fraction: number): { history: Visit[]; completed: boolean } {
  const f = Math.max(0, Math.min(1, fraction));
  const i = history.findIndex((v) => v.id === id);
  if (i < 0) return { history, completed: false };
  const v = history[i]!;
  // Ignore tiny moves: a store write per scroll frame is wasted work.
  if (f <= v.read + 0.04 && !(f >= COMPLETE_AT && v.read < COMPLETE_AT)) return { history, completed: v.read >= COMPLETE_AT };
  const next = [...history];
  next[i] = { ...v, read: Math.max(v.read, f) };
  return { history: next, completed: next[i]!.read >= COMPLETE_AT };
}
