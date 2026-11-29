import type { EntityRef } from '../../database/types.ts';

/**
 * One graph node per connected entity. A character may hold several bonds
 * with the same person (Sakura → Sasuke: teammate, later spouse; Naruto →
 * Jiraiya: mentor and godfather). Drawing each bond as its own node puts the
 * same entity on the ring twice and gives React duplicate keys.
 *
 * Input is ordered closest-bond-first; the first bond keeps its type (colour,
 * legend, placement) and the notes of the others are appended in order.
 * Only bonds the reader may already see should be passed in.
 */
export function mergeBonds<T extends { ref: EntityRef; note?: string }>(items: T[]): T[] {
  const byKey = new Map<string, T>();
  for (const it of items) {
    const key = `${it.ref.kind}:${it.ref.id}`;
    const prev = byKey.get(key);
    if (!prev) { byKey.set(key, { ...it }); continue; }
    if (it.note && it.note !== prev.note && !prev.note?.split(' · ').includes(it.note)) {
      prev.note = prev.note ? `${prev.note} · ${it.note}` : it.note;
    }
  }
  return [...byKey.values()];
}
