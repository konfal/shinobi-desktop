import { battleById } from '@/database/battles/catalog';
import { getVisibleEntity } from '@/database/repository';
import type { ReaderProgress } from '@/database/types';
import { chapterSummary, getArc } from '@/database/manga/archive';
import { isChapterRevealed } from '@/database/manga/visibility';
import { getCategory } from '@/features/directory/registry';
import { isBattleVisible, titleOf } from '@/features/battles/model';
import { getCase } from '@/features/intel/cases';
import { DEFAULT_PROGRESS, type BorutoProgress } from '@/boruto/content/spoilers';

import { collectionTitle } from '../soundtracks/desk';
import { borutoNavKey, describeBorutoPage } from '../boruto/meta';

import { sectionForKind, type ArchiveSection, type IntelView, type Route } from '../router/routes';

export const SECTION_META: Record<ArchiveSection, { label: string; kanji: string; blurb: string }> = {
  characters: { label: 'Characters', kanji: '人', blurb: 'Every shinobi on record — only what you have reached in the story.' },
  clans: { label: 'Clans & Orders', kanji: '族', blurb: 'Bloodlines, and organizations such as the Akatsuki and ANBU.' },
  jutsu: { label: 'Jutsu', kanji: '術', blurb: 'Techniques, their natures and who is known to use them.' },
  history: { label: 'Places & History', kanji: '史', blurb: 'Villages, lands and landmarks, historical events and eras.' },
};

export interface Crumb { label: string; to?: Route }

const JOURNAL: Crumb = { label: 'Journal', to: { name: 'journal' } };
const INTEL: Crumb = { label: 'Investigation Division', to: { name: 'intel' } };
const HQ: Crumb = { label: 'Headquarters', to: { name: 'intel-hq' } };
const INTEL_VIEW_LABEL: Record<IntelView, string> = {
  briefing: 'Briefing', scene: 'Scene', interviews: 'Interviews', wall: 'Investigation Wall', chronology: 'Chronology',
  map: 'Intelligence Map', analysis: 'Analysis', archives: 'Archives', report: 'Report', resolution: 'Resolution',
};
const caseCode = (id: string) => getCase(id)?.code ?? 'Case';

