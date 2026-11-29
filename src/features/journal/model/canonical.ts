/**
 * Resolving Journal pointers against canonical SHINOBI content.
 *
 * A pointer is resolved every time it is shown, so a reference always
 * reflects the current archive: if a record is renamed the new name shows,
 * if it is beyond the reader's spoiler setting it is hidden (not deleted),
 * and if it has gone it is shown as unavailable with the saved label — the
 * user's annotation is never lost.
 */
import { content } from '../../../database/contentStore.ts';
import { chapterSummary, TOTAL_CHAPTERS } from '../../../database/manga/archive.ts';
import { isChapterRevealed } from '../../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../../database/types.ts';
import { normalize } from '../../search/search.ts';
import { isFactRevealed } from '../../spoilers/spoilers.ts';

import type { EntityKey, JournalEntityKind } from './types.ts';

export const KIND_LABEL: Record<JournalEntityKind, string> = {
  character: 'Character', jutsu: 'Jutsu', clan: 'Clan', village: 'Village', organization: 'Organization',
  location: 'Location', event: 'Event', era: 'Era', chapter: 'Manga chapter',
};
export const KIND_PLURAL: Record<JournalEntityKind, string> = {
  character: 'Characters', jutsu: 'Jutsu', clan: 'Clans', village: 'Villages', organization: 'Organizations',
  location: 'Locations', event: 'Events', era: 'Eras', chapter: 'Chapters',
};

export type Resolved =
  | { status: 'ok'; title: string; subtitle: string; element: string; nameJp?: string }
  | { status: 'hidden' }
  | { status: 'missing' };

export function resolveKey(key: EntityKey, progress: ReaderProgress): Resolved {
  if (key.kind === 'chapter') {
    const n = Number(key.id);
    const s = Number.isInteger(n) && n >= 1 && n <= TOTAL_CHAPTERS ? chapterSummary(n) : undefined;
    if (!s) return { status: 'missing' };
    if (!isChapterRevealed(n, progress)) return { status: 'hidden' };
    return { status: 'ok', title: `Chapter ${n}${s.title ? ` · ${s.title}` : ''}`, subtitle: s.arcTitle || 'Naruto manga', element: 'neutral' };
  }
  const idx = content();
  const e = key.kind === 'character' ? idx.characters.get(key.id)
    : key.kind === 'jutsu' ? idx.jutsu.get(key.id)
      : (() => { const a = idx.archive.get(key.id); return a && a.kind === key.kind ? a : undefined; })();
  if (!e) return { status: 'missing' };
  if (!isFactRevealed(e, progress)) return { status: 'hidden' };
  return { status: 'ok', title: e.name, subtitle: e.tagline, element: e.element, nameJp: e.nameJp };
}

/** Plain label for exports: the live name when visible, otherwise null. */
export function liveLabel(key: EntityKey, progress: ReaderProgress): string | null {
  const r = resolveKey(key, progress);
  return r.status === 'ok' ? r.title : null;
}

/**
 * Chapter lookup for the reference picker: "ch 330", "330", or words from
 * a chapter title. Spoiler-filtered.
 */
export function matchChapters(query: string, progress: ReaderProgress, limit = 8): { key: EntityKey; title: string; subtitle: string }[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const num = q.match(/^(?:ch(?:apter)?\.?\s*)?(\d{1,3})$/);
  const out: { key: EntityKey; title: string; subtitle: string }[] = [];
  const push = (n: number) => {
    const s = chapterSummary(n);
    if (!s || !isChapterRevealed(n, progress)) return;
    out.push({ key: { kind: 'chapter', id: String(n) }, title: `Chapter ${n}${s.title ? ` · ${s.title}` : ''}`, subtitle: s.arcTitle || 'Naruto manga' });
  };
  if (num) {
    push(Number(num[1]));
    return out;
  }
  const nq = normalize(q.replace(/^(?:ch(?:apter)?\.?\s*)/, ''));
  if (nq.length < 3) return out;
  for (let n = 1; n <= TOTAL_CHAPTERS && out.length < limit; n++) {
    const s = chapterSummary(n);
    if (s?.title && normalize(s.title).includes(nq)) push(n);
  }
  return out;
}
