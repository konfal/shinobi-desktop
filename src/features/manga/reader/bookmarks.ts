import { getChapter } from '../../../database/manga/archive.ts';
import { isChapterRevealed } from '../../../database/manga/visibility.ts';
import type { ReaderProgress } from '../../../database/types.ts';
import type { Bookmark } from '../progress.ts';

/** Old titles and searches are reader history, not trusted visible chapter text. */
export function visibleBookmarks(saved: Bookmark[], progress: ReaderProgress) {
  return saved.flatMap<Bookmark>((b) => {
    if (!isChapterRevealed(b.chapter, progress)) return [];
    if (b.kind === 'result') return [progress.mode === 'full' ? b : { ...b, query: '' }];
    if (b.kind !== 'event') return [b];
    const access = getChapter(b.chapter, progress);
    const e = access.status === 'ok' && access.chapter.content?.events.find((m) => m.id === b.eventId);
    return e ? [{ ...b, title: e.title }] : [];
  });
}
