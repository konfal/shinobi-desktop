import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { adjacent, chapterById, fmtDate, fmtMonth, isChapterReached, readThrough, SERIES, titleFor, volumeOf, type BorutoChapter } from '@/boruto/content/chapters';
import {
  arcPlace, crossesSeries, exploreChapter, magazineOf, OFFICIAL_LISTING, overviewOf, roleLabel, storyOf,
  type ArcPlace, type ChapterOverview, type ExploreGroup, type ExploreItem,
} from '@/boruto/content/chapters/story';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { openExternal } from '../../platform/external';
import { Icon } from '../../ui/Icon';
import { entryRoute } from '../ui/Cards';
import { BEmpty, Panel, SectionHeader } from '../ui/Kit';
import { BorutoImage, RowArt } from '../ui/Picture';

import { chapterRoute, SeriesBadge } from './Peek';
import { MomentNavigator, StorySection, useStoryNavigation } from './Story';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/** Researched (not yet verified) chapter write-ups are shown in development builds only, as on the phone (__DEV__). */
const READ = { includeResearched: import.meta.env.DEV };

/**
 * One Boruto manga chapter, read as a chapter (phone: chapters/ChapterScreen):
 * identity, the story in moments (or an overview), what to explore, its
 * place in the arc, publication, and previous / next. Everything comes
 * through content/chapters/story.ts, which applies the Boruto spoiler
 * engine; opening a chapter never marks it read. Previous / next replace
 * this page, so Back returns to wherever the reader came from.
 */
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
  const near = adjacent(chapter);
  const overview = useMemo(() => overviewOf(chapter, spoilers, READ), [chapter, spoilers]);
  const explore = useMemo(() => exploreChapter(chapter, spoilers, READ), [chapter, spoilers]);
  const place = useMemo(() => arcPlace(chapter, spoilers), [chapter, spoilers]);
  const story = useMemo(() => storyOf(chapter, spoilers, READ), [chapter, spoilers]);
  const nav = useStoryNavigation(story?.moments.length ?? 0);
  const n = (k: number) => String(k + (story ? 1 : 0)).padStart(2, '0');

  // Left / right step through chapters when focus is not in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const to = e.key === 'ArrowLeft' ? near.prev : e.key === 'ArrowRight' ? near.next : undefined;
      if (to) { e.preventDefault(); navigate(chapterRoute(to.id), { replace: true }); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [near.prev, near.next]);

  return (
    <article className="b-page b-chapter" data-series={chapter.series}>
      <Header chapter={chapter} place={place} near={near} />
      <div className="b-chapter__body">
        <div className="b-chapter__main">
          {reached ? (
            <>
              {story ? <StorySection story={story} nav={nav} /> : (
                <Section index="01" title="The chapter" kanji="話">
                  {overview ? <Overview o={overview} /> : (
                    <p className="b-small b-muted">SHINOBI has not written an overview of this chapter yet.{explore.groups.length ? ' What other pages in SHINOBI say happens here is gathered below.' : ''}</p>
                  )}
                </Section>
              )}
              {explore.groups.length || explore.hidden ? (
                <Section index={n(2)} title="Explore this chapter" kanji="探">
                  <Explore groups={explore.groups} hidden={spoilers.protection ? explore.hidden : 0} chapter={chapter} onMoment={story ? nav.jump : undefined} />
                </Section>
              ) : null}
              {place ? (
                <Section index={n(3)} title="In the story" kanji="流">
                  <StoryPlace place={place} chapter={chapter} overview={overview} significance={story ? overview?.significance : undefined} />
                </Section>
              ) : null}
            </>
          ) : null}
          <Section index={reached ? n(4) : '01'} title="Publication" kanji="刊">
            <Publication chapter={chapter} place={place} overview={overview} />
          </Section>
          <Footer chapter={chapter} near={near} />
        </div>
        {story && reached ? <aside className="b-chapter__aside"><MomentNavigator moments={story.moments} nav={nav} /></aside> : null}
      </div>
    </article>
  );
}

function Section({ index, title, kanji, children }: { index: string; title: string; kanji: string; children: ReactNode }) {
  const id = `ch-${title.toLowerCase().replace(/\W+/g, '-')}`;
  return <section className="b-esec" aria-labelledby={id}><SectionHeader index={index} title={title} kanji={kanji} id={id} />{children}</section>;
}

/* Identity */

