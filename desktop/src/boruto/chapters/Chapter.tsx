import { useChapterArt, ChapterThumbnail } from './Discovery';
import { SidePanel } from '../../ui/Dialog';
import { useEffect, useMemo, useState } from 'react';

import { chapterReader, type Reader } from '@/boruto/chapters/reader';
import { adjacent, chapterById, fmtDate, fmtMonth, isChapterReached, readThrough, SERIES, titleFor, volumeOf, type BorutoChapter } from '@/boruto/content/chapters';
import {
  crossesSeries, magazineOf, OFFICIAL_LISTING, type ArcPlace, type ChapterOverview,
} from '@/boruto/content/chapters/story';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { openExternal } from '../../platform/external';
import { Icon } from '../../ui/Icon';
import { entryRoute } from '../ui/Cards';
import { BEmpty, Panel } from '../ui/Kit';
import { BorutoImage } from '../ui/Picture';

import { chapterRoute, SeriesBadge } from './Peek';
import { StorySection } from './Story';
import { ChapterBar, ChapterRail } from './ChapterNav';
import { ChapterHeading, Disclosure, InlineEntry, Later } from './ChapterParts';
import { Explore } from './Explore';
import { useChapterReading } from './useChapterReading';
import { contextFor, pad } from './reading';
import './chapter.css';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/** Researched (not yet verified) chapter write-ups are shown in development builds only, as on the phone (__DEV__). */
const READ = { includeResearched: import.meta.env.DEV };

export function BorutoChapter({ id }: { id: string }) {
  const chapter = chapterById(id);
  const opened = useBoruto((s) => s.openedChapter);
  useEffect(() => { if (chapter) opened(chapter.id); }, [chapter, opened]);
  if (!chapter) {
    return (
      <div className="b-page b-page--narrow">
        <BEmpty kanji="無" title="No such chapter"
          body={`“${id}” is not a Boruto chapter SHINOBI knows. Chapters are numbered per series: Naruto Next Generations 1–${SERIES.manga.total}, Two Blue Vortex 1–${SERIES.tbv.total}.`}
          action={{ label: 'All chapters', to: b({ screen: 'chapters' }) }} />
      </div>
    );
  }
  return <Chapter key={chapter.id} chapter={chapter} />;
}

function Chapter({ chapter }: { chapter: BorutoChapter }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const reached = isChapterReached(chapter.series, chapter.number, spoilers);
  const reader = useMemo(() => chapterReader(chapter, spoilers, READ), [chapter, spoilers]);
  const near = useMemo(() => adjacent(chapter), [chapter]);
  const nav = useChapterReading(chapter.id, reader);
  const { story, overview, place } = reader;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.isContentEditable || t?.closest('input,textarea,select,[role="dialog"],[role="slider"]')) return;
      if (document.querySelector('[aria-modal="true"],.bch-pop,.b-root[inert]')) return;
      const to = e.key === 'ArrowLeft' ? near.prev : e.key === 'ArrowRight' ? near.next : undefined;
      if (to) { e.preventDefault(); navigate(chapterRoute(to.id), { replace: true }); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [near]);

  return (
    <article ref={nav.page} className="b-page b-chapter" data-series={chapter.series} data-chapter={chapter.id}>
      <Header chapter={chapter} place={place} lead={reader.lead} />
      <ChapterBar nav={nav} reader={reader}><Stepper chapter={chapter} near={near} /></ChapterBar>
      <div className="bch-layout">
        <div className="bch-column">
          {reached ? (
            <>
              <Overview reader={reader} />
              {story && <StorySection story={story} prompts={reader.prompts} />}
              <Explore reader={reader} jump={nav.jump} />
              {(place || overview) && <StoryPlace reader={reader} chapter={chapter} />}
            </>
          ) : <Progress chapter={chapter} reached={false} />}
          <Publication chapter={chapter} place={place} overview={overview} />
          <Footer chapter={chapter} near={near} />
        </div>
        {reached && <ChapterRail reader={reader} nav={nav} />}
      </div>
    </article>
  );
}

function Overview({ reader }: { reader: Reader }) {
  const { story, overview, opening, recap, developments, why } = reader;
  const people = story?.intro?.people ?? [];
  const extra = overview?.more ?? [];
  return (
    <section className="bch-overview" aria-label="Overview">
      <p className="bch-opening">{opening ?? 'A summary has not been published for this chapter yet.'}</p>
      {people.length > 0 && (
        <div className="bch-people">{people.map((entry) => <InlineEntry key={entry.id} entry={entry} name="overview" />)}</div>
      )}
      {why && <div className="bch-impact"><h2>Why it matters</h2><p>{why}</p></div>}
      {developments.length || recap || extra.length ? (
        <Disclosure label={developments.length ? 'Key developments' : 'Read the full summary'} id="recap" icon="outline" tone="recap">
          <div className="bch-recap">
            {developments.length > 0 && <ol>{developments.map((d, i) => <li key={i}><span>{pad(i+1)}</span>{d}</li>)}</ol>}
            {recap && <p>{recap}</p>}
            {extra.map((text, i) => <p key={i}>{text}</p>)}
          </div>
        </Disclosure>
      ) : null}
    </section>
  );
}

