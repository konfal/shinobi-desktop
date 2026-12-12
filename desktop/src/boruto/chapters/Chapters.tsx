import { memo, useMemo, useState } from 'react';

import {
  arcLabel, arcsOf, chapterById, chaptersOf, isChapterReached, readThrough, searchChapters, SERIES, SERIES_ORDER,
  type BorutoChapter, type ChapterArc, type ChapterSeries,
} from '@/boruto/content/chapters';
import { citationsOf } from '@/boruto/content/chapters/citations';
import type { BorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { BEmpty, PageHead } from '../ui/Kit';
import { SearchField } from '../ui/SearchField';

import { ChapterLine, chapterRoute, SeriesBadge } from './Peek';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/**
 * The Boruto chapter index (phone: chapters/ChaptersScreen): both series,
 * never one number line. Pick a series and browse it arc by arc, or search
 * by number or title across both. Chapters beyond progress keep their
 * place and number, never their title. On the desktop the series, "next to
 * read" and recent chapters stand beside the list, and each arc is a block
 * of its chapters in columns.
 */
export function BorutoChapters({ series: param }: { series?: ChapterSeries }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const recent = useBoruto((s) => s.chaptersOpened);
  const series: ChapterSeries = param ?? (spoilers.protection && spoilers.tbv > 0 ? 'tbv' : 'manga');
  const [query, setQuery] = useState('');
  const setSeries = (s: ChapterSeries) => { setQuery(''); navigate(b({ screen: 'chapters', series: s }), { replace: true }); };

  const arcs = useMemo(() => {
    const list = arcsOf(series);
    const chapters = chaptersOf(series);
    return list.map((arc, i) => ({ arc, index: i + 1, chapters: chapters.filter((ch) => ch.number >= arc.range[0] && ch.number <= arc.range[1]) }));
  }, [series]);
  const loose = useMemo(() => {
    const inArc = new Set(arcs.flatMap((a) => a.chapters.map((c) => c.id)));
    return chaptersOf(series).filter((c) => !inArc.has(c.id));
  }, [arcs, series]);
  const hits = useMemo(() => (query.trim() ? searchChapters(query, spoilers, 30) : null), [query, spoilers]);
  const next = nextUnread(series, spoilers);

  return (
    <div className="b-page">
      <PageHead eyebrow="Manga chapters · 章" title="Boruto" lead="Naruto Next Generations and Two Blue Vortex, each in its own numbering, and what every chapter is cited for." />
      <div className="b-chapters">
        <aside className="b-chapters__side" aria-label="Series and shortcuts">
          <div className="b-seriestabs" role="tablist" aria-label="Series">
            {SERIES_ORDER.map((s) => <SeriesTab key={s} series={s} selected={!hits && s === series} progress={spoilers} onSelect={() => setSeries(s)} />)}
          </div>
          <SearchField value={query} onChange={setQuery} placeholder="Number or title — “12”, “tbv 12”" label="Search chapters of both Boruto series by number or title" />
          {!hits && next ? (
            <Link to={chapterRoute(next.id)} className="b-next" aria-label={`Next to read: ${SERIES[next.series].short}, chapter ${next.number}`}>
              <span className="b-mono-sm b-accent">Next to read</span><SeriesBadge series={next.series} /><span className="b-small" style={{ flex: 1 }}>Chapter {next.number}</span><Icon name="arrow" size={13} />
            </Link>
          ) : null}
          {!hits ? <Recent ids={recent} progress={spoilers} /> : null}
        </aside>

        <section className="b-chapters__list" aria-label={hits ? 'Search results' : SERIES[series].name}>
          {hits ? (
            hits.length ? (
              <>
                <p className="b-label b-muted" role="status">{hits.length} {hits.length === 1 ? 'chapter' : 'chapters'}</p>
                <ul className="b-chlines">{hits.map((h) => <li key={h.chapter.id}><ChapterLine chapter={h.chapter} progress={spoilers} /></li>)}</ul>
              </>
            ) : <BEmpty kanji="無" title="No chapter matches" body="Search by number (in both series) or by the title of a chapter you have read. Titles beyond your progress are never searched." />
          ) : (
            <>
              {arcs.map(({ arc, index, chapters }) => (
                <section key={arc.id} className="b-arcblock" aria-label={arcLabel(arc, spoilers)}>
                  <ArcHeader arc={arc} index={index} progress={spoilers} />
                  <ul className="b-chlines b-chlines--cols">{chapters.map((ch) => <li key={ch.id}><ChapterRow chapter={ch} progress={spoilers} /></li>)}</ul>
                </section>
              ))}
              {loose.length ? <ul className="b-chlines b-chlines--cols">{loose.map((ch) => <li key={ch.id}><ChapterRow chapter={ch} progress={spoilers} /></li>)}</ul> : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function nextUnread(series: ChapterSeries, p: BorutoProgress): BorutoChapter | undefined {
  if (!p.protection) return undefined;
  const at = readThrough(series, p);
  return chaptersOf(series).find((c) => c.number === at + 1);
}

const SeriesTab = memo(function SeriesTab({ series, selected, progress, onSelect }: { series: ChapterSeries; selected: boolean; progress: BorutoProgress; onSelect: () => void }) {
  const s = SERIES[series];
  const at = readThrough(series, progress);
  const share = Math.min(1, at / s.total);
  return (
    <button type="button" role="tab" aria-selected={selected} className="b-seriestab" data-series={series} onClick={onSelect}
      aria-label={`${s.name}, ${s.total} chapters${progress.protection ? `, read to ${at}` : ''}`}>
      <span className="b-tags"><SeriesBadge series={series} /><span className="b-mono-sm b-muted">{s.total} ch.</span></span>
      <span className="b-strong">{s.short}</span>
      <span className="b-meter" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>
      <span className="b-mono-sm b-faint">{progress.protection ? (at ? `Read to ch. ${at}` : 'Not started') : 'Protection off'}</span>
    </button>
  );
});

const ArcHeader = memo(function ArcHeader({ arc, index, progress }: { arc: ChapterArc; index: number; progress: BorutoProgress }) {
  const label = arcLabel(arc, progress);
  return (
    <div className="b-archead">
      <span className="b-mono-sm" data-series={arc.series}>Arc {index} · Ch. {arc.range[0]}–{arc.range[1]}</span>
      {label.startsWith('Arc ')
        ? <span className="b-small b-muted"><Icon name="lock" size={11} /> Name shown once you reach it</span>
        : <h2 className="b-subheading">{label}</h2>}
    </div>
  );
});

const ChapterRow = memo(function ChapterRow({ chapter, progress }: { chapter: BorutoChapter; progress: BorutoProgress }) {
  const reached = isChapterReached(chapter.series, chapter.number, progress);
  const n = reached ? citationsOf(chapter.series, chapter.number, progress).shown.length : 0;
  return <ChapterLine chapter={chapter} progress={progress} dense badge={false} trailing={n ? `${n} cited` : undefined} />;
});

function Recent({ ids, progress }: { ids: string[]; progress: BorutoProgress }) {
  const list = ids.map(chapterById).filter((x): x is BorutoChapter => !!x).slice(0, 6);
  if (!list.length) return null;
  return (
    <section className="b-stack" style={{ gap: 8 }} aria-labelledby="b-recent-ch">
      <h2 className="b-label b-muted" id="b-recent-ch">Recently opened</h2>
      <div className="b-chips">
        {list.map((ch) => (
          <Link key={ch.id} to={chapterRoute(ch.id)} className="b-chip" aria-label={`${SERIES[ch.series].short}, chapter ${ch.number}`}>
            <SeriesBadge series={ch.series} /><span>{ch.number}</span>{!isChapterReached(ch.series, ch.number, progress) ? <Icon name="lock" size={10} /> : null}
          </Link>
        ))}
      </div>
    </section>
  );
}
