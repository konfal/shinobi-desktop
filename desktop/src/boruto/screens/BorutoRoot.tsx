import type { BorutoPage } from '../../router/borutoRoutes';
import { Soundtracks } from '../../soundtracks/Soundtracks';
import { BorutoAtlasMap } from '../atlas/Atlas';
import { BorutoChapter } from '../chapters/Chapter';
import { BorutoChapters } from '../chapters/Chapters';
import { ChapterPeekProvider } from '../chapters/Peek';
import { BorutoNetwork } from '../network/Network';
import { BorutoAbilities, BorutoPowers } from './Abilities';

import { BorutoArchive } from './Archive';
import { BorutoChronicle } from './Chronicle';
import { BorutoEntry } from './entry/Entry';
import { BorutoExplore } from './Explore';
import { BorutoGate } from './Gate';
import { BorutoHome } from './Home';
import { BorutoProfile, BorutoSearch, BorutoSpoilers } from './Personal';
import { BorutoWorld } from './World';

/**
 * Every Boruto page, behind the universe's one gate (Gate.tsx) and inside the
 * chapter-reference panel's provider. Each page is keyed by what it shows,
 * so moving between two entries or two chapters starts the new page fresh.
 */
export function BorutoRoot({ page }: { page: BorutoPage }) {
  return <BorutoGate><ChapterPeekProvider>{screenFor(page)}</ChapterPeekProvider></BorutoGate>;
}

function screenFor(page: BorutoPage) {
  switch (page.screen) {
    case 'home': return <BorutoHome />;
    case 'explore': return <BorutoExplore />;
    case 'archive': return <BorutoArchive key={`${page.category}|${page.type ?? ''}|${page.placeKind ?? ''}|${page.q ?? ''}`} {...page} />;
    case 'entry': return <BorutoEntry key={page.id} id={page.id} />;
    case 'chronicle': return <BorutoChronicle key={`${page.era ?? ''}|${page.q ?? ''}`} era={page.era} q={page.q} />;
    case 'chapters': return <BorutoChapters series={page.series} />;
    case 'chapter': return <BorutoChapter key={page.id} id={page.id} />;
    case 'soundtracks': return <Soundtracks universe="boruto" collection={page.collection} />;
    case 'search': return <BorutoSearch key={page.q ?? ''} initial={page.q} />;
    case 'profile': return <BorutoProfile />;
    case 'spoilers': return <BorutoSpoilers />;
    case 'abilities': return <BorutoAbilities />;
    case 'powers': return <BorutoPowers key={page.id ?? ''} id={page.id} />;
    case 'world': return <BorutoWorld section={page.section} />;
    case 'atlas': return <BorutoAtlasMap key={page.focus ?? ''} focus={page.focus} />;
    case 'network': return <BorutoNetwork key={page.id} id={page.id} />;
    default: return <BorutoHome />;
  }
}
