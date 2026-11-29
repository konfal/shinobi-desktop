/**
 * When to keep a version. Useful history without a snapshot per keystroke:
 *
 * - The first save of a document always gets a version.
 * - Autosave checkpoints at most every 10 minutes of editing, or sooner
 *   after a large change (150+ words added or removed).
 * - Identical content is never stored twice in a row.
 * - Manual save points, "before restore", "before conversion" and
 *   other-device versions are always kept; only automatic checkpoints are
 *   pruned, oldest first, beyond 40 per document.
 */
export const AUTO_INTERVAL_MS = 10 * 60 * 1000;
export const LARGE_CHANGE_WORDS = 150;
export const MAX_AUTO_VERSIONS = 40;

export interface LastVersion { createdAt: string; hash: string; wordCount: number; reason: string }

export function shouldCheckpoint(
  reason: 'auto' | 'manual' | 'before-restore' | 'conflict-remote' | 'conversion',
  last: LastVersion | undefined,
  next: { hash: string; wordCount: number },
  now: string,
): boolean {
  if (last && last.hash === next.hash) return false;
  if (reason !== 'auto') return true;
  if (!last) return true;
  if (Math.abs(next.wordCount - last.wordCount) >= LARGE_CHANGE_WORDS) return true;
  return Date.parse(now) - Date.parse(last.createdAt) >= AUTO_INTERVAL_MS;
}
