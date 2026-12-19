import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';

import {
  arcLabel, arcsOf, chapterById, chaptersOf, isChapterReached, readThrough, searchChapters, SERIES, SERIES_ORDER,
  type BorutoChapter, type ChapterArc, type ChapterSeries,
} from '@/boruto/content/chapters';
import { citationsOf } from '@/boruto/content/chapters/citations';
import { eraEntries, isVisible } from '@/boruto/content/repository';
import type { BorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { BEmpty } from '../ui/Kit';
import { BorutoImage } from '../ui/Picture';
import { SearchField } from '../ui/SearchField';

import { ChapterLine, chapterRoute, SeriesBadge } from './Peek';
import './catalogue.css';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/**
 * The Boruto chapter index (phone: chapters/ChaptersScreen): both series,
 * never one number line. Pick a series and browse it arc by arc, or search
 * by number or title across both. Chapters beyond progress keep their
 * place and number, never their title. Series art uses only reached eras.
 */
export function BorutoChapters({ series: param }: { series?: ChapterSeries }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const recent = useBoruto((s) => s.chaptersOpened);
  const series: ChapterSeries = param ?? (spoilers.protection && spoilers.tbv > 0 ? 'tbv' : 'manga');
  const catalog = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState<string>(() => history.state?.chapterList?.query ?? '');
  const setSeries = (s: ChapterSeries) => {
    history.replaceState({ ...history.state, chapterList: undefined }, '');
    setQuery('');
    navigate(b({ screen: 'chapters', series: s }), { replace: true });
    document.getElementById('main')?.scrollTo(0, 0);
  };

  useLayoutEffect(() => {
    const saved = history.state?.chapterList;
    const main = document.getElementById('main');
    if (!saved || !main) return;
    const frame = requestAnimationFrame(() => {
      const row = [...(catalog.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])]
        .find((a) => a.hash === saved.href && a.className === saved.source);
      main.scrollTop = saved.top;
      if (row && saved.width !== main.clientWidth) row.scrollIntoView({ block: 'center' });
      row?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [series]);

  function remember(href: string, source: string) {
    const main = document.getElementById('main');
    const chapterList = { query, href, source, top: main?.scrollTop ?? 0, width: main?.clientWidth };
    history.replaceState({ ...history.state, chapterList }, '');
  }
  function jump(id: string) {
    const block = document.getElementById(id);
    if (!block) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    block.focus({ preventScroll: true });
    block.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  }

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
  const [activeArc, setActiveArc] = useState('');
  useLayoutEffect(() => {
    const main = document.getElementById('main');
    const root = catalog.current;
    if (hits || !root || !main) return;
    const blocks = [...root.querySelectorAll<HTMLElement>('.b-arcblock')];
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = main.getBoundingClientRect().top + 96;
      const end = main.scrollTop >= main.scrollHeight - main.clientHeight - 2 && main.scrollTop > 0;
      const current = end ? blocks.at(-1) : blocks.findLast((el) => el.getBoundingClientRect().top <= line);
      setActiveArc((current ?? blocks[0])?.id ?? '');
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    observer.observe(main);
    main.addEventListener('scroll', schedule, { passive: true });
    return () => { observer.disconnect(); main.removeEventListener('scroll', schedule); cancelAnimationFrame(frame); };
  }, [series, hits]);

  return (
    <div ref={catalog} className="b-page bc-index" data-series={series}
      onClickCapture={(e) => {
        const link = (e.target as Element).closest('a');
        if (link) remember(link.hash, link.className);
      }}>
      <header className="bc-index__head">
        <div>
          <p className="b-label b-accent">Boruto <span aria-hidden="true">章</span></p>
          <h1>Manga chapters</h1>
        </div>
        <SearchField value={query} onChange={setQuery} placeholder="Find a chapter by number or title"
          label="Search chapters of both Boruto series by number or title"
          onSubmit={() => { if (hits?.length === 1) catalog.current?.querySelector<HTMLAnchorElement>('.b-chline')?.click(); }} />
      </header>
      <div className="bc-series" role="group" aria-label="Choose a series">
        {SERIES_ORDER.map((s) => <SeriesTab key={s} series={s} selected={!hits && s === series} progress={spoilers} onSelect={() => setSeries(s)} />)}
      </div>
      <div className="b-chapters" data-search={!!hits || undefined}>
        {!hits && <aside className="b-chapters__side" aria-label="Series and shortcuts">
          {next ? (
            <Link to={chapterRoute(next.id)} className="b-next" aria-label={`Next to read: ${SERIES[next.series].short}, chapter ${next.number}`}>
              <span className="b-mono-sm b-accent">Next to read</span><SeriesBadge series={next.series} /><span className="b-small" style={{ flex: 1 }}>Chapter {next.number}</span><Icon name="arrow" size={13} />
            </Link>
          ) : null}
          {arcs.length > 1 && <nav className="bc-arcs" aria-label="Jump to a story arc">
            <h2 className="b-label b-muted">Story arcs</h2>
            {arcs.map(({ arc }) => (
              <button type="button" key={arc.id} aria-current={activeArc === arc.id ? 'location' : undefined} onClick={() => jump(arc.id)}>
                <span>{arcLabel(arc, spoilers)}</span><small>{arc.range.join('–')}</small>
              </button>
            ))}
            <label>
              <select aria-label="Jump to a story arc" value="" onChange={(e) => jump(e.currentTarget.value)}>
                <option value="" disabled>Jump to an arc</option>
                {arcs.map(({ arc }) => <option key={arc.id} value={arc.id}>{arcLabel(arc, spoilers)} · {arc.range.join('–')}</option>)}
              </select>
              <Icon name="down" size={14} />
            </label>
          </nav>}
          <Recent ids={recent} progress={spoilers} />
        </aside>}

        <section className="b-chapters__list" aria-label={hits ? 'Search results' : SERIES[series].name}>
          {hits ? (
            hits.length ? (
              <>
                <p className="b-label b-muted" role="status">{hits.length} {hits.length === 1 ? 'result' : 'results'} across both series</p>
                <ul className="b-chlines">{hits.map((h) => <li key={h.chapter.id}><ChapterLine chapter={h.chapter} progress={spoilers} /></li>)}</ul>
              </>
            ) : <BEmpty kanji="無" title="No chapter matches" body="Search by number (in both series) or by the title of a chapter you have read. Titles beyond your progress are never searched." />
          ) : (
            <>
              {arcs.map(({ arc, index, chapters }) => (
                <section key={arc.id} className="b-arcblock" id={arc.id} tabIndex={-1} aria-label={arcLabel(arc, spoilers)}>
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
  const period = series === 'manga' ? 'new-generation' : 'two-blue-vortex';
  const art = at > 0 && eraEntries().find((e) => e.era === period && isVisible(e, progress));
  const status = !progress.protection ? 'Protection off' : at ? `Read through chapter ${at}` : 'Not started';
  return (
    <button type="button" aria-pressed={selected} className="bc-series__book" data-series={series} onClick={onSelect}
      aria-label={`${s.name}, ${s.total} chapters. ${status}`}>
      {art ? <BorutoImage entry={art} placement="hero" frame={1.8} eager decorative framed={false} />
        : <span aria-hidden="true" className="bc-series__symbol">{s.kanji}</span>}
      <span className="bc-series__copy">
        <span className="b-tags"><SeriesBadge series={series} /><span>{s.total} chapters</span></span>
        <strong>{s.short}</strong>
        <span className="bc-series__where">{status}</span>
      </span>
      {progress.protection && <span className="b-meter" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>}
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
  if (!reached) return (
    <Link to={chapterRoute(chapter.id)} className="b-chline bc-pending"
      aria-label={`${SERIES[chapter.series].short}, chapter ${chapter.number}, beyond your progress`}>
      <Icon name="lock" size={14} /><span>Chapter {chapter.number}</span><Icon name="arrow" size={13} className="b-row__go" />
    </Link>
  );
  const n = citationsOf(chapter.series, chapter.number, progress).shown.length;
  return <ChapterLine chapter={chapter} progress={progress} dense badge={false} trailing={n ? `${n} ${n === 1 ? 'ref' : 'refs'}` : undefined} />;
});

function Recent({ ids, progress }: { ids: string[]; progress: BorutoProgress }) {
  const list = ids.map(chapterById).filter((x): x is BorutoChapter => !!x).slice(0, 6);
  if (!list.length) return null;
  return (
    <section className="bc-recent" aria-labelledby="b-recent-ch">
      <h2 className="b-label b-muted" id="b-recent-ch">Recent</h2>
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
