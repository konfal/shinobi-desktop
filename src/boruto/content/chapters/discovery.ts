import type { BorutoProgress } from '../spoilers.ts';
import { chapterById, isChapterReached, searchChapters, titleFor, type BorutoChapter, type ChapterSeries } from './index.ts';

// Only a handful of direct lookups on Home. Never inspect a hidden chapter's art.
export function chapterSpotlight(progress: BorutoProgress, opened: readonly string[]) {
  const recent = opened.slice(0, 12).map(chapterById).find((ch): ch is BorutoChapter => !!ch && !!titleFor(ch, progress));
  const picks: BorutoChapter[] = [];
  for (const id of ['nng-2', 'nng-3', 'nng-4', 'nng-5', 'nng-1']) {
    const ch = chapterById(id);
    if (ch && isChapterReached(ch.series, ch.number, progress)) picks.push(ch);
  }
  return { recent, picks };
}

export const libraryQuery = (text: string) => /^(?:manga(?: chapters?)?|chapters?|chapter library)$/i.test(text.trim());

export function chapterMatches(q: string, progress: BorutoProgress, source?: ChapterSeries) {
  return searchChapters(q, progress, source ? Infinity : 6)
    .filter(h => !source || h.chapter.series === source).slice(0, 6);
}