function Header({ chapter, place, lead }: { chapter: BorutoChapter; place: ArcPlace | null; lead?: Reader['lead'] }) {
  const [inspect, setInspect] = useState(false);
  const spoilers = useBoruto((s) => s.spoilers);
  const art = useChapterArt(chapter, spoilers);
  const series = SERIES[chapter.series];
  const title = titleFor(chapter, spoilers);
  const reached = title !== null;
  const meta = [chapter.volume ? `Volume ${chapter.volume}` : 'Not yet in a volume', place?.label].filter(Boolean).join('  ·  ');
  return (
    <>
    <header className="bch-hero" data-art={reached && (art || lead) ? true : undefined} data-stop="overview">
      <div className="bch-hero__copy">
        <p className="bch-series"><SeriesBadge series={chapter.series} size="md" />{series.name.replace(/^Boruto: /, '')}</p>
        <div className="bch-identity">
          <div className="bch-number" aria-hidden="true"><span>Chapter</span>{pad(chapter.number)}</div>
          <div className="bch-titles">
            <h1 tabIndex={-1} aria-label={`Chapter ${chapter.number} of ${series.total}, ${title ?? 'title hidden'}`}>{title ?? 'Beyond your progress'}</h1>
            {reached && (chapter.kanji || chapter.romaji) ? (
              <p className="bch-jp"><span lang="ja">{chapter.kanji}</span>{chapter.romaji && <em>{chapter.romaji}</em>}</p>
            ) : null}
          </div>
        </div>
        <div className="bch-hero__meta">
          <p>{meta}</p>
          {reached && <Progress chapter={chapter} reached />}
          {art && lead && <Link className="b-accent" to={entryRoute(lead.id)}>{lead.name} ↗</Link>}
        </div>
      </div>
      {art ? (
        <button type="button" className="bc-full" aria-label="View full chapter artwork" onClick={() => setInspect(true)}>
          <ChapterThumbnail chapter={chapter} progress={spoilers} />
        </button>
      ) : reached && lead ? (
        <Link className="bch-portrait" to={entryRoute(lead.id)} aria-label={`Open ${lead.name} in the character archive`}>
          <BorutoImage entry={lead} placement="portrait" frame={1.42} fit="cover" eager decorative framed={false} />
          <span>{lead.name}<Icon name="arrow" size={15} /></span>
        </Link>
      ) : null}
    </header>
    {art && inspect && <SidePanel open title={series.code + ' ' + chapter.number + ' · ' + title} width={920} onClose={() => setInspect(false)}>
      <img src={art.src} alt={'Full artwork for ' + series.code + ' chapter ' + chapter.number} style={{ width:'100%', maxHeight:'80vh', objectFit:'contain' }} />
    </SidePanel>}
    </>
  );
}

/** Where the reader stands in this series, and the one way to change it here: saying, deliberately, that they have read this far. */
function Progress({ chapter, reached }: { chapter: BorutoChapter; reached: boolean }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const setSpoilers = useBoruto((s) => s.setSpoilers);
  const [confirm, setConfirm] = useState(false);
  const s = SERIES[chapter.series];
  if (!spoilers.protection) return <Note icon="eye" text="Spoiler protection is off" />;
  const at = readThrough(chapter.series, spoilers);
  if (reached) return <Note icon="check" tone="b-success" text={`Read through ${s.code} ${at}`} />;
  const where = at > 0 ? `You have read ${s.short} to chapter ${at}.` : `You have not started ${s.short}.`;
  const mark = () => {
    if (!confirm) { setConfirm(true); return; }
    setSpoilers(chapter.series === 'tbv' ? { tbv: chapter.number } : { manga: chapter.number });
    setConfirm(false);
  };
  const crossing = chapter.series === 'tbv' && spoilers.manga < 80;
  return (
    <Panel className="b-progresspanel">
      <p className="b-tags"><Icon name="lock" size={15} /><span className="b-strong">Unlock this chapter</span></p>
      <p className="b-small b-ice">{where} What happens in this chapter stays hidden until you have read it.{chapter.series === 'manga' && spoilers.anime > 0 ? ' Anime progress does not unlock manga chapters.' : ''}</p>
      <button type="button" className="b-btn" data-variant="primary" onClick={mark}
        aria-describedby="b-mark-hint">
        <Icon name={confirm ? 'check' : 'arrow'} size={16} />{confirm ? `Confirm reading through chapter ${chapter.number}` : `I’ve read up to chapter ${chapter.number}`}
      </button>
      <span id="b-mark-hint" className="b-sr">Sets your {s.short} progress to chapter {chapter.number}{crossing ? ', which also counts Naruto Next Generations as finished' : ''}. Pages up to there will show their spoilers.</span>
      {confirm && crossing ? <p className="b-small b-muted">Two Blue Vortex follows Naruto Next Generations, so this also counts all 80 of its chapters as read.</p> : null}
      {confirm ? <button type="button" className="b-action" onClick={() => setConfirm(false)}><span>Cancel</span></button>
        : <Link to={b({ screen: 'spoilers' })} className="b-action"><span>Spoiler settings</span></Link>}
    </Panel>
  );
}

