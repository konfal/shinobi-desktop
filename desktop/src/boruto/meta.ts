import { CATEGORY_META } from '@/boruto/explore/categoryMeta';
import { chapterById, SERIES, titleFor } from '@/boruto/content/chapters';
import { openEntry, parseCategory } from '@/boruto/content/repository';
import type { BorutoProgress } from '@/boruto/content/spoilers';
import { borutoAccess } from '@/universe/access';
import type { ReaderProgress } from '@/database/types';

import type { BorutoPage } from '../router/borutoRoutes';
import type { Route } from '../router/routes';
import type { NavItem } from '../shell/nav';
import { collectionTitle } from '../soundtracks/desk';

/**
 * The Boruto universe's navigation and page titles on the desktop. The
 * phone's five tabs (Home, Explore, Abilities, World, Profile) lead; the
 * archives and the story tools the phone reaches from inside those tabs are
 * one click away in the sidebar, as the desktop's Naruto archives are.
 */

const b = (page: BorutoPage): Route => ({ name: 'boruto', page });

export const BORUTO_PRIMARY: NavItem[] = [
  { key: 'b:home', label: 'Home', to: b({ screen: 'home' }), icon: 'home', digit: 1, hint: 'The Boruto universe' },
  { key: 'b:chapters', label: 'Manga Chapters', icon: 'journal', to: b({ screen: 'chapters' }), hint: 'Naruto Next Generations and Two Blue Vortex' },
  { key: 'news', label: 'News', to: { name: 'news' }, icon: 'news', hint: 'Boruto Press and release calendar' },
  { key: 'b:explore', label: 'Explore', to: b({ screen: 'explore' }), icon: 'explore', digit: 2, hint: 'The encyclopedia: every archive' },
  { key: 'b:abilities', label: 'Abilities', kanji: '能', to: b({ screen: 'abilities' }), digit: 3, hint: 'Power systems and the Power System Explorer' },
  { key: 'b:world', label: 'World', kanji: '界', to: b({ screen: 'world' }), digit: 4, hint: 'Atlas, timeline, factions and history' },
  // The phone's Profile tab. Named for what it holds, so it is never mistaken for the shared account (sidebar foot), which is one account for both worlds.
  { key: 'b:profile', label: 'My Boruto', kanji: '記', to: b({ screen: 'profile' }), digit: 5, hint: 'Your Boruto record: saved entries, reading history, Boruto spoilers' },
];

export const BORUTO_ARCHIVE_NAV: NavItem[] = Object.values(CATEGORY_META).map((m, i) => ({
  key: `b:archive:${m.key}`,
  label: m.title,
  kanji: m.kanji,
  to: b({ screen: 'archive', category: m.key }),
  digit: i + 6 <= 9 ? i + 6 : undefined,
  hint: m.description,
}));

export const BORUTO_STORY_NAV: NavItem[] = [
  { key: 'b:chronicle', label: 'Celestial Chronicle', kanji: '史', to: b({ screen: 'chronicle' }), hint: 'Every event, era by era' },
  { key: 'b:atlas', label: 'Atlas', kanji: '図', to: b({ screen: 'atlas' }), hint: 'The world map, Boruto places lit' },
  { key: 'b:network', label: 'Character Network', kanji: '絆', to: b({ screen: 'network', id: 'boruto-uzumaki' }), hint: 'Bonds around a person or group' },
  { key: 'b:powers', label: 'Power System Explorer', kanji: '力', to: b({ screen: 'powers' }), hint: 'How each power connects' },
  { key: 'b:soundtracks', label: 'Soundtracks', kanji: '音', to: b({ screen: 'soundtracks' }), hint: 'Music of a new era, while you explore' },
];

export const BORUTO_ALL_NAV: NavItem[] = [...BORUTO_PRIMARY, ...BORUTO_ARCHIVE_NAV, ...BORUTO_STORY_NAV];

