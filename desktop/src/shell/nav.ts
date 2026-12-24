import type { IconName } from '../ui/Icon';
import { ARCHIVE_SECTIONS, type Route } from '../router/routes';

import { SECTION_META } from './meta';

/**
 * Primary navigation: only screens that exist on the desktop. Shortcuts are
 * real (see useShortcuts); the list drives the sidebar, the rail, the
 * shortcuts dialog and the palette's "Go to" group.
 */
export interface NavItem {
  key: string;
  label: string;
  to: Route;
  icon?: IconName;
  kanji?: string;
  /** Digit for Ctrl+<n>. */
  digit?: number;
  hint?: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { key: 'home', label: 'Home', to: { name: 'home' }, icon: 'home', digit: 1, hint: 'Dashboard' },
  { key: 'news', label: 'News', to: { name: 'news' }, icon: 'news', hint: 'SHINOBI Press and release calendar' },
  { key: 'discover', label: 'Discover', to: { name: 'discover' }, icon: 'explore', digit: 2, hint: 'Every SHINOBI experience' },
];

export const ARCHIVE_NAV: NavItem[] = ARCHIVE_SECTIONS.map((section, i) => ({
  key: `archives:${section}`,
  label: SECTION_META[section].label,
  kanji: SECTION_META[section].kanji,
  to: { name: 'archives', section },
  digit: 3 + i,
  hint: SECTION_META[section].blurb,
}));

/** Experiences, in registry order, added here as each reaches the desktop. */
export const EXPERIENCE_NAV: NavItem[] = [
  { key: 'world', label: 'World Atlas', kanji: '界', to: { name: 'world' }, hint: 'The map of the shinobi world' },
  // Key matches navKeyFor (meta.ts), which already files every battles route under 'battles'.
  { key: 'battles', label: 'Battle Intelligence', kanji: '戦', to: { name: 'battles' }, hint: 'How the great fights were fought, chapter by chapter' },
  { key: 'timeline', label: 'Living Timeline', kanji: '歴', to: { name: 'timeline' }, hint: 'History in order, with causes and lessons' },
  { key: 'soundtracks', label: 'Soundtracks', kanji: '音', to: { name: 'soundtracks' }, hint: 'Music that stays with you as you explore' },
  { key: 'manga', label: 'Manga Archive', kanji: '漫', to: { name: 'manga' }, hint: 'All 700 chapters, explained' },
  { key: 'intel', label: 'Investigation Division', kanji: '捜', to: { name: 'intel' }, hint: 'Solve original cases' },
  { key: 'academy', label: 'Academy', kanji: '学', to: { name: 'academy' }, hint: 'Rank challenges, quizzes, identity' },
  { key: 'chronicle', label: 'Chronicle', kanji: '伝', to: { name: 'chronicle' }, hint: 'Character journeys and perspectives' },
  { key: 'appearances', label: 'Character Appearances', kanji: '登', to: { name: 'appearances' }, hint: 'Who appears in the most manga chapters' },
  { key: 'network', label: 'Relationship Network', kanji: '絆', to: { name: 'network', id: 'naruto' }, hint: 'Bonds between shinobi, clans and villages' },
  { key: 'mysteries', label: 'Mystery Archives', kanji: '秘', to: { name: 'mysteries' }, hint: 'Canon, open questions, theories' },
  { key: 'journal', label: 'SHINOBI Journal', kanji: '記', to: { name: 'journal' }, hint: 'Your saved references, notes and writing' },
  { key: 'assistant', label: 'Ask the Archive', kanji: '問', to: { name: 'assistant' }, hint: 'Questions answered with sources' },
];

export const SETTINGS_NAV: NavItem = { key: 'settings', label: 'Settings', to: { name: 'settings' }, icon: 'settings', hint: 'Spoiler protection, app updates, this computer' };

/** Account, profile and cloud sync (mobile: Profile tab → Account). Optional: guests never need it. */
export const ACCOUNT_NAV: NavItem = { key: 'account', label: 'Account & sync', to: { name: 'account' }, icon: 'profile', hint: 'Sign in, your profile and cloud sync' };

export const ALL_NAV: NavItem[] = [...PRIMARY_NAV, ...ARCHIVE_NAV, ...EXPERIENCE_NAV, ACCOUNT_NAV, SETTINGS_NAV];