function Note({ icon, text, tone = 'b-muted' }: { icon: 'eye' | 'check' | 'lock'; text: string; tone?: string }) {
  return <p className="b-quiet"><Icon name={icon} size={13} className={tone} /><span className="b-small b-muted">{text}</span></p>;
}

function Stepper({ chapter, near }: { chapter: BorutoChapter; near: ReturnType<typeof adjacent> }) {
  const side = (ch: BorutoChapter | undefined, dir: 'prev' | 'next') => (
    <button type="button" className="b-iconbtn" disabled={!ch} onClick={ch ? () => navigate(chapterRoute(ch.id), { replace: true }) : undefined}
      aria-label={ch ? `${dir === 'prev' ? 'Previous' : 'Next'} chapter: ${SERIES[ch.series].short} ${ch.number}` : `No ${dir === 'prev' ? 'previous' : 'next'} chapter`}
      title={dir === 'prev' ? 'Previous chapter (←)' : 'Next chapter (→)'}>
      <Icon name={dir === 'prev' ? 'back' : 'arrow'} size={15} />
    </button>
  );
  return (
    <div className="b-stepper b-stepper--chapter">
      {side(near.prev, 'prev')}
      <span className="b-mono-sm b-ice" aria-hidden="true">{SERIES[chapter.series].code} {chapter.number}</span>
      {side(near.next, 'next')}
    </div>
  );
}

function StoryPlace({ chapter, reader }: { chapter: BorutoChapter; reader: Reader }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const text = useMemo(() => contextFor(chapter, reader, spoilers, READ), [chapter, reader, spoilers]);
  const place = reader.place;
  const edge = place?.index === 1 ? 'Opens the arc' : place?.index === place?.length ? 'Closes the arc' : null;
  const pct = place && place.length > 1 ? (place.index - 1) / (place.length - 1) : 1;
  return (
    <section data-stop="context" data-section="context" className="bch-context" aria-label="Story context">
      <ChapterHeading title="Story context" index="04" kanji="流" />
      {place && (
        <div className="b-arcplace" role="group" aria-label={`${place.label}: chapter ${place.index} of ${place.length} in the arc${edge ? `. ${edge}` : ''}`}>
          <div className="b-arcplace__head"><span className="b-strong">{place.label}</span><span className="b-mono-sm b-muted">{place.index} / {place.length}</span></div>
          <div className="b-arcplace__track" aria-hidden="true"><span style={{ width: `${pct * 100}%` }} /><i style={{ left: `${pct * 100}%` }} /></div>
          <div className="b-arcplace__head" aria-hidden="true">
            <span className="b-mono-sm b-faint">{SERIES[chapter.series].code} {place.first.number}</span>
            {edge ? <span className="b-mono-sm b-glow">{edge}</span> : null}
            <span className="b-mono-sm b-faint">{SERIES[chapter.series].code} {place.last.number}</span>
          </div>
        </div>
      )}
      {text?.before && <div className="bch-detail"><h3>{text.earlierLabel}</h3><p>{text.before}</p></div>}
      {text?.after.length ? <Disclosure label={text.laterLabel} id="following" icon="history" tone="note">
        {text.after.map((p, i) => <p key={i}>{p}</p>)}
      </Disclosure> : null}
      {text?.locked && <Later>Later developments open as you read on</Later>}
    </section>
  );
}

/* Publication */

