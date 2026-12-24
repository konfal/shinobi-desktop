import type { EntityKind, EntityRef } from '../../../src/database/types.ts';
import type { CategoryId } from '../../../src/features/directory/registry.ts';

import { formatBorutoPage, parseBorutoPage, type BorutoPage } from './borutoRoutes.ts';

/**
 * Desktop routes. The app uses hash URLs (`#/archives/jutsu`) so every
 * screen can be reloaded or deep-linked inside the Tauri webview without a
 * server, on every platform. Parsing and formatting are pure and tested.
 *
 * Only screens that exist on the desktop are routes. Features that are not
 * built for desktop yet have no route at all (see lib/features.ts).
 */

export const ARCHIVE_SECTIONS = ['characters', 'clans', 'jutsu', 'history'] as const;
export type ArchiveSection = (typeof ARCHIVE_SECTIONS)[number];

export const CATEGORY_IDS: readonly CategoryId[] = ['knowledge', 'world', 'missions', 'analyze', 'create', 'you'];

const ENTITY_KINDS: readonly EntityKind[] = ['character', 'jutsu', 'clan', 'village', 'organization', 'location', 'event', 'era'];

/** Manga Archive browse filter carried in the URL (same params as mobile /manga/browse). */
export interface MangaBrowseParams { part?: 'part-1' | 'part-2'; arc?: string; text?: string; character?: string; location?: string }

/** Battle Intelligence catalogue filters carried in the URL (same params as mobile /battles/catalogue). */
export interface BattleCatalogueParams { q?: string; series?: string; arc?: string; type?: string; character?: string; ability?: string }
export const BATTLE_CATALOGUE_KEYS = ['q', 'series', 'arc', 'type', 'character', 'ability'] as const;

export type Route =
  | { name: 'home' }
  | { name: 'manga' }
  | { name: 'manga-browse'; params?: MangaBrowseParams }
  | { name: 'manga-finder'; q?: string }
  | { name: 'manga-arc'; id: string }
  | { name: 'manga-chapter'; n: number; moment?: string }
  | { name: 'mysteries' }
  | { name: 'mystery'; id: string }
  | { name: 'assistant' }
  | { name: 'academy' }
  | { name: 'academy-quiz'; category: string; session?: string }
  | { name: 'academy-identity' }
  | { name: 'academy-trial'; id: string }
  | { name: 'intel' }
  | { name: 'intel-play'; id: string; d?: string }
  | { name: 'intel-hq' }
  | { name: 'intel-desk' }
  | { name: 'intel-case'; caseId: string; view: IntelView; focus?: string; compare?: string; tab?: string }
  | { name: 'intel-evidence'; caseId: string; id: string }
  | { name: 'intel-interview'; caseId: string; person: string }
  | { name: 'journal' }
  | { name: 'journal-library'; tag?: string; collection?: string }
  | { name: 'journal-collections' }
  | { name: 'journal-collection'; id: string }
  | { name: 'journal-investigations' }
  | { name: 'journal-investigation'; id: string }
  | { name: 'journal-studio' }
  | { name: 'journal-doc'; id: string }
  | { name: 'journal-dispatches'; type?: string }
  | { name: 'journal-export'; id: string; type?: string }
  | { name: 'journal-backup' }
  | { name: 'journal-versions'; id: string }
  | { name: 'journal-save'; kind: string; id: string }
  | { name: 'journal-reference'; id: string }
  | { name: 'journal-search' }
  | { name: 'timeline' }
  | { name: 'timeline-era'; id: string }
  | { name: 'timeline-event'; id: string }
  | { name: 'timeline-explore'; era?: string; entity?: EntityRef }
  | { name: 'timeline-connections'; focus?: EntityRef }
  | { name: 'timeline-learn' }
  | { name: 'timeline-lesson'; id: string }
  | { name: 'chronicle' }
  | { name: 'chronicle-journeys' }
  | { name: 'chronicle-compare'; a?: string; b?: string }
  | { name: 'chronicle-character'; id: string }
  | { name: 'chronicle-event'; id: string; as?: string }
  | { name: 'appearances' }
  /** Battle Intelligence (mobile /battles, /battles/catalogue, /battles/browse, /battles/[id]). */
  | { name: 'battles' }
  | { name: 'battles-catalogue'; params: BattleCatalogueParams }
  | { name: 'battles-browse'; by?: string }
  | { name: 'battle'; id: string; section?: string }
  | { name: 'network'; id: string }
  | { name: 'world'; focus?: string; bench?: boolean }
  | { name: 'diagnostics' }
  | { name: 'news'; id?: string }
  | { name: 'discover'; category?: CategoryId }
  /** The library, or one collection in it: an album's id, favourites, recent, albums, mood-…. */
  | { name: 'soundtracks'; collection?: string }
  | { name: 'archives'; section: ArchiveSection }
  | { name: 'record'; ref: EntityRef }
  | { name: 'settings' }
  | AccountRoute
  /** The universe selector (mobile /universe): every fresh launch, and the switcher. */
  | { name: 'universe' }
  /** Every screen of the Boruto universe (mobile /boruto/...). */
  | { name: 'boruto'; page: BorutoPage }
  | { name: 'not-found'; path: string };