/** Which sidebar item a Boruto page belongs to (phone: which tab it was opened from). */
export function borutoNavKey(page: BorutoPage): string {
  switch (page.screen) {
    case 'archive': { const c = parseCategory(page.category); return c ? `b:archive:${c.category}` : 'b:explore'; }
    case 'entry': case 'search': return 'b:explore';
    case 'powers': return 'b:powers';
    case 'network': return 'b:network';
    case 'chapter': case 'chapters': return 'b:chapters';
    case 'spoilers': return 'b:profile';
    default: return `b:${page.screen}`;
  }
}

export interface Crumb { label: string; to?: Route }

const HOME: Crumb = { label: 'Boruto', to: b({ screen: 'home' }) };
const EXPLORE: Crumb = { label: 'Explore', to: b({ screen: 'explore' }) };

/**
 * Window title and breadcrumbs. Nothing beyond the reader's Boruto settings
 * is ever named, and nothing at all while Boruto is closed.
 */
export function describeBorutoPage(page: BorutoPage, spoilers: BorutoProgress, naruto: ReaderProgress): { title: string; crumbs: Crumb[] } {
  if (!borutoAccess(naruto).open) return { title: 'Boruto', crumbs: [{ label: 'Boruto' }] };
  const one = (label: string, title = label) => ({ title: `${title} · Boruto`, crumbs: [HOME, { label }] });
  switch (page.screen) {
    case 'home': return { title: 'Boruto', crumbs: [{ label: 'Boruto' }] };
    case 'explore': return one('Explore');
    case 'archive': {
      const c = parseCategory(page.category);
      const label = c ? CATEGORY_META[c.category].title : 'Archive';
      return { title: `${label} · Boruto`, crumbs: [HOME, EXPLORE, { label }] };
    }
    case 'abilities': return one('Abilities');
    case 'powers': return { title: 'Power System Explorer · Boruto', crumbs: [HOME, { label: 'Abilities', to: b({ screen: 'abilities' }) }, { label: 'Power System Explorer' }] };
    case 'world': return one('World');
    case 'atlas': return { title: 'Atlas · Boruto', crumbs: [HOME, { label: 'World', to: b({ screen: 'world' }) }, { label: 'Atlas' }] };
    case 'chronicle': return one('Celestial Chronicle', 'Chronicle');
    case 'chapters': return one('Manga chapters', 'Chapters');
    case 'chapter': {
      const ch = chapterById(page.id);
      if (!ch) return one('Chapter');
      const title = titleFor(ch, spoilers);
      const label = `${SERIES[ch.series].code} ${ch.number}`;
      return { title: `${label}${title ? ` · ${title}` : ''} · Boruto`, crumbs: [HOME, { label: 'Manga chapters', to: b({ screen: 'chapters', series: ch.series }) }, { label }] };
    }
    case 'network': {
      const e = openEntry(page.id, spoilers);
      return { title: e ? `${e.name} · Network` : 'Character Network', crumbs: [HOME, { label: 'Character Network' }, ...(e ? [{ label: e.name }] : [])] };
    }
    case 'entry': {
      const e = openEntry(page.id, spoilers);
      return { title: e ? `${e.name} · Boruto` : 'Boruto', crumbs: [HOME, EXPLORE, { label: e?.name ?? 'Beyond your progress' }] };
    }
    case 'soundtracks': {
      const at = page.collection && collectionTitle(page.collection, 'boruto');
      return at ? { title: `${at} · Soundtracks`, crumbs: [HOME, { label: 'Soundtracks', to: b({ screen: 'soundtracks' }) }, { label: at }] } : one('Soundtracks');
    }
    case 'search': return one('Search');
    case 'profile': return one('My Boruto');
    case 'spoilers': return { title: 'Boruto spoilers', crumbs: [HOME, { label: 'My Boruto', to: b({ screen: 'profile' }) }, { label: 'Spoiler protection' }] };
  }
}
