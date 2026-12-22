import { useEffect, useState } from 'react';

import { FollowButton, PreferencesButton } from './PressControls';

import { byId, eventWhen, fresh, homeStories, officialSource, postedLabel, publisher, selectStories, storyText, storyWorld, tabs, type Artwork, type Story, type Tab, type World } from '@/features/news/edition';
import { ahead, calendar, stateLabels, type StoryView } from '@/features/news/events';
import { artUrl, previewUrl, useFeed } from '@/features/news/feed';
import { readKey } from '@/features/news/contract';
import { useNews, usePresentation, useStories, useToday } from '@/features/news/store';
import { useUniverse } from '@/universe/store';

import team from '../../../assets/news/team-seven.webp?url';
import cards from '../../../assets/news/cards.webp?url';
import stage from '../../../assets/news/stage.webp?url';
import festa from '../../../assets/news/festa.webp?url';
import volume from '../../../assets/news/volume.webp?url';
import vortex from '../../../assets/news/vortex.webp?url';
import english from '../../../assets/news/english.webp?url';
import anniversary from '../../../assets/news/anniversary.webp?url';
import figure from '../../../assets/news/figure.webp?url';
import { BorutoGate } from '../boruto/screens/Gate';
import { Emblem } from '../boruto/ui/Celestial';
import { SectionHeader as BorutoHeading } from '../boruto/ui/Kit';
import { fromMobileHref } from '../lib/features';
import { openExternal } from '../platform/external';
import { Link } from '../router/router';
import { Seal, SectionHeader } from '../ui/Editorial';
import { Icon } from '../ui/Icon';
import '../design/news.css';

const images: Record<Artwork, string> = { 'team-seven': team, cards, stage, festa, volume, vortex, english, anniversary, figure };

function Art({ story, thumb = false }: { story: Story; thumb?: boolean }) {
  const { showArtwork } = usePresentation(story);
  if (!story.image && showArtwork && thumb && story.art === 'festa') {
    return <span className="press-art press-pair" aria-hidden="true">
      <span><img src={festa} alt="" /></span><span><img src={festa} alt="" /></span>
    </span>;
  }
  if (showArtwork && !story.image && thumb && story.art === 'vortex') {
    return <span className="press-art press-character" aria-hidden="true"><img src={vortex} alt="" /></span>;
  }
  return showArtwork ? <img className="press-art" data-photo={story.image ? 'custom' : story.art} src={artUrl(story) ?? images[story.art]} alt="" />
    : <span className="press-art press-locked" aria-label="Cover hidden by spoiler protection">
      <Emblem shape="orbit" opacity={0.24} className="press-orbit" />
      <Icon name="lock" size={16} /><span className="b-mono">{thumb ? story.art === 'english' ? 'Vol. 07' : 'Vol. 09' : 'Cover hidden by spoiler protection'}</span>
    </span>;
}

function Category({ story }: { story: Story }) {
  return story.world === 'boruto' && story.category === 'Manga' && /two blue vortex/i.test(story.title + ' ' + story.topic)
    ? <strong className="press-tbv">TBV · {story.category}</strong> : <>{story.category}</>;
}

const byline = (story: StoryView, year = true) => [stateLabels[story.state], postedLabel(story, year)].filter(Boolean).join(' · ');

function StoryCard({ story, hero = false }: { story: StoryView; hero?: boolean }) {
  return (
    <Link to={{ name: 'news', id: story.id }} className={hero ? 'press-lead' : 'press-row'}>
      <Art story={story} thumb={!hero} />
      <span className="press-copy">
        <span className="press-category"><Category story={story} /> <span>· {hero ? (officialSource(story) ? 'Official' : 'News') : byline(story, false)}</span></span>
        <span className={hero ? 'heading' : 'subheading'}>{storyText(hero ? story.title : story.short)}</span>
        {hero && <span className="caption secondary">{publisher(story)} · {byline(story)}</span>}
      </span>
      {!hero && <Icon name="arrow" size={16} />}
    </Link>
  );
}