function Publication({ chapter, place, overview }: { chapter: BorutoChapter; place: ArcPlace | null; overview: ChapterOverview | null }) {
  const vol = chapter.volume !== undefined ? volumeOf(chapter.series, chapter.volume) : undefined;
  const listing = OFFICIAL_LISTING[chapter.series];
  const rows: [string, string][] = [
    ['Magazine', chapter.issue ? `${magazineOf(chapter)}, ${fmtMonth(chapter.issue)} issue` : magazineOf(chapter)],
    ...(chapter.released ? [['English', `${fmtDate(chapter.released)}, MANGA Plus`] as [string, string]] : []),
    ['Volume', chapter.volume !== undefined ? `Volume ${chapter.volume}${vol?.released ? `, ${fmtDate(vol.released)} (Japan)` : ''}` : 'Not yet collected'],
    ...(place ? [['Arc', `${place.label}, chapters ${place.first.number}–${place.last.number}`] as [string, string]] : []),
  ];
  return (
    <Disclosure id="publication" label="Publication & sources" icon="note" tone="recap">
      <Panel className="b-specs">{rows.map(([k, v]) => <div key={k} className="b-spec"><span className="b-mono-sm b-muted">{k}</span><span className="b-small b-ice">{v}</span></div>)}</Panel>
      <a href={listing.url} onClick={(e) => { e.preventDefault(); void openExternal(e.currentTarget.href); }} className="b-action" aria-label={`Official chapter listing: ${listing.name}. Opens in your browser.`}>
        <span>Official chapter listing · VIZ Media</span><Icon name="arrow" size={13} />
      </a>
      <Sources chapter={chapter} overview={overview} />
    </Disclosure>
  );
}

function Sources({ chapter, overview }: { chapter: BorutoChapter; overview: ChapterOverview | null }) {
  const lines: { kind: 'Official' | 'Reference'; text: string; url?: string }[] = [];
  if (chapter.titleStatus === 'official') lines.push({ kind: 'Official', text: 'Title as listed on MANGA Plus by SHUEISHA.', url: 'https://mangaplus.shueisha.co.jp/' });
  if (chapter.released) lines.push({ kind: 'Official', text: 'English release date as listed on MANGA Plus by SHUEISHA.' });
  lines.push({ kind: 'Reference', text: 'Chapter number, title and volume from Wikipedia’s list of Boruto chapters, which follows the published volumes, checked against Narutopedia.' });
  if (chapter.issue) lines.push({ kind: 'Reference', text: 'Magazine issue month from Narutopedia.' });
  lines.push({ kind: 'Reference', text: 'Arc names are a reader convention used by Narutopedia; Shueisha does not name arcs.' });
  for (const s of overview?.sources ?? []) {
    if (s.kind === 'official' && lines.some((l) => l.kind === 'Official')) continue;
    lines.push({ kind: s.kind === 'official' ? 'Official' : 'Reference', text: `Overview written by SHINOBI in its own words, from ${s.name}.`, url: s.url });
  }
  return (
    <ul className="b-sources">
      {lines.map((l, i) => {
        const body = <><span className={`b-mono-sm ${l.kind === 'Official' ? 'b-success' : 'b-muted'}`}>{l.kind}</span><span className="b-small b-muted">{l.text}</span></>;
        return <li key={i}>{l.url ? <a className="b-srcline" href={l.url} onClick={(e) => { e.preventDefault(); void openExternal(e.currentTarget.href); }}>{body}</a> : <span className="b-srcline">{body}</span>}</li>;
      })}
      <li className="b-small b-faint">SHINOBI writes its own chapter summaries.</li>
    </ul>
  );
}

/* Previous / next */

function Footer({ chapter, near }: { chapter: BorutoChapter; near: ReturnType<typeof adjacent> }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const side = (ch: BorutoChapter | undefined, dir: 'prev' | 'next') => {
    if (!ch) return <span />;
    const t = titleFor(ch, spoilers);
    const cross = crossesSeries(chapter, ch);
    const eyebrow = cross ? (dir === 'next' ? 'Next series' : 'Previous series') : dir === 'prev' ? 'Previous' : 'Next';
    return (
      <button type="button" className="b-eventstep" data-dir={dir} data-series={cross ? ch.series : undefined} onClick={() => navigate(chapterRoute(ch.id), { replace: true })}
        aria-label={`${eyebrow}: ${SERIES[ch.series].short}, chapter ${ch.number}${t ? `, ${t}` : ', not read yet'}`}>
        <span className="b-mono-sm b-accent">{dir === 'prev' ? '← ' : ''}{eyebrow}{dir === 'next' ? ' →' : ''}</span>
        <span className="b-tags"><SeriesBadge series={ch.series} /><span className="b-strong">Chapter {ch.number}</span></span>
        <span className={`b-small ${t ? 'b-ice' : 'b-faint'}`}>{t ?? 'Title hidden · not read yet'}</span>
      </button>
    );
  };
  return (
    <nav className="b-eventnav" aria-label="Other chapters">
      <div className="b-eventnav__steps">{side(near.prev, 'prev')}{side(near.next, 'next')}</div>
      <Link to={b({ screen: 'chapters', series: chapter.series })} className="b-action" aria-label={`All ${SERIES[chapter.series].short} chapters`}><span>All {SERIES[chapter.series].short} chapters</span><Icon name="arrow" size={13} /></Link>
    </nav>
  );
}