/**
 * Account screens (mobile /account/*): the same paths as the phone, so the
 * two apps describe the same place the same way.
 */
export const ACCOUNT_PAGES = ['sign-in', 'sign-up', 'verify', 'forgot', 'reset', 'settings', 'delete'] as const;
export type AccountPage = (typeof ACCOUNT_PAGES)[number];
export type AccountRoute = { name: 'account' } | { name: `account-${AccountPage}` };

export type RouteName = Route['name'];

/** Classic Case stations (mobile /intel/[caseId]/<view>). */
export const INTEL_VIEWS = ['briefing', 'scene', 'interviews', 'wall', 'chronology', 'map', 'analysis', 'archives', 'report', 'resolution'] as const;
export type IntelView = (typeof INTEL_VIEWS)[number];
const isIntelView = (s: string): s is IntelView => (INTEL_VIEWS as readonly string[]).includes(s);

const isSection = (s: string): s is ArchiveSection => (ARCHIVE_SECTIONS as readonly string[]).includes(s);
const isCategory = (s: string): s is CategoryId => (CATEGORY_IDS as readonly string[]).includes(s);
const isKind = (s: string): s is EntityKind => (ENTITY_KINDS as readonly string[]).includes(s);

function decode(segment: string): string | undefined {
  try { return decodeURIComponent(segment); } catch { return undefined; }
}