/** Window title and breadcrumbs for a route. A record beyond the reader's setting is never named. */
export function describeRoute(route: Route, progress: ReaderProgress, spoilers: BorutoProgress = DEFAULT_PROGRESS): { title: string; crumbs: Crumb[] } {
  switch (route.name) {
    case 'universe': return { title: 'Choose your world', crumbs: [{ label: 'Choose your world' }] };
    case 'boruto': return describeBorutoPage(route.page, spoilers, progress);
    case 'home': return { title: 'Home', crumbs: [{ label: 'Home' }] };
    case 'news': return route.id
      ? { title: 'SHINOBI Press', crumbs: [{ label: 'News', to: { name: 'news' } }, { label: 'Story' }] }
      : { title: 'SHINOBI Press', crumbs: [{ label: 'News' }] };
    case 'discover': return {
      title: route.category ? `Discover · ${getCategory(route.category).title}` : 'Discover',
      crumbs: route.category ? [{ label: 'Discover', to: { name: 'discover' } }, { label: getCategory(route.category).title }] : [{ label: 'Discover' }],
    };
    case 'archives': return { title: SECTION_META[route.section].label, crumbs: [{ label: 'Archives' }, { label: SECTION_META[route.section].label }] };
    case 'record': {
      const e = getVisibleEntity(route.ref, progress);
      const section = sectionForKind(route.ref.kind);
      const crumbs: Crumb[] = [{ label: 'Archives' }, { label: SECTION_META[section].label, to: { name: 'archives', section } }];
      if (!e) return { title: 'Record unavailable', crumbs: [...crumbs, { label: 'Unavailable' }] };
      return { title: e.name, crumbs: [...crumbs, { label: e.name }] };
    }
    case 'soundtracks': {
      const at = route.collection && collectionTitle(route.collection, 'naruto');
      return at ? { title: `${at} · Soundtracks`, crumbs: [{ label: 'Soundtracks', to: { name: 'soundtracks' } }, { label: at }] } : { title: 'Soundtracks', crumbs: [{ label: 'Soundtracks' }] };
    }
    case 'settings': return { title: 'Settings', crumbs: [{ label: 'Settings' }] };
    case 'account': return { title: 'Account', crumbs: [{ label: 'Account' }] };
    case 'account-sign-in': return { title: 'Sign in', crumbs: [ACCOUNT, { label: 'Sign in' }] };
    case 'account-sign-up': return { title: 'Create an account', crumbs: [ACCOUNT, { label: 'Create an account' }] };
    case 'account-verify': return { title: 'Check your email', crumbs: [ACCOUNT, { label: 'Verify' }] };
    case 'account-forgot': return { title: 'Reset your password', crumbs: [ACCOUNT, { label: 'Password recovery' }] };
    case 'account-reset': return { title: 'Choose a new password', crumbs: [ACCOUNT, { label: 'New password' }] };
    case 'account-settings': return { title: 'Profile & settings', crumbs: [ACCOUNT, { label: 'Profile & settings' }] };
    case 'account-delete': return { title: 'Delete account', crumbs: [ACCOUNT, { label: 'Profile & settings', to: { name: 'account-settings' } }, { label: 'Delete account' }] };
    case 'manga': return { title: 'Manga Archive', crumbs: [{ label: 'Manga Archive' }] };
    case 'manga-browse': return { title: 'All chapters', crumbs: [MANGA, { label: 'All chapters' }] };
    case 'manga-finder': return { title: 'Chapter Finder', crumbs: [MANGA, { label: 'Chapter Finder' }] };
    case 'manga-arc': { const a = getArc(route.id); return { title: a?.title ?? 'Arc', crumbs: [MANGA, { label: a?.title ?? 'Arc' }] }; }
    case 'manga-chapter': {
      // A chapter beyond the setting is named only by its number.
      const s = isChapterRevealed(route.n, progress) ? chapterSummary(route.n) : undefined;
      const crumbs: Crumb[] = [MANGA];
      if (s) crumbs.push({ label: s.arcTitle, to: { name: 'manga-arc', id: s.arcId } });
      crumbs.push({ label: `Chapter ${route.n}` });
      return { title: s?.title ? `Chapter ${route.n} · ${s.title}` : `Chapter ${route.n}`, crumbs };
    }
    case 'mysteries': return { title: 'Mystery Archives', crumbs: [{ label: 'Mystery Archives' }] };
    case 'mystery': return { title: 'Mystery file', crumbs: [{ label: 'Mystery Archives', to: { name: 'mysteries' } }, { label: 'File' }] };
    case 'assistant': return { title: 'Ask the Archive', crumbs: [{ label: 'Ask the Archive' }] };
    case 'academy': return { title: 'Academy', crumbs: [{ label: 'Academy' }] };
    case 'academy-quiz': return { title: 'Knowledge quiz', crumbs: [ACADEMY, { label: 'Quiz' }] };
    case 'academy-identity': return { title: 'Your shinobi', crumbs: [ACADEMY, { label: 'Identity' }] };
    case 'academy-trial': return { title: 'Rank challenge', crumbs: [ACADEMY, { label: 'Rank challenge' }] };
    case 'intel': return { title: 'Investigation Division', crumbs: [{ label: 'Investigation Division' }] };
    case 'intel-play': return { title: 'Investigation', crumbs: [{ label: 'Investigation Division', to: { name: 'intel' } }, { label: 'Case' }] };
    case 'journal': return { title: 'SHINOBI Journal', crumbs: [{ label: 'Journal' }] };
    case 'journal-library': return { title: 'Journal · Library', crumbs: [JOURNAL, { label: 'Library' }] };
    case 'journal-collections': return { title: 'Journal · Collections', crumbs: [JOURNAL, { label: 'Collections' }] };
    case 'journal-collection': return { title: 'Journal · Collection', crumbs: [JOURNAL, { label: 'Collections', to: { name: 'journal-collections' } }, { label: 'Collection' }] };
    case 'journal-investigations': return { title: 'Journal · Research files', crumbs: [JOURNAL, { label: 'Research files' }] };
    case 'journal-investigation': return { title: 'Journal · Investigation', crumbs: [JOURNAL, { label: 'Research files', to: { name: 'journal-investigations' } }, { label: 'Investigation' }] };
    case 'journal-studio': return { title: 'Journal · Writing studio', crumbs: [JOURNAL, { label: 'Writing studio' }] };
    case 'journal-doc': return { title: 'Journal · Editor', crumbs: [JOURNAL, { label: 'Writing studio', to: { name: 'journal-studio' } }, { label: 'Editor' }] };
    case 'journal-dispatches': return { title: 'Journal · Dispatches', crumbs: [JOURNAL, { label: 'Dispatches' }] };
    case 'journal-export': return { title: 'Journal · Export', crumbs: [JOURNAL, { label: 'Editor', to: { name: 'journal-doc', id: route.id } }, { label: 'Export' }] };
    case 'journal-backup': return { title: 'Journal · Backup', crumbs: [JOURNAL, { label: 'Backup and restore' }] };
    case 'journal-versions': return { title: 'Journal · Versions', crumbs: [JOURNAL, { label: 'Editor', to: { name: 'journal-doc', id: route.id } }, { label: 'Versions' }] };
    case 'journal-save': return { title: 'Save to Journal', crumbs: [JOURNAL, { label: 'Save' }] };
    case 'journal-reference': return { title: 'Journal · Reference', crumbs: [JOURNAL, { label: 'Library', to: { name: 'journal-library' } }, { label: 'Reference' }] };
    case 'journal-search': return { title: 'Journal · Search', crumbs: [JOURNAL, { label: 'Search' }] };
    case 'intel-hq': return { title: 'Intelligence Division', crumbs: [INTEL, { label: 'Headquarters' }] };
    case 'intel-desk': return { title: 'Assignment Desk', crumbs: [INTEL, HQ, { label: 'Assignments' }] };
    case 'intel-case': return { title: `${caseCode(route.caseId)} · ${INTEL_VIEW_LABEL[route.view]}`, crumbs: [HQ, { label: caseCode(route.caseId), to: { name: 'intel-case', caseId: route.caseId, view: 'briefing' } }, { label: INTEL_VIEW_LABEL[route.view] }] };
    case 'intel-evidence': return { title: `${caseCode(route.caseId)} · Record`, crumbs: [HQ, { label: caseCode(route.caseId), to: { name: 'intel-case', caseId: route.caseId, view: 'archives' } }, { label: 'Record' }] };
    case 'intel-interview': return { title: `${caseCode(route.caseId)} · Interview`, crumbs: [HQ, { label: caseCode(route.caseId), to: { name: 'intel-case', caseId: route.caseId, view: 'interviews' } }, { label: 'Interview' }] };
    case 'timeline': return { title: 'The Living Timeline', crumbs: [{ label: 'Living Timeline' }] };
    case 'timeline-explore': return { title: 'Every event, in order', crumbs: [TIMELINE, { label: 'Timeline' }] };
    case 'timeline-learn': return { title: 'Your history', crumbs: [TIMELINE, { label: 'Learn' }] };
    case 'timeline-era': case 'timeline-event': case 'timeline-lesson': {
      // Only an era or event the reader may know exists is named.
      const kind = route.name === 'timeline-era' ? 'era' : 'event';
      const e = getVisibleEntity({ kind, id: route.id }, progress);
      const leaf = route.name === 'timeline-lesson' ? 'Lesson' : e?.name ?? 'Unavailable';
      const crumbs: Crumb[] = [TIMELINE];
      if (route.name === 'timeline-lesson' && e) crumbs.push({ label: e.name, to: { name: 'timeline-event', id: route.id } });
      crumbs.push({ label: leaf });
      return { title: route.name === 'timeline-lesson' ? `Lesson${e ? ` · ${e.name}` : ''}` : e?.name ?? 'Record unavailable', crumbs };
    }
    case 'timeline-connections': {
      const e = route.focus ? getVisibleEntity(route.focus, progress) : undefined;
      return { title: e ? `Connections · ${e.name}` : 'Connections', crumbs: [TIMELINE, { label: 'Connections' }] };
    }
    case 'diagnostics': return { title: 'Device report', crumbs: [{ label: 'Settings', to: { name: 'settings' } }, { label: 'Device report' }] };
    case 'world': return { title: 'World Atlas', crumbs: [{ label: 'World Atlas' }] };
    case 'appearances': return { title: 'Character Appearances', crumbs: [{ label: 'Character Appearances' }] };
    case 'battles': return { title: 'Battle Intelligence', crumbs: [{ label: 'Battle Intelligence' }] };
    case 'battles-catalogue': return { title: 'All battles · Battle Intelligence', crumbs: [BATTLES, { label: 'All battles' }] };
    case 'battles-browse': return { title: 'Browse · Battle Intelligence', crumbs: [BATTLES, { label: 'Browse' }] };
    case 'battle': {
      // A battle beyond the reader's setting is never named.
      const b = battleById(route.id);
      const name = b && isBattleVisible(b, progress) ? titleOf(b, progress) : undefined;
      return { title: name ? `${name} · Battle Intelligence` : 'Battle Intelligence', crumbs: [BATTLES, { label: name ?? 'Battle analysis' }] };
    }
    case 'network': {
      const e = getVisibleEntity({ kind: 'character', id: route.id }, progress);
      return { title: e ? `${e.name} · Network` : 'Relationship Network', crumbs: [{ label: 'Relationship Network' }, ...(e ? [{ label: e.name }] : [])] };
    }
    case 'chronicle': return { title: 'Chronicle', crumbs: [{ label: 'Chronicle' }] };
    case 'chronicle-journeys': return { title: 'Character Journeys', crumbs: [CHRONICLE, { label: 'Journeys' }] };
    case 'chronicle-compare': return { title: 'Compare two journeys', crumbs: [CHRONICLE, { label: 'Compare' }] };
    case 'chronicle-character': {
      const e = getVisibleEntity({ kind: 'character', id: route.id }, progress);
      return { title: e ? `${e.name} · Chronicle` : 'Chronicle', crumbs: [CHRONICLE, { label: e?.name ?? 'Unavailable' }] };
    }
    case 'chronicle-event': {
      const e = getVisibleEntity({ kind: 'event', id: route.id }, progress);
      return { title: e ? `${e.name} · Chronicle` : 'Chronicle', crumbs: [CHRONICLE, { label: e?.name ?? 'Unavailable' }] };
    }
    case 'not-found': return { title: 'Not found', crumbs: [{ label: 'Not found' }] };
  }
}