export function HomeNews({ world }: { world: World }) {
  const day = useToday();
  const [lead, second] = homeStories(world, useStories(), day);
  if (!lead) return null;
  return (
    <section className="press-home" aria-label={world === 'boruto' ? 'Boruto news' : 'Latest news'}>
      {world === 'boruto'
        ? <BorutoHeading index="01" title="Boruto news" kanji="速報" action={{ label:'View all', to:{ name:'news' } }} />
        : <SectionHeader title="Latest news" kanji="速報" action={<Link className="press-link" to={{ name: 'news' }}>View all news <Icon name="arrow" size={16} /></Link>} />}
      <div className="press-highlights">
        <StoryCard story={lead} />
        {second && fresh(lead, day) && <StoryCard story={second} />}
      </div>
    </section>
  );
}

function Dates({ world, title, kanji, items, empty }: { world: World; title: string; kanji: string; items: StoryView[]; empty?: string }) {
  if (!items.length && !empty) return null;
  return <>
    {world === 'boruto' ? <BorutoHeading kanji={kanji} title={title} /> : <SectionHeader kanji={kanji} title={title} />}
    {items.map(s => (
      <div className="press-date" key={s.id}>
        <Link to={{ name: 'news', id: s.id }}>
          <Art story={s} thumb />
          <span className="press-copy">
            <span className="press-category">{eventWhen(s)}</span>
            <span className="subheading">{storyText(s.event.label)}</span>
            <span className="caption secondary">{s.event.detail}</span>
          </span>
        </Link>
        {(ahead(s.state) || s.state === 'postponed') && <FollowButton small story={s} />}
      </div>
    ))}
    {!items.length && <p className="caption secondary">{empty}</p>}
  </>;
}

/** The full calendar has its own tab. Beside the lead story, only what is ahead or has changed. */
function Calendar({ world, full = false }: { world: World; full?: boolean }) {
  const dates = calendar(world, useStories(), useToday());
  return (
    <section className="press-dates">
      <Dates world={world} title="On now" kanji="今" items={dates.now} />
      <Dates world={world} title="Coming up" kanji="予定" items={dates.soon} empty="No upcoming dates have been announced." />
      <Dates world={world} title="Date changes" kanji="変更" items={dates.changed} />
      {full && <Dates world={world} title="Released" kanji="済" items={dates.released} />}
      <p className="caption secondary">Use the bell to follow a topic and choose your alerts.</p>
    </section>
  );
}

export function NewsScreen({ id }: { id?: string }) {
  const world = useUniverse(s => s.session) ?? 'naruto';
  const screen = <EditionScreen key={world} world={world} id={id} />;
  return world === 'boruto' ? <BorutoGate>{screen}</BorutoGate> : screen;
}