/** `#/archives/jutsu?x=1` → route. Unknown paths become `not-found`, never a guess. */
export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/';
  const [pathPart = '/', query = ''] = raw.split('?');
  const params = new URLSearchParams(query);
  const parts = pathPart.split('/').filter(Boolean).map(decode);
  if (parts.some((p) => p === undefined)) return { name: 'not-found', path: pathPart };
  const [a, b, c, ...rest] = parts as string[];

  if (!a) return { name: 'home' };
  if (a === 'universe' && !b) return { name: 'universe' };
  if (a === 'boruto') {
    const page = parseBorutoPage(parts.slice(1) as string[], params);
    if (page) return { name: 'boruto', page };
  }
  if (a === 'news' && !c) return b ? { name: 'news', id: b } : { name: 'news' };
  if (a === 'soundtracks' && !c) return b ? { name: 'soundtracks', collection: b } : { name: 'soundtracks' };
  if (a === 'discover' && !b) {
    const category = params.get('category');
    return category && isCategory(category) ? { name: 'discover', category } : { name: 'discover' };
  }
  if (a === 'archives') {
    if (!b) return { name: 'archives', section: 'characters' };
    if (isSection(b) && !c) return { name: 'archives', section: b };
  }
  if (a === 'record' && b && c && !rest.length && isKind(b)) return recordRoute({ kind: b, id: c });
  // Character Appearances (mobile /appearances), which replaced the Shinobi Arena: old /arena and /battle links open it.
  if (a === 'appearances' && (!b || (b === 'select' && !c))) return { name: 'appearances' };
  if (a === 'arena' && !b) return { name: 'appearances' };
  if (a === 'battle' && (!b || (b === 'select' && !c))) return { name: 'appearances' };
  if (a === 'battles') {
    if (!b) return { name: 'battles' };
    if (b === 'catalogue' && !c) {
      const p: BattleCatalogueParams = {};
      for (const k of BATTLE_CATALOGUE_KEYS) { const v = params.get(k); if (v) p[k] = v; }
      return { name: 'battles-catalogue', params: p };
    }
    if (b === 'browse' && !c) { const by = params.get('by'); return by ? { name: 'battles-browse', by } : { name: 'battles-browse' }; }
    if (!c) { const section = params.get('section'); return section ? { name: 'battle', id: b, section } : { name: 'battle', id: b }; }
  }
  if (a === 'network' && b && !c) return { name: 'network', id: b };
  if (a === 'diagnostics' && !b) return { name: 'diagnostics' };
  if (a === 'world' && !b) {
    const focus = params.get('focus') ?? undefined;
    return { name: 'world', ...(focus ? { focus } : {}), ...(params.get('bench') === '1' ? { bench: true } : {}) };
  }
  if (a === 'chronicle') {
    if (!b) return { name: 'chronicle' };
    if (b === 'journeys' && !c) return { name: 'chronicle-journeys' };
    if (b === 'compare' && !c) {
      const x = params.get('a') ?? undefined; const y = params.get('b') ?? undefined;
      return { name: 'chronicle-compare', ...(x ? { a: x } : {}), ...(y ? { b: y } : {}) };
    }
    if (b === 'event' && c && !rest.length) { const as = params.get('as'); return as ? { name: 'chronicle-event', id: c, as } : { name: 'chronicle-event', id: c }; }
    if (!c) return { name: 'chronicle-character', id: b };
  }
  if (a === 'timeline') {
    if (!b) return { name: 'timeline' };
    if (b === 'era' && c && !rest.length) return { name: 'timeline-era', id: c };
    if (b === 'event' && c && !rest.length) return { name: 'timeline-event', id: c };
    if (b === 'lesson' && c && !rest.length) return { name: 'timeline-lesson', id: c };
    if (b === 'learn' && !c) return { name: 'timeline-learn' };
    if (b === 'explore' && !c) {
      const era = params.get('era') ?? undefined;
      const kind = params.get('kind');
      const id = params.get('id');
      const entity = kind && id && isKind(kind) ? { kind, id } : undefined;
      return { name: 'timeline-explore', ...(era ? { era } : {}), ...(entity ? { entity } : {}) };
    }
    if (b === 'connections' && !c) {
      const kind = params.get('kind');
      const id = params.get('id');
      if (kind && id && isKind(kind)) return { name: 'timeline-connections', focus: { kind, id } };
      if (!kind && !id) return { name: 'timeline-connections' };
    }
  }
  if (a === 'settings' && !b) return { name: 'settings' };
  if (a === 'account') {
    if (!b) return { name: 'account' };
    if (!c && (ACCOUNT_PAGES as readonly string[]).includes(b)) return { name: `account-${b as AccountPage}` };
  }
  if (a === 'manga') {
    if (!b) return { name: 'manga' };
    if (b === 'browse' && !c) {
      const part = params.get('part');
      const out: MangaBrowseParams = {};
      if (part === 'part-1' || part === 'part-2') out.part = part;
      for (const k of ['arc', 'text', 'character', 'location'] as const) { const v = params.get(k); if (v) out[k] = v; }
      return Object.keys(out).length ? { name: 'manga-browse', params: out } : { name: 'manga-browse' };
    }
    if (b === 'finder' && !c) { const q = params.get('q'); return q ? { name: 'manga-finder', q } : { name: 'manga-finder' }; }
    if (b === 'arc' && c && !rest.length) return { name: 'manga-arc', id: c };
    if (b === 'chapter' && c && !rest.length && /^\d{1,3}$/.test(c)) {
      const n = Number(c);
      const moment = params.get('moment');
      if (n >= 1 && n <= 700) return { name: 'manga-chapter', n, ...(moment && /^[a-z0-9-]+$/.test(moment) ? { moment } : {}) };
    }
  }
  if (a === 'mysteries') {
    if (!b) return { name: 'mysteries' };
    if (!c) return { name: 'mystery', id: b };
  }
  if (a === 'assistant' && !b) return { name: 'assistant' };
  if (a === 'academy') {
    if (!b) return { name: 'academy' };
    if (b === 'quiz' && !c) {
      const session = params.get('session');
      return { name: 'academy-quiz', category: params.get('category') || 'mixed', ...(session ? { session } : {}) };
    }
    if (b === 'identity' && !c) return { name: 'academy-identity' };
    if (b === 'trial' && c && !rest.length) return { name: 'academy-trial', id: c };
  }
  if (a === 'intel') {
    if (!b) return { name: 'intel' };
    if (b === 'play' && c && !rest.length) { const d = params.get('d'); return d ? { name: 'intel-play', id: c, d } : { name: 'intel-play', id: c }; }
    if (b === 'hq' && !c) return { name: 'intel-hq' };
    if (b === 'desk' && !c) return { name: 'intel-desk' };
    if (b !== 'play' && c && !rest.length && isIntelView(c)) {
      const focus = c === 'map' ? params.get('focus') : null;
      const compare = c === 'analysis' ? params.get('compare') : null;
      const tab = c === 'analysis' ? params.get('tab') : null;
      return { name: 'intel-case', caseId: b, view: c, ...(focus ? { focus } : {}), ...(compare ? { compare } : {}), ...(tab ? { tab } : {}) };
    }
    if (b !== 'play' && c === 'evidence' && rest.length === 1) return { name: 'intel-evidence', caseId: b, id: rest[0]! };
    if (b !== 'play' && c === 'interview' && rest.length === 1) return { name: 'intel-interview', caseId: b, person: rest[0]! };
  }
  if (a === 'journal') {
    if (!b) return { name: 'journal' };
    if (!c) {
      if (b === 'library') {
        const tag = params.get('tag'); const collection = params.get('collection');
        return { name: 'journal-library', ...(tag ? { tag } : {}), ...(collection ? { collection } : {}) };
      }
      if (b === 'collections') return { name: 'journal-collections' };
      if (b === 'investigations') return { name: 'journal-investigations' };
      if (b === 'studio') return { name: 'journal-studio' };
      if (b === 'dispatches') { const type = params.get('type'); return type ? { name: 'journal-dispatches', type } : { name: 'journal-dispatches' }; }
      if (b === 'backup') return { name: 'journal-backup' };
      if (b === 'search') return { name: 'journal-search' };
      if (b === 'save') { const kind = params.get('kind'); const id = params.get('id'); if (kind && id) return { name: 'journal-save', kind, id }; }
    }
    if (c && !rest.length) {
      if (b === 'collection') return { name: 'journal-collection', id: c };
      if (b === 'investigation') return { name: 'journal-investigation', id: c };
      if (b === 'doc') return { name: 'journal-doc', id: c };
      if (b === 'export') { const type = params.get('type'); return type ? { name: 'journal-export', id: c, type } : { name: 'journal-export', id: c }; }
      if (b === 'versions') return { name: 'journal-versions', id: c };
      if (b === 'reference') return { name: 'journal-reference', id: c };
    }
  }
  return { name: 'not-found', path: pathPart };
}

