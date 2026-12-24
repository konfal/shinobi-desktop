/**
 * The Boruto universe's desktop routes: the same paths as the phone
 * (src/boruto/navigation.ts → `/boruto/...`), so both apps describe the same
 * place the same way. Pure and tested (routes.test.ts).
 *
 * Every Boruto screen is one `{ name: 'boruto', page }` route; `page` says
 * which screen and carries its parameters.
 */

export const BORUTO_ARCHIVES = ['characters', 'clans', 'organizations', 'abilities', 'places', 'teams', 'artifacts'] as const;
export type BorutoArchive = (typeof BORUTO_ARCHIVES)[number];

export const BORUTO_WORLD_SECTIONS = ['atlas', 'timeline', 'factions', 'history'] as const;
export type BorutoWorldSection = (typeof BORUTO_WORLD_SECTIONS)[number];

export type BorutoPage =
  | { screen: 'home' }
  | { screen: 'explore' }
  | { screen: 'archive'; category: string; type?: string; placeKind?: 'village' | 'location'; q?: string }
  | { screen: 'abilities'; type?: string }
  | { screen: 'powers'; id?: string }
  | { screen: 'chronicle'; era?: string; q?: string }
  | { screen: 'world'; section?: BorutoWorldSection }
  | { screen: 'atlas'; focus?: string }
  | { screen: 'network'; id: string }
  | { screen: 'entry'; id: string }
  | { screen: 'chapters'; series?: 'manga' | 'tbv' }
  | { screen: 'chapter'; id: string }
  | { screen: 'search'; q?: string }
  | { screen: 'soundtracks'; collection?: string }
  | { screen: 'profile' }
  | { screen: 'spoilers' };

export type BorutoScreen = BorutoPage['screen'];

const isWorldSection = (s: string): s is BorutoWorldSection => (BORUTO_WORLD_SECTIONS as readonly string[]).includes(s);

/** `/boruto/<parts>` → page, or undefined for a path that is not a Boruto screen. `parts` excludes `boruto`. */
export function parseBorutoPage(parts: readonly string[], params: URLSearchParams): BorutoPage | undefined {
  const [b, c, ...rest] = parts;
  const get = (k: string) => params.get(k)?.trim() || undefined;
  if (rest.length) return undefined;
  if (!b) return { screen: 'home' };
  if (c === undefined) {
    switch (b) {
      case 'explore': return { screen: 'explore' };
      case 'abilities': { const type = get('type'); return type ? { screen: 'abilities', type } : { screen: 'abilities' }; }
      case 'powers': { const id = get('id'); return id ? { screen: 'powers', id } : { screen: 'powers' }; }
      case 'chronicle': {
        const era = get('era'); const q = get('q');
        return { screen: 'chronicle', ...(era ? { era } : {}), ...(q ? { q } : {}) };
      }
      case 'world': { const s = get('section'); return s && isWorldSection(s) ? { screen: 'world', section: s } : { screen: 'world' }; }
      case 'atlas': { const focus = get('focus'); return focus ? { screen: 'atlas', focus } : { screen: 'atlas' }; }
      case 'chapters': { const s = get('series'); return s === 'manga' || s === 'tbv' ? { screen: 'chapters', series: s } : { screen: 'chapters' }; }
      case 'search': { const q = get('q'); return q ? { screen: 'search', q } : { screen: 'search' }; }
      case 'soundtracks': return { screen: 'soundtracks' };
      case 'profile': return { screen: 'profile' };
      case 'spoilers': return { screen: 'spoilers' };
      default: return undefined;
    }
  }
  switch (b) {
    case 'archive': {
      const type = get('type'); const q = get('q'); const pk = get('placeKind');
      return {
        screen: 'archive', category: c,
        ...(type ? { type } : {}), ...(pk === 'village' || pk === 'location' ? { placeKind: pk } : {}), ...(q ? { q } : {}),
      };
    }
    case 'entry': return { screen: 'entry', id: c };
    case 'network': return { screen: 'network', id: c };
    case 'soundtracks': return { screen: 'soundtracks', collection: c };
    case 'chapter': return { screen: 'chapter', id: c };
    default: return undefined;
  }
}

/** Page → `#/boruto/…` href. */
export function formatBorutoPage(page: BorutoPage): string {
  const qs = (o: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(o)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `?${s}` : '';
  };
  const id = (s: string) => encodeURIComponent(s);
  switch (page.screen) {
    case 'home': return '#/boruto';
    case 'explore': return '#/boruto/explore';
    case 'archive': return `#/boruto/archive/${id(page.category)}${qs({ type: page.type, placeKind: page.placeKind, q: page.q })}`;
    case 'abilities': return `#/boruto/abilities${qs({ type: page.type })}`;
    case 'powers': return `#/boruto/powers${qs({ id: page.id })}`;
    case 'chronicle': return `#/boruto/chronicle${qs({ era: page.era, q: page.q })}`;
    case 'world': return `#/boruto/world${qs({ section: page.section })}`;
    case 'atlas': return `#/boruto/atlas${qs({ focus: page.focus })}`;
    case 'network': return `#/boruto/network/${id(page.id)}`;
    case 'entry': return `#/boruto/entry/${id(page.id)}`;
    case 'chapters': return `#/boruto/chapters${qs({ series: page.series })}`;
    case 'chapter': return `#/boruto/chapter/${id(page.id)}`;
    case 'search': return `#/boruto/search${qs({ q: page.q })}`;
    case 'soundtracks': return page.collection ? `#/boruto/soundtracks/${id(page.collection)}` : '#/boruto/soundtracks';
    case 'profile': return '#/boruto/profile';
    case 'spoilers': return '#/boruto/spoilers';
  }
}
