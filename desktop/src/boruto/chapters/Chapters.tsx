import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';

import {
  arcLabel, arcsOf, chapterById, chaptersOf, isChapterReached, readThrough, searchChapters, SERIES, SERIES_ORDER,
  type BorutoChapter, type ChapterArc, type ChapterSeries,
} from '@/boruto/content/chapters';
import { ChapterThumbnail } from './Discovery';
import { eraEntries, isVisible } from '@/boruto/content/repository';
import type { BorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { BEmpty } from '../ui/Kit';
import { BorutoImage } from '../ui/Picture';
import { SearchField } from '../ui/SearchField';

import { chapterRoute, SeriesBadge } from './Peek';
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
  const gallery = useBoruto(s => s.chapterGallery);
  const setGallery = useBoruto(s => s.setChapterGallery);
  const bookmarks = useBoruto(s => s.chapterBookmarks);
  const [savedOnly, setSavedOnly] = useState<boolean>(() => history.state?.chapterList?.savedOnly ?? false);
  const series: ChapterSeries = param ?? (spoilers.protection && spoilers.tbv > 0 ? 'tbv' : 'manga');
  const catalog = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState<string>(() => history.state?.chapterList?.query ?? '');
  const setSeries = (s: ChapterSeries) => {
    history.replaceState({ ...history.state, chapterList: undefined }, '');
    setQuery('');
    setSavedOnly(false);
    navigate(b({ screen: 'chapters', series: s }), { replace: true });
    document.getElementById('main')?.scrollTo(0, 0);
  };

  function changeLayout(value: boolean) {
    if (gallery === value) return;
    const main = document.getElementById('main');
    const top = main?.getBoundingClientRect().top ?? 0;
    const row = Array.from(catalog.current?.querySelectorAll<HTMLElement>('.bc-item') ?? [])
      .find(el => el.getBoundingClientRect().bottom > top + 64);
    const y = row?.getBoundingClientRect().top;
    setGallery(value);
    if (main && row && y !== undefined) requestAnimationFrame(() => {
      if (row.isConnected) main.scrollTop += row.getBoundingClientRect().top - Math.max(top + 64, y);
    });
  }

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
    const chapterList = { query, savedOnly, href, source, top: main?.scrollTop ?? 0, width: main?.clientWidth };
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
  const hits = useMemo(() => {
    if (query.trim()) return searchChapters(query, spoilers, Infinity).map(h => h.chapter)
      .filter(ch => !savedOnly || bookmarks.includes(ch.id));
    if (savedOnly) return bookmarks.map(chapterById).filter((ch): ch is BorutoChapter => !!ch);
    return null;
  }, [query, spoilers, savedOnly, bookmarks]);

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
    <div ref={catalog} className="b-page bc-index" data-layout={gallery ? 'gallery' : 'list'} data-series={series}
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
          onSubmit={() => { if (hits?.length === 1) catalog.current?.querySelector<HTMLAnchorElement>('.bc-item a')?.click(); }} />
      </header>
      <div className="bc-series" role="group" aria-label="Choose a series">
        {SERIES_ORDER.map((s) => <SeriesTab key={s} series={s} selected={!hits && s === series} progress={spoilers} onSelect={() => setSeries(s)} />)}
      </div>
      <div className="b-chapters" data-search={!!hits || undefined}>
        {!hits && <aside className="b-chapters__side" aria-label="Series and shortcuts">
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
          <div className="bc-tools">
            <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>
              <Icon name={savedOnly ? 'bookmarkFilled' : 'bookmark'} size={16} /> Saved {bookmarks.length || ''}
            </button>
            <div role="group" aria-label="Chapter layout">
              {[false, true].map(grid => (
                <button key={String(grid)} type="button" aria-pressed={gallery === grid} onClick={() => changeLayout(grid)}>
                  <span className={grid ? 'bc-gridglyph' : 'bc-linesglyph'} aria-hidden="true" />{grid ? 'Gallery' : 'List'}
                </button>
              ))}
            </div>
          </div>
          {hits ? (
            hits.length ? (
              <>
                <p className="b-label b-muted" role="status">{hits.length} {hits.length === 1 ? 'result' : 'results'} {savedOnly ? 'in saved chapters' : 'across both series'}</p>
                <ul className="bc-books">{hits.map(ch => <ChapterRow key={ch.id} chapter={ch} progress={spoilers} badge />)}</ul>
              </>
            ) : savedOnly ? <BEmpty kanji="章" title="No saved chapters here" body="Use the bookmark beside a chapter to save it. Turn off Saved to browse the full library." /> : <BEmpty kanji="無" title="No chapter matches" body="Search by number (in both series) or by the title of a chapter you have read. Titles beyond your progress are never searched." />
          ) : (
            <>
              {arcs.map(({ arc, index, chapters }) => (
                <section key={arc.id} className="b-arcblock" id={arc.id} tabIndex={-1} aria-label={arcLabel(arc, spoilers)}>
                  <ArcHeader arc={arc} index={index} progress={spoilers} />
                  <ul className="bc-books">{chapters.map((ch) => <ChapterRow key={ch.id} chapter={ch} progress={spoilers} />)}</ul>
                </section>
              ))}
              {loose.length ? <ul className="bc-books">{loose.map((ch) => <ChapterRow key={ch.id} chapter={ch} progress={spoilers} />)}</ul> : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

const SeriesTab = memo(function SeriesTab({ series, selected, progress, onSelect }: { series: ChapterSeries; selected: boolean; progress: BorutoProgress; onSelect: () => void }) {
  const s = SERIES[series];
  const at = readThrough(series, progress);
  const period = series === 'manga' ? 'new-generation' : 'two-blue-vortex';
  const art = at > 0 && eraEntries().find((e) => e.era === period && isVisible(e, progress));
  const status = !progress.protection ? 'Protection off' : at ? `Spoilers hidden after chapter ${at}` : 'Spoiler protection on';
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

const ChapterRow = memo(function ChapterRow({ chapter, progress, badge }: { chapter: BorutoChapter; progress: BorutoProgress; badge?: boolean }) {
  const reached = isChapterReached(chapter.series, chapter.number, progress);
  const saved = useBoruto(s => s.chapterBookmarks.includes(chapter.id));
  const toggle = useBoruto(s => s.toggleChapterBookmark);
  const label = SERIES[chapter.series].code + ' chapter ' + chapter.number;
  return (
    <li className="bc-item" data-series={chapter.series}>
      <Link to={chapterRoute(chapter.id)} className="bc-open" aria-label={label + (reached ? ', ' + chapter.title : ', title hidden')}>
        <ChapterThumbnail chapter={chapter} progress={progress} lazy />
        <span className="bc-identity">
          <span className="b-mono-sm">{badge && <SeriesBadge series={chapter.series} />} Chapter {String(chapter.number).padStart(2, '0')}</span>
          <span className="bc-title">{reached ? chapter.title : 'Title hidden'}</span>
        </span>
        <Icon name="arrow" size={16} className="bc-go" />
      </Link>
      <button type="button" className="bc-save" aria-label={'Bookmark ' + label} aria-pressed={saved} onClick={() => toggle(chapter.id)}>
        <Icon name={saved ? 'bookmarkFilled' : 'bookmark'} size={16} />
      </button>
    </li>
  );
});

function Recent({ ids, progress }: { ids: string[]; progress: BorutoProgress }) {
  const list = ids.map(chapterById).filter((x): x is BorutoChapter => !!x && isChapterReached(x.series, x.number, progress)).slice(0, 6);
  if (!list.length) return null;
  return (
    <section className="bc-recent" aria-labelledby="b-recent-ch">
      <h2 className="b-label b-muted" id="b-recent-ch">Recently opened</h2>
      <div className="bc-history">
        {list.map(ch => (
          <Link key={ch.id} to={chapterRoute(ch.id)} className="bc-return" title={ch.title}>
            <ChapterThumbnail chapter={ch} progress={progress} />
            <span><span className="b-mono-sm b-accent">{SERIES[ch.series].code} {ch.number}</span>{ch.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