function EditionScreen({ world, id }: { world:World; id?:string }) {
  const library = useNews(world);
  const [tab, setTab] = useState<Tab>('Latest');
  const [query, setQuery] = useState('');
  function select(next: Tab) { setTab(next); setQuery(''); }
  const feed = useStories();
  const stories = selectStories(world, tab, query, library, feed);
  const lead = tab === 'Latest' && !query.trim() ? stories[0] : undefined;
  const story = byId(id, feed, world);
  const loading = useFeed(s => s.status === 'loading' || s.status === 'cached');
  if (story) return <Reader story={story} />;
  if (id) return <div className="page press-page">
    <h1 className="heading">{loading ? 'Opening story…' : 'Story unavailable in this edition'}</h1>
    <Link to={{ name:'news' }} className="press-link"><Icon name="back" size={16}/> All news</Link>
  </div>;
  return (
    <div className="page press-page">
      <header className="press-header">
        <div><div className="press-brand label">{world === 'boruto'
          ? <><Emblem className="press-emblem" shape="orbit" /> BORUTO PRESS</>
          : <><Seal size="sm">報</Seal> SHINOBI PRESS</>}</div><h1 className="title">News</h1></div>
        <div className="press-header-actions"><label className="press-search"><Icon name="search" size={18} />
          <input type="search" placeholder="Search stories and topics" aria-label="Search news" value={query} onChange={e => { setTab('Latest'); setQuery(e.target.value); }} />
        </label><PreferencesButton /></div>
      </header>
      {previewUrl && <span className="caption secondary">Local preview · Only on this computer</span>}
      <nav className="press-tabs" aria-label="News sections">
        {tabs.map(t => <button key={t} type="button" aria-pressed={tab === t} onClick={() => select(t)}>
          {t !== 'Latest' && <Icon name={t === 'Saved' ? 'bookmark' : t === 'Calendar' ? 'calendar' : 'bell'} size={16} />}{t}
        </button>)}
      </nav>
      {tab === 'Calendar' ? <Calendar world={world} full /> : <>
        {lead && <div className="press-grid"><StoryCard story={lead} hero /><Calendar world={world} /></div>}
        <section>
          {lead && (world === 'boruto' ? <BorutoHeading index="01" kanji="最新" title="More stories" /> : <SectionHeader index="01" kanji="最新" title="More stories" />)}
          <div className="press-list">
            {stories.slice(lead ? 1 : 0).map(s => <StoryCard key={s.id} story={s} />)}
          </div>
          {!stories.length && <div className="press-box">
            <h2 className="subheading">{tab === 'Saved' ? 'Save stories for later' : tab === 'Following' ? 'Follow a story' : 'No stories found'}</h2>
            <p className="body secondary">{tab === 'Saved' ? 'Bookmark an article to keep it on this device.' : tab === 'Following' ? 'Use the bell on an article or calendar entry to see updates here.' : 'Try a different title, event or topic.'}</p>
            <button className="press-link" onClick={() => select('Latest')}>Browse latest news <Icon name="arrow" size={16} /></button>
          </div>}
        </section>
      </>}
    </div>
  );
}

function Reader({ story }: { story: StoryView }) {
  const { context, hiddenContext } = usePresentation(story);
  const { saved, markRead, save } = useNews(storyWorld(story));
  const kept = saved.includes(story.id);
  const key = readKey(story);
  useEffect(() => { markRead(key); }, [markRead, key]);
  return (
    <article className="page press-page">
      <Link to={{ name: 'news' }} className="press-link"><Icon name="back" size={16} /> All news</Link>
      <div className="press-grid">
        <div className="press-reader">
          <div className="press-category"><Category story={story} /> · {officialSource(story) ? 'Official' : 'News'}</div>
          <h1 className="title">{storyText(story.title)}</h1>
          <div className="small secondary">{publisher(story)} · {postedLabel(story)}</div>
          {!!story.event.date && !!(stateLabels[story.state] || story.update || story.event.was?.length) && <div className="press-box">
            <div className="press-category">{eventWhen(story)}</div>
            <strong>{story.event.label}</strong>
            {story.update && <Link className="press-link" to={{ name: 'news', id: story.update }}><Icon name="arrow" size={16} />Read the update</Link>}
          </div>}
          <Art story={story} />
          {story.paragraphs.map((p,i) => <p key={i}>{p}</p>)}
          {context && <div className="press-box"><h2 className="subheading">Where it fits</h2><p>{context}</p></div>}
          {hiddenContext && <p className="small secondary"><Icon name="lock" size={15} /> Story details are hidden until you finish Naruto.</p>}
        </div>
        <aside className="press-aside">
          <div className="press-box">
            <FollowButton story={story} />
            <button className="press-link" aria-pressed={kept} onClick={() => save(story.id)}>
              <Icon name={kept ? 'bookmarkFilled' : 'bookmark'} size={18} />{kept ? 'Saved' : 'Save story'}
            </button>
          </div>
          {!!story.related.length && <div className="press-box">
            <h2 className="subheading">Explore the archive</h2>
            {story.related.map(r => {
              const to = fromMobileHref(r.href);
              return to && <Link className="press-link" key={r.href} to={to}><Icon name="arrow" size={16} />{r.label}</Link>;
            })}
          </div>}
          <div className="press-box">
            <h2 className="subheading">{officialSource(story) ? 'Official source' : 'Source'}</h2>
            <p className="small secondary">The publisher’s page may contain spoilers.</p>
            <button className="press-link" onClick={() => void openExternal(story.source)}><Icon name="link" size={17} />{story.sourceLabel}</button>
          </div>
        </aside>
      </div>
    </article>
  );
}
