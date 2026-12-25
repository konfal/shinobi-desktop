/**
 * Quick bookmarks as a list the reader can work with. Bookmarks are only
 * pointers to records: nothing here reads or changes the Journal, whose
 * references, notes and collections live in their own store.
 */
import type { EntityRef } from '../../database/types.ts';
import { normalize } from '../search/search.ts';

export type SavedSort = 'recent' | 'name';
export interface SavedItem { ref: EntityRef; name: string; tagline: string }

export const savedKey = (r: EntityRef) => `${r.kind}:${r.id}`;

/** The saved records the reader may see, newest first, and whether protection keeps some back (never how many, or which). */
export function visibleSaved<E extends { name: string; tagline: string }>(saved: readonly EntityRef[], open: (r: EntityRef) => E | undefined): { items: (SavedItem & { entity: E })[]; someHidden: boolean } {
  const items: (SavedItem & { entity: E })[] = [];
  let someHidden = false;
  for (const ref of saved) {
    const entity = open(ref);
    if (entity) items.push({ ref, name: entity.name, tagline: entity.tagline, entity });
    else someHidden = true;
  }
  return { items, someHidden };
}

export function arrange<T extends SavedItem>(items: readonly T[], opts: { query?: string; kind?: EntityRef['kind'] | 'all'; sort?: SavedSort }): T[] {
  const words = normalize(opts.query ?? '').split(' ').filter(Boolean);
  const out = items.filter((x) => (!opts.kind || opts.kind === 'all' || x.ref.kind === opts.kind)
    && (!words.length || words.every((w) => normalize(`${x.name} ${x.tagline}`).includes(w))));
  return opts.sort === 'name' ? out.sort((a, b) => a.name.localeCompare(b.name)) : out;
}

export function without(saved: readonly EntityRef[], refs: readonly EntityRef[]): EntityRef[] {
  const gone = new Set(refs.map(savedKey));
  return saved.filter((r) => !gone.has(savedKey(r)));
}

/** Undo: what was removed goes back where it was; anything saved or removed since stays as it is now. */
export function putBack(now: readonly EntityRef[], before: readonly EntityRef[], removed: readonly EntityRef[]): EntityRef[] {
  const have = new Set(now.map(savedKey));
  const missing = new Set(removed.map(savedKey).filter((k) => !have.has(k)));
  if (!missing.size) return now as EntityRef[];
  const out = [...now];
  before.forEach((r, i) => {
    if (!missing.has(savedKey(r))) return;
    const after = before.slice(0, i).reverse().map(savedKey).find((k) => out.some((o) => savedKey(o) === k));
    out.splice(after ? out.findIndex((o) => savedKey(o) === after) + 1 : 0, 0, r);
  });
  return out;
}
