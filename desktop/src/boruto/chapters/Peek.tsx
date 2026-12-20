import { ChapterThumbnail } from './Discovery';
import { createContext, memo, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import {
  arcLabel, arcOf, chapterId, chaptersIn, isChapterReached, isRange, KIND_LABEL, kindOf, refEnd, SERIES,
  type BorutoChapter, type ChapterSeries, type ReferenceKind, type RefLike,
} from '@/boruto/content/chapters';
import type { BorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { SidePanel } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';

/**
 * The one thing a chapter reference does, anywhere in the Boruto universe
 * (phone: chapters/ChapterPeek): a panel opens beside the page you are
 * reading and says which series, which chapter(s) and why SHINOBI cites
 * them, without leaving the page. Ranges list every chapter in the range.
 */
export interface PeekRequest { refs: readonly RefLike[]; from?: string; quote?: string }

export const chapterRoute = (id: string): Route => ({ name: 'boruto', page: { screen: 'chapter', id } });

const Ctx = createContext<(r: PeekRequest) => void>((r) => {
  const first = r.refs[0];
  if (first) navigate(chapterRoute(chapterId(first.series, first.from)));
});
export const useChapterPeek = () => useContext(Ctx);

export function ChapterPeekProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<PeekRequest | null>(null);
  const open = useCallback((r: PeekRequest) => setReq(r), []);
  return (
    <Ctx.Provider value={open}>
      {children}
      <PeekPanel req={req} onClose={() => setReq(null)} />
    </Ctx.Provider>
  );
}

function PeekPanel({ req, onClose }: { req: PeekRequest | null; onClose: () => void }) {
  const progress = useBoruto((s) => s.spoilers);
  const go = useCallback((id: string) => { onClose(); navigate(chapterRoute(id)); }, [onClose]);
  const blocks = useMemo(() => (req?.refs ?? []).map((r) => ({ ref: r, chapters: chaptersIn(r) })), [req]);
  const single = blocks.length === 1 && blocks[0]!.chapters.length === 1 ? blocks[0]!.chapters[0]! : undefined;
  const lead = req?.refs.length === 1 ? req.refs[0] : undefined;
  return (
    <SidePanel open={!!req} onClose={onClose} title={req?.from ? `Cited in ${req.from}` : 'Chapter reference'} width={460}>
      {req ? (
        <div className="b-peek" data-universe="boruto">
          {lead?.note ? (
            <div className="b-stack" style={{ gap: 6 }}>
              <p className="b-subheading">{lead.note}</p>
              <KindTag kind={kindOf(lead)} />
            </div>
          ) : req.quote ? <blockquote className="b-peek__quote b-small b-ice">{req.quote}</blockquote> : null}
          {blocks.map(({ ref, chapters }, i) => (
            <section key={i} className="b-stack" style={{ gap: 6 }} aria-label={`${SERIES[ref.series].short} ${isRange(ref) ? `chapters ${ref.from} to ${refEnd(ref)}` : `chapter ${ref.from}`}`}>
              <div className="b-grouphead">
                <SeriesBadge series={ref.series} size="md" />
                <span className="b-small" data-series={ref.series}>{SERIES[ref.series].short} · {isRange(ref) ? `chapters ${ref.from}–${refEnd(ref)}` : `chapter ${ref.from}`}</span>
              </div>
              {ref.precision === 'volume' ? <p className="b-small b-muted">Placed by volume: the development is somewhere in these chapters; the sources do not say which one.</p> : null}
              <ul className="b-chlines">{chapters.map((ch) => <li key={ch.id}><ChapterLine chapter={ch} progress={progress} onOpen={() => go(ch.id)} dense={!single} badge={false} /></li>)}</ul>
            </section>
          ))}
          {single ? (
            <button type="button" className="b-btn" data-variant="primary" onClick={() => go(single.id)}>Open chapter {single.number}<Icon name="arrow" size={16} /></button>
          ) : <p className="b-small b-faint" style={{ textAlign: 'center' }}>Choose a chapter to open it. Back returns you to this page.</p>}
        </div>
      ) : null}
    </SidePanel>
  );
}

/* Shared chapter pieces (phone: chapters/parts) */

export function SeriesBadge({ series, size = 'sm' }: { series: ChapterSeries; size?: 'sm' | 'md' }) {
  return <span className="b-series" data-series={series} data-size={size} aria-hidden="true">{SERIES[series].code}</span>;
}

export function KindTag({ kind }: { kind: ReferenceKind }) {
  if (kind === 'moment') return null;
  return <span className="b-kindtag">{KIND_LABEL[kind]}</span>;
}

/** One chapter as a row: badge, number, title (or a lock beyond progress), arc. */
export const ChapterLine = memo(function ChapterLine({ chapter, progress, onOpen, trailing, dense = false, badge = true }: {
  chapter: BorutoChapter; progress: BorutoProgress; onOpen?: () => void; trailing?: string; dense?: boolean; badge?: boolean;
}) {
  const reached = isChapterReached(chapter.series, chapter.number, progress);
  const arc = arcOf(chapter);
  const s = SERIES[chapter.series];
  const label = `${s.short}, chapter ${chapter.number}${reached ? `, ${chapter.title}` : ', beyond your progress'}`;
  const body = (
    <>
      {!dense && <ChapterThumbnail chapter={chapter} progress={progress} />}
      {badge ? <SeriesBadge series={chapter.series} /> : null}
      <span className="b-chline__num">{chapter.number}</span>
      <span className="b-chline__text">
        {reached ? <span className="b-strong b-clamp1">{chapter.title}</span> : (
          <span className="b-chline__locked"><Icon name="lock" size={11} /><span className="b-small b-muted">Title hidden · not read yet</span></span>
        )}
        {!dense && arc ? <span className="b-mono-sm b-faint b-clamp1">{arcLabel(arc, progress)}{chapter.volume ? ` · Vol. ${chapter.volume}` : ''}</span> : null}
      </span>
      {trailing ? <span className="b-mono-sm b-muted">{trailing}</span> : null}
      <Icon name="arrow" size={13} className="b-row__go" />
    </>
  );
  return onOpen
    ? <button type="button" className="b-chline" data-dense={dense || undefined} onClick={onOpen} aria-label={label}>{body}</button>
    : <Link to={chapterRoute(chapter.id)} className="b-chline" data-dense={dense || undefined} aria-label={label}>{body}</Link>;
});
