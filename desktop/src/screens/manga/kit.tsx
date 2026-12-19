import { memo } from 'react';

import type { ArcView, ChapterSummary } from '@/database/manga/archive';
import { kanjiNumber } from '@/features/manga/browse';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';

/**
 * Manga Archive vocabulary for the desktop, as on mobile: washi paper for
 * chapter numerals and written breakdowns, the seal red only for bookmarks,
 * light blue for the reader's own trail.
 */

export const chapterRoute = (n: number, moment?: string): Route => ({ name: 'manga-chapter', n, ...(moment ? { moment } : {}) });
export const arcRoute = (id: string): Route => ({ name: 'manga-arc', id });

export const DEPTH_COPY: Record<ChapterSummary['completeness'], string> = {
  breakdown: 'Written breakdown',
  'evidence-only': 'Linked records',
  'metadata-only': 'Title and arc',
};

export function depthLabel(s: ChapterSummary): string {
  if (s.completeness !== 'breakdown') return DEPTH_COPY[s.completeness];
  return s.contentStatus === 'published' ? 'Checked by an editor' : 'Written breakdown · awaiting editor check';
}

export function Numeral({ n, size = 'row' }: { n: number; size?: 'row' | 'hero' | 'mini' }) {
  return <span className="numeral" data-size={size} aria-hidden="true">{n}</span>;
}

/** 第四百三十七話 — the counter as on a Japanese contents page. */
export function Counter({ n }: { n: number }) {
  return <span className="jp-small muted" aria-hidden="true">{`第${kanjiNumber(n)}話`}</span>;
}

export function SealMark({ label = 'Bookmarked' }: { label?: string }) {
  return <span className="seal-mark" role="img" aria-label={label} />;
}

export function ExploredMark() {
  return <span className="explored-mark" role="img" aria-label="Explored" />;
}

export function DepthTag({ s }: { s: ChapterSummary }) {
  return <span className="depth-tag" data-depth={s.completeness} data-published={s.contentStatus === 'published' || undefined}>{depthLabel(s)}</span>;
}

export const ChapterRow = memo(function ChapterRow({ s, explored, bookmarked, showArc = true, current }: {
  s: ChapterSummary; explored: boolean; bookmarked: boolean; showArc?: boolean; current?: boolean;
}) {
  const title = s.title ?? 'Title not yet confirmed';
  return (
    <Link to={chapterRoute(s.number)} className="chapter-row" aria-current={current ? 'page' : undefined}
      aria-label={`Chapter ${s.number}, ${title}${explored ? ', explored' : ''}${bookmarked ? ', bookmarked' : ''}`}>
      <Numeral n={s.number} />
      <span className="chapter-row__body">
        <span className="chapter-row__title">{title}</span>
        {s.teaser ? <span className="chapter-row__teaser">{s.teaser}</span> : <span className="chapter-row__teaser muted">{showArc ? s.arcTitle : DEPTH_COPY[s.completeness]}</span>}
        {s.teaser && showArc ? <span className="caption muted">{s.arcTitle}</span> : null}
      </span>
      <span className="chapter-row__marks">
        {bookmarked ? <SealMark /> : null}
        {explored ? <ExploredMark /> : null}
      </span>
    </Link>
  );
});

export interface ShelfCell { n: number; depth: ChapterSummary['completeness']; explored: boolean; bookmarked: boolean; title: string | null }

/**
 * The whole manga, one band per arc and one cell per chapter. On the desktop
 * each cell is its own target (hover names the chapter, click opens it) and
 * the band's label opens the arc, as the band does on mobile.
 */
export function Shelf({ arcs, cells, lockedCount }: { arcs: ArcView[]; cells: Map<number, ShelfCell>; lockedCount: number }) {
  return (
    <div className="shelf" role="list" aria-label="The whole manga by arc">
      {arcs.map((a) => {
        const nums: number[] = [];
        for (let n = a.range[0]; n <= a.range[1]; n++) if (cells.has(n)) nums.push(n);
        return (
          <div key={a.id} className="shelf__band" role="listitem">
            <Link to={arcRoute(a.id)} className="shelf__label" aria-label={`${a.title}, chapters ${a.range[0]} to ${a.range[1]}. Open the arc`}>
              <span className="jp-small shelf__kanji">{a.kanji}</span>
              <span className="shelf__title">{a.title}</span>
              <span className="caption muted">{a.range[0] === a.range[1] ? a.range[0] : `${a.range[0]}–${a.range[1]}`}</span>
            </Link>
            <div className="shelf__cells">
              {nums.map((n) => {
                const c = cells.get(n)!;
                return (
                  <Link key={n} to={chapterRoute(n)} className="shelf__cell" data-depth={c.depth} data-explored={c.explored || undefined} data-bookmarked={c.bookmarked || undefined}
                    title={`${n} · ${c.title ?? 'Untitled'}`} aria-label={`Chapter ${n}, ${c.title ?? 'untitled'}`} tabIndex={-1} />
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="shelf__legend caption muted" aria-hidden="true">
        <span><i data-k="breakdown" />Written breakdown</span>
        <span><i data-k="evidence" />Linked records</span>
        <span><i data-k="meta" />Title and arc</span>
        <span><i data-k="explored" />Explored</span>
        <span><i data-k="bookmark" />Bookmarked</span>
        {lockedCount > 0 ? <span>{`${lockedCount} chapters beyond your spoiler setting are not drawn`}</span> : null}
      </div>
    </div>
  );
}

/** Small toggle chip used by filters (mobile `Choice`). */
export function Choice({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return <button type="button" className="choice" aria-pressed={on} onClick={onClick}>{label}</button>;
}