const CHRONICLE: Crumb = { label: 'Chronicle', to: { name: 'chronicle' } };

const TIMELINE: Crumb = { label: 'Living Timeline', to: { name: 'timeline' } };

const ACADEMY: Crumb = { label: 'Academy', to: { name: 'academy' } };

const BATTLES: Crumb = { label: 'Battle Intelligence', to: { name: 'battles' } };

const MANGA: Crumb = { label: 'Manga Archive', to: { name: 'manga' } };

const ACCOUNT: Crumb = { label: 'Account', to: { name: 'account' } };

/** Which primary navigation item a route belongs to. */
export function navKeyFor(route: Route): string {
  switch (route.name) {
    case 'boruto': return borutoNavKey(route.page);
    case 'archives': return `archives:${route.section}`;
    case 'record': return `archives:${sectionForKind(route.ref.kind)}`;
    case 'manga': case 'manga-browse': case 'manga-finder': case 'manga-arc': case 'manga-chapter': return 'manga';
    case 'mysteries': case 'mystery': return 'mysteries';
    case 'battles': case 'battles-catalogue': case 'battles-browse': case 'battle': return 'battles';
    case 'academy': case 'academy-quiz': case 'academy-identity': case 'academy-trial': return 'academy';
    case 'intel': case 'intel-play': case 'intel-hq': case 'intel-desk': case 'intel-case': case 'intel-evidence': case 'intel-interview': return 'intel';
    case 'diagnostics': return 'settings';
    case 'account': case 'account-sign-in': case 'account-sign-up': case 'account-verify': case 'account-forgot':
    case 'account-reset': case 'account-settings': case 'account-delete': return 'account';
    case 'journal': case 'journal-library': case 'journal-collections': case 'journal-collection': case 'journal-investigations':
    case 'journal-investigation': case 'journal-studio': case 'journal-doc': case 'journal-dispatches': case 'journal-export':
    case 'journal-backup': case 'journal-versions': case 'journal-save': case 'journal-reference': case 'journal-search': return 'journal';
    case 'timeline': case 'timeline-era': case 'timeline-event': case 'timeline-explore': case 'timeline-connections':
    case 'timeline-learn': case 'timeline-lesson': return 'timeline';
    case 'chronicle': case 'chronicle-journeys': case 'chronicle-compare': case 'chronicle-character': case 'chronicle-event': return 'chronicle';
    default: return route.name;
  }
}