/** Route → `#/…` href. */
export function formatRoute(route: Route): string {
  switch (route.name) {
    case 'home': return '#/';
    case 'universe': return '#/universe';
    case 'boruto': return formatBorutoPage(route.page);
    case 'news': return route.id ? `#/news/${encodeURIComponent(route.id)}` : '#/news';
    case 'soundtracks': return route.collection ? `#/soundtracks/${encodeURIComponent(route.collection)}` : '#/soundtracks';
    case 'discover': return route.category ? `#/discover?category=${route.category}` : '#/discover';
    case 'archives': return `#/archives/${route.section}`;
    case 'record': return `#/record/${route.ref.kind}/${encodeURIComponent(route.ref.id)}`;
    case 'settings': return '#/settings';
    case 'account': return '#/account';
    case 'account-sign-in': case 'account-sign-up': case 'account-verify': case 'account-forgot':
    case 'account-reset': case 'account-settings': case 'account-delete':
      return `#/account/${route.name.slice('account-'.length)}`;
    case 'manga': return '#/manga';
    case 'manga-browse': {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(route.params ?? {})) if (v) q.set(k, v);
      const qs = q.toString();
      return qs ? `#/manga/browse?${qs}` : '#/manga/browse';
    }
    case 'manga-finder': return route.q ? `#/manga/finder?q=${encodeURIComponent(route.q)}` : '#/manga/finder';
    case 'manga-arc': return `#/manga/arc/${encodeURIComponent(route.id)}`;
    case 'manga-chapter': return '#/manga/chapter/' + route.n + (route.moment ? '?moment=' + encodeURIComponent(route.moment) : '');
    case 'mysteries': return '#/mysteries';
    case 'mystery': return `#/mysteries/${encodeURIComponent(route.id)}`;
    case 'assistant': return '#/assistant';
    case 'academy': return '#/academy';
    case 'academy-quiz': return `#/academy/quiz?category=${encodeURIComponent(route.category)}${route.session ? `&session=${encodeURIComponent(route.session)}` : ''}`;
    case 'academy-identity': return '#/academy/identity';
    case 'academy-trial': return `#/academy/trial/${encodeURIComponent(route.id)}`;
    case 'intel': return '#/intel';
    case 'intel-play': return `#/intel/play/${encodeURIComponent(route.id)}${route.d ? `?d=${route.d}` : ''}`;
    case 'intel-hq': return '#/intel/hq';
    case 'journal': return '#/journal';
    case 'journal-library': {
      const q = new URLSearchParams();
      if (route.tag) q.set('tag', route.tag);
      if (route.collection) q.set('collection', route.collection);
      return `#/journal/library${q.toString() ? `?${q}` : ''}`;
    }
    case 'journal-collections': return '#/journal/collections';
    case 'journal-collection': return `#/journal/collection/${encodeURIComponent(route.id)}`;
    case 'journal-investigations': return '#/journal/investigations';
    case 'journal-investigation': return `#/journal/investigation/${encodeURIComponent(route.id)}`;
    case 'journal-studio': return '#/journal/studio';
    case 'journal-doc': return `#/journal/doc/${encodeURIComponent(route.id)}`;
    case 'journal-dispatches': return `#/journal/dispatches${route.type ? `?type=${encodeURIComponent(route.type)}` : ''}`;
    case 'journal-export': return `#/journal/export/${encodeURIComponent(route.id)}${route.type ? `?type=${encodeURIComponent(route.type)}` : ''}`;
    case 'journal-backup': return '#/journal/backup';
    case 'journal-versions': return `#/journal/versions/${encodeURIComponent(route.id)}`;
    case 'journal-save': return `#/journal/save?kind=${encodeURIComponent(route.kind)}&id=${encodeURIComponent(route.id)}`;
    case 'journal-reference': return `#/journal/reference/${encodeURIComponent(route.id)}`;
    case 'journal-search': return '#/journal/search';
    case 'intel-desk': return '#/intel/desk';
    case 'intel-case': {
      const q = new URLSearchParams();
      if (route.focus) q.set('focus', route.focus);
      if (route.compare) q.set('compare', route.compare);
      if (route.tab) q.set('tab', route.tab);
      const qs = q.toString();
      return `#/intel/${encodeURIComponent(route.caseId)}/${route.view}${qs ? `?${qs}` : ''}`;
    }
    case 'intel-evidence': return `#/intel/${encodeURIComponent(route.caseId)}/evidence/${encodeURIComponent(route.id)}`;
    case 'intel-interview': return `#/intel/${encodeURIComponent(route.caseId)}/interview/${encodeURIComponent(route.person)}`;
    case 'appearances': return '#/appearances';
    case 'battles': return '#/battles';
    case 'battles-catalogue': {
      const q = new URLSearchParams();
      for (const k of BATTLE_CATALOGUE_KEYS) { const v = route.params[k]; if (v) q.set(k, v); }
      const qs = q.toString();
      return qs ? `#/battles/catalogue?${qs}` : '#/battles/catalogue';
    }
    case 'battles-browse': return route.by ? `#/battles/browse?by=${encodeURIComponent(route.by)}` : '#/battles/browse';
    case 'battle': return `#/battles/${encodeURIComponent(route.id)}${route.section ? `?section=${encodeURIComponent(route.section)}` : ''}`;
    case 'network': return `#/network/${encodeURIComponent(route.id)}`;
    case 'diagnostics': return '#/diagnostics';
    case 'world': {
      const q = new URLSearchParams();
      if (route.focus) q.set('focus', route.focus);
      if (route.bench) q.set('bench', '1');
      const qs = q.toString();
      return qs ? `#/world?${qs}` : '#/world';
    }
    case 'chronicle': return '#/chronicle';
    case 'chronicle-journeys': return '#/chronicle/journeys';
    case 'chronicle-compare': {
      const q = new URLSearchParams();
      if (route.a) q.set('a', route.a);
      if (route.b) q.set('b', route.b);
      const qs = q.toString();
      return qs ? `#/chronicle/compare?${qs}` : '#/chronicle/compare';
    }
    case 'chronicle-character': return `#/chronicle/${encodeURIComponent(route.id)}`;
    case 'chronicle-event': return `#/chronicle/event/${encodeURIComponent(route.id)}${route.as ? `?as=${encodeURIComponent(route.as)}` : ''}`;
    case 'timeline': return '#/timeline';
    case 'timeline-era': return `#/timeline/era/${encodeURIComponent(route.id)}`;
    case 'timeline-event': return `#/timeline/event/${encodeURIComponent(route.id)}`;
    case 'timeline-learn': return '#/timeline/learn';
    case 'timeline-lesson': return `#/timeline/lesson/${encodeURIComponent(route.id)}`;
    case 'timeline-explore': {
      const q = new URLSearchParams();
      if (route.era) q.set('era', route.era);
      if (route.entity) { q.set('kind', route.entity.kind); q.set('id', route.entity.id); }
      const qs = q.toString();
      return qs ? `#/timeline/explore?${qs}` : '#/timeline/explore';
    }
    case 'timeline-connections': return route.focus ? `#/timeline/connections?kind=${route.focus.kind}&id=${encodeURIComponent(route.focus.id)}` : '#/timeline/connections';
    case 'not-found': return `#${route.path}`;
  }
}