function Header({ chapter, place, near }: { chapter: BorutoChapter; place: ArcPlace | null; near: ReturnType<typeof adjacent> }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const s = SERIES[chapter.series];
  const title = titleFor(chapter, spoilers);
  const reached = title !== null;
  const meta = [chapter.volume ? `Volume ${chapter.volume}` : 'Not yet in a volume', place?.label].filter(Boolean).join('  ·  ');
  return (
    <header className="b-chead" data-series={chapter.series}>
      <div className="b-chead__top">
        <p className="b-tags" aria-label={`${s.name}, chapter ${chapter.number} of ${s.total}`}>
          <SeriesBadge series={chapter.series} size="md" /><span className="b-small" data-series={chapter.series}>{s.name}</span>
        </p>
        <Stepper chapter={chapter} near={near} />
      </div>
      <div className="b-chead__grid">
        <div className="b-chead__number" aria-hidden="true">
          <span className="b-chead__numeral">{chapter.number}</span>
          <span className="b-stack" style={{ gap: 1 }}><span className="b-mono-sm b-accent">Chapter</span><span className="b-mono-sm b-muted">of {s.total}</span></span>
        </div>
        <div className="b-stack" style={{ gap: 8, minWidth: 0 }}>
          {reached ? (
            <>
              <h1 className="b-title" aria-label={`Chapter ${chapter.number}: ${title}`}>{title}</h1>
              <p aria-label={`Japanese title: ${chapter.romaji ?? chapter.kanji}`}>
                <span className="b-jp-sm b-ice" style={{ fontSize: 15, letterSpacing: 1 }}>{chapter.kanji}</span>
                {chapter.romaji ? <span className="b-small b-muted" style={{ fontStyle: 'italic' }}>{`   ${chapter.romaji}`}</span> : null}
              </p>
            </>
          ) : <h1 className="b-heading b-muted">Title hidden until you have read it</h1>}
          <p className="b-small b-muted">{meta}</p>
        </div>
        <div className="b-chead__progress"><Progress chapter={chapter} reached={reached} /></div>
      </div>
    </header>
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
  if (reached) return <Note icon="check" tone="b-success" text={`Read · you are at chapter ${at} of ${s.short}`} />;
  const where = at > 0 ? `You have read ${s.short} to chapter ${at}.` : `You have not started ${s.short}.`;
  const mark = () => {
    if (!confirm) { setConfirm(true); return; }
    setSpoilers(chapter.series === 'tbv' ? { tbv: chapter.number } : { manga: chapter.number });
    setConfirm(false);
  };
  const crossing = chapter.series === 'tbv' && spoilers.manga < 80;
  return (
    <Panel className="b-progresspanel">
      <p className="b-tags"><Icon name="lock" size={15} /><span className="b-strong">Beyond your progress</span></p>
      <p className="b-small b-ice">{where} What happens in this chapter stays hidden until you have read it.{chapter.series === 'manga' && spoilers.anime > 0 ? ' Anime progress does not unlock manga chapters.' : ''}</p>
      <button type="button" className="b-btn" data-variant="primary" onClick={mark}
        aria-describedby="b-mark-hint">
        <Icon name={confirm ? 'check' : 'arrow'} size={16} />{confirm ? `Confirm: I’ve read up to chapter ${chapter.number}` : `I’ve read up to chapter ${chapter.number}`}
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

/* Overview */

function Overview({ o }: { o: ChapterOverview }) {
  const [more, setMore] = useState(false);
  return (
    <div className="b-stack" style={{ gap: 24 }}>
      <div className="b-prose">
        <p className="b-lead">{o.summary}</p>
        {more ? o.more.map((p, i) => <p key={i} className="b-body b-ice">{p}</p>) : null}
        {o.more.length ? <Toggle open={more} onClick={() => setMore((v) => !v)} label={more ? 'Show less' : 'Read more'} /> : null}
      </div>
      <div className="b-stack">
        <h3 className="b-label b-muted">Key developments</h3>
        <ol className="b-takeaways">{o.developments.map((d, i) => <li key={i}><span className="b-mono b-glow" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span className="b-small b-ice">{d}</span></li>)}</ol>
      </div>
      {o.significance ? <Matters text={o.significance} /> : null}
    </div>
  );
}

const Matters = ({ text }: { text: string }) => (
  <div className="b-matterspanel"><p className="b-label b-glow">Why it matters</p><p className="b-body b-ice">{text}</p></div>
);

function Toggle({ open, onClick, label }: { open: boolean; onClick: () => void; label: string }) {
  return <button type="button" className="b-fold" aria-expanded={open} onClick={onClick}><Icon name={open ? 'up' : 'plus'} size={13} />{label}</button>;
}

/* Explore this chapter */

const FOLD = 5;

function Explore({ groups, hidden, chapter, onMoment }: { groups: ExploreGroup[]; hidden: number; chapter: BorutoChapter; onMoment?: (index: number) => void }) {
  return (
    <div className="b-stack" style={{ gap: 28 }}>
      {groups.map((g) => <Group key={g.key} g={g} chapter={chapter} onMoment={onMoment} />)}
      {!groups.length ? <p className="b-small b-muted">The pages connected to this chapter open further on in your progress.</p> : null}
      {hidden > 0 ? <Note icon="lock" text={`${hidden} more ${hidden === 1 ? 'connection opens' : 'connections open'} as you read further`} /> : null}
    </div>
  );
}

function Group({ g, chapter, onMoment }: { g: ExploreGroup; chapter: BorutoChapter; onMoment?: (index: number) => void }) {
  const [open, setOpen] = useState(false);
  const features = g.items.filter((i) => i.weight === 'feature');
  const rows = g.items.filter((i) => i.weight === 'row');
  const mentions = g.items.filter((i) => i.weight === 'mention');
  const shownRows = open ? rows : rows.slice(0, FOLD);
  return (
    <section className="b-stack" aria-label={g.label}>
      <h3 className="b-label b-muted">{g.label}</h3>
      {features.length ? <div className="b-grid b-grid--two">{features.map((i) => <Feature key={i.entry.id} i={i} onMoment={onMoment} />)}</div> : null}
      {shownRows.length ? <ul className="b-exrows">{shownRows.map((i) => <Row key={i.entry.id} i={i} group={g.key} chapter={chapter} onMoment={onMoment} />)}</ul> : null}
      {rows.length > FOLD ? <Toggle open={open} onClick={() => setOpen((v) => !v)} label={open ? 'Show fewer' : `Show ${rows.length - FOLD} more`} /> : null}
      {mentions.length ? (
        <p className="b-chips b-mentions">
          <span className="b-small b-muted">Mentioned</span>
          {mentions.map((i) => <Link key={i.entry.id} to={entryRoute(i.entry.id)} className="b-chip" aria-label={`${i.entry.name}, mentioned. ${i.note}`}><span>{i.entry.name}</span></Link>)}
        </p>
      ) : null}
    </section>
  );
}

const strongRole = (i: ExploreItem) => i.role === 'central' || i.role === 'turning-point' || i.role === 'introduced' || i.role === 'begins' || i.role === 'concludes';

function Feature({ i, onMoment }: { i: ExploreItem; onMoment?: (index: number) => void }) {
  const label = i.role ? roleLabel(i.role, i.entry.kind) : '';
  return (
    <div className="b-stack" style={{ gap: 8 }}>
      <Link to={entryRoute(i.entry.id)} className="b-exfeature" aria-label={`${i.entry.name}. ${label}. ${i.note}`}>
        <BorutoImage entry={i.entry} placement="portrait" frame={4 / 5} className="b-exfeature__art" decorative />
        <span className="b-stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
          <span className={`b-mono-sm ${strongRole(i) ? 'b-glow' : 'b-accent'}`}>{label}</span>
          <span className="b-subheading b-clamp2">{i.entry.name}</span>
          <span className="b-small b-ice">{i.note}</span>
        </span>
      </Link>
      {onMoment && i.moments?.length ? <InMoments list={i.moments} onMoment={onMoment} name={i.entry.name} /> : null}
    </div>
  );
}

function InMoments({ list, onMoment, name }: { list: number[]; onMoment: (index: number) => void; name: string }) {
  return (
    <p className="b-chips">
      {list.map((k) => (
        <button key={k} type="button" className="b-momenttoken" onClick={() => onMoment(k - 1)} aria-label={`Go back to moment ${k}, where ${name} is`}>
          <Icon name="up" size={11} />Moment {k}
        </button>
      ))}
    </p>
  );
}

const ART_WIDTH = { people: 44, abilities: 60, groups: 72, places: 72, events: 80 } as const;

function Row({ i, group, chapter, onMoment }: { i: ExploreItem; group: ExploreGroup['key']; chapter: BorutoChapter; onMoment?: (index: number) => void }) {
  const label = i.role ? roleLabel(i.role, i.entry.kind) : i.span ? spanLabel(i.span, chapter) : null;
  return (
    <li className="b-exrow">
      <Link to={entryRoute(i.entry.id)} className="b-exrow__link" aria-label={`${i.entry.name}${label ? `. ${label}` : ''}. ${i.note}`}>
        <RowArt entry={i.entry} width={ART_WIDTH[group]} />
        <span className="b-stack" style={{ gap: 3, flex: 1, minWidth: 0 }}>
          {label ? <span className={`b-mono-sm ${i.role ? (strongRole(i) ? 'b-glow' : 'b-accent') : 'b-muted'} b-clamp1`}>{label}</span> : null}
          <span className="b-strong b-clamp2">{i.entry.name}</span>
          <span className="b-small b-ice">{i.note}</span>
        </span>
      </Link>
      {onMoment && i.moments?.length ? <div style={{ paddingLeft: ART_WIDTH[group] + 14 }}><InMoments list={i.moments} onMoment={onMoment} name={i.entry.name} /></div> : null}
    </li>
  );
}

function spanLabel(s: NonNullable<ExploreItem['span']>, chapter: BorutoChapter): string {
  const code = SERIES[chapter.series].code;
  return `${code} ${s.from}–${s.to}${s.at === 'first' ? ' · from here' : s.at === 'last' ? ' · ends here' : ''}`;
}

/* In the story */

function StoryPlace({ place, chapter, overview, significance }: { place: ArcPlace; chapter: BorutoChapter; overview: ChapterOverview | null; significance?: string }) {
  const [open, setOpen] = useState(false);
  const spoilers = useBoruto((s) => s.spoilers);
  const edge = place.index === 1 ? 'Opens the arc' : place.index === place.length ? 'Closes the arc' : null;
  const after = overview?.after ?? [];
  const afterHidden = overview?.afterHidden ?? 0;
  const pct = place.length > 1 ? (place.index - 1) / (place.length - 1) : 1;
  return (
    <div className="b-stack" style={{ gap: 18 }}>
      <div className="b-arcplace" role="group" aria-label={`${place.label}: chapter ${place.index} of ${place.length} in the arc${edge ? `. ${edge}` : ''}`}>
        <div className="b-arcplace__head"><span className="b-strong">{place.label}</span><span className="b-mono-sm b-muted">{place.index} / {place.length}</span></div>
        <div className="b-arcplace__track" aria-hidden="true"><span style={{ width: `${pct * 100}%` }} /><i style={{ left: `${pct * 100}%` }} /></div>
        <div className="b-arcplace__head" aria-hidden="true">
          <span className="b-mono-sm b-faint">{SERIES[chapter.series].code} {place.first.number}</span>
          {edge ? <span className="b-mono-sm b-glow">{edge}</span> : null}
          <span className="b-mono-sm b-faint">{SERIES[chapter.series].code} {place.last.number}</span>
        </div>
      </div>
      {significance ? <Matters text={significance} /> : null}
      {overview?.before ? <div className="b-stack" style={{ gap: 4 }}><h3 className="b-label b-muted">Leading in</h3><p className="b-small b-ice">{overview.before}</p></div> : null}
      {after.length ? (
        <div className="b-stack" style={{ gap: 8 }}>
          <Toggle open={open} onClick={() => setOpen((v) => !v)} label={open ? 'Hide what follows' : 'What follows'} />
          {open ? after.map((t, i) => <p key={i} className="b-small b-ice">{t}</p>) : null}
        </div>
      ) : null}
      {spoilers.protection && afterHidden > 0 && !after.length ? <Note icon="lock" text="What follows opens when you read on" /> : null}
    </div>
  );
}

/* Publication */

function Publication({ chapter, place, overview }: { chapter: BorutoChapter; place: ArcPlace | null; overview: ChapterOverview | null }) {
  const [open, setOpen] = useState(false);
  const vol = chapter.volume !== undefined ? volumeOf(chapter.series, chapter.volume) : undefined;
  const listing = OFFICIAL_LISTING[chapter.series];
  const rows: [string, string][] = [
    ['Magazine', chapter.issue ? `${magazineOf(chapter)}, ${fmtMonth(chapter.issue)} issue` : magazineOf(chapter)],
    ...(chapter.released ? [['English', `${fmtDate(chapter.released)}, MANGA Plus`] as [string, string]] : []),
    ['Volume', chapter.volume !== undefined ? `Volume ${chapter.volume}${vol?.released ? `, ${fmtDate(vol.released)} (Japan)` : ''}` : 'Not yet collected'],
    ...(place ? [['Arc', `${place.label}, chapters ${place.first.number}–${place.last.number}`] as [string, string]] : []),
  ];
  return (
    <div className="b-stack" style={{ gap: 14, maxWidth: 760 }}>
      <Panel className="b-specs">{rows.map(([k, v]) => <div key={k} className="b-spec"><span className="b-mono-sm b-muted">{k}</span><span className="b-small b-ice">{v}</span></div>)}</Panel>
      <a href={listing.url} onClick={(e) => { e.preventDefault(); void openExternal(e.currentTarget.href); }} className="b-action" aria-label={`Official chapter listing: ${listing.name}. Opens in your browser.`}>
        <span>Official chapter listing · VIZ Media</span><Icon name="arrow" size={13} />
      </a>
      <Toggle open={open} onClick={() => setOpen((v) => !v)} label="Sources and verification" />
      {open ? <Sources chapter={chapter} overview={overview} /> : null}
    </div>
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
      <li className="b-small b-faint">Overviews are original summaries; no manga pages or text are reproduced.</li>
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
        <span className={`b-small ${t ? 'b-ice' : 'b-faint'} b-clamp2`}>{t ?? 'Title hidden · not read yet'}</span>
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