/** Where a record opens. History lives in the Living Timeline, as on mobile (`hrefFor`). */
export function recordRoute(ref: EntityRef): Route {
  if (ref.kind === 'event') return { name: 'timeline-event', id: ref.id };
  if (ref.kind === 'era') return { name: 'timeline-era', id: ref.id };
  return { name: 'record', ref };
}

/** Which archive section lists a kind of record (for breadcrumbs and "back to list"). */
export function sectionForKind(kind: EntityKind): ArchiveSection {
  switch (kind) {
    case 'character': return 'characters';
    case 'jutsu': return 'jutsu';
    case 'clan':
    case 'organization': return 'clans';
    default: return 'history';
  }
}

/**
 * The mobile-style path a desktop route corresponds to. The shared feature
 * registry (features/directory) knows features by those paths, so desktop
 * visits feed the same "recently opened" history without a second registry.
 */
export function registryPathFor(route: Route): string | undefined {
  switch (route.name) {
    case 'record': {
      const { kind, id } = route.ref;
      if (kind === 'character') return `/characters/${id}`;
      if (kind === 'jutsu') return `/jutsu/${id}`;
      if (kind === 'event') return `/timeline/event/${id}`;
      if (kind === 'era') return `/timeline/era/${id}`;
      return `/archive/${kind}/${id}`;
    }
    case 'settings': return '/profile';
    case 'appearances': return '/appearances';
    case 'news': return '/news';
    case 'discover': return '/discover';
    case 'soundtracks': return '/soundtracks';
    case 'manga': case 'manga-browse': case 'manga-finder': case 'manga-arc': case 'manga-chapter':
    case 'mysteries': case 'mystery': case 'assistant': case 'academy': case 'academy-quiz': case 'academy-identity':
    case 'academy-trial': case 'intel': case 'intel-play':
    case 'intel-hq': case 'intel-desk': case 'intel-case': case 'intel-evidence': case 'intel-interview':
    case 'journal': case 'journal-library': case 'journal-collections': case 'journal-collection': case 'journal-investigations':
    case 'journal-investigation': case 'journal-studio': case 'journal-doc': case 'journal-dispatches': case 'journal-export':
    case 'journal-backup': case 'journal-versions': case 'journal-save': case 'journal-reference': case 'journal-search':
    case 'timeline': case 'timeline-era': case 'timeline-event': case 'timeline-explore': case 'timeline-connections':
    case 'timeline-learn': case 'timeline-lesson':
    case 'network': case 'world': case 'diagnostics':
    case 'battles': case 'battles-catalogue': case 'battles-browse': case 'battle':
    case 'chronicle': case 'chronicle-journeys': case 'chronicle-compare': case 'chronicle-character': case 'chronicle-event':
      // These desktop paths are the mobile paths.
      return formatRoute(route).slice(1).split('?')[0];
    default: return undefined;
  }
}
