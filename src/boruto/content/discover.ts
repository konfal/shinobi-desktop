import { borutoEntry } from './catalogue.ts';
import { HERO_IDS } from './featured.ts';
import { connections, openEntry } from './repository.ts';
import type { BorutoEntry, BorutoKind } from './schema.ts';
import type { BorutoProgress } from './spoilers.ts';

/**
 * Home's "Discover Something New": a few curated subjects a day, chosen from
 * an editorial pool rather than the whole catalogue, so Home introduces things
 * instead of repeating Explore's index.
 *
 * Everything shown is catalogue text (name, tagline, a link's own note): no
 * description is written here. Selection is pure and deterministic: the same
 * day, progress and history always give the same cards, so the section never
 * reshuffles on a re-render. It rotates once a day, prefers what the reader
 * has not opened yet, and spreads its picks across kinds of subject.
 */

/**
 * The editorial pool, by family. Every id must be a catalogue entry with
 * artwork (discover.test.ts checks both). Locked entries are simply skipped
 * for a reader who has not reached them, so spoilers never appear.
 */
export const DISCOVER_POOL = {
  person: ['mitsuki', 'sasuke-uchiha', 'himawari-uzumaki', 'shikadai-nara', 'momoshiki-otsutsuki', 'jigen', 'isshiki-otsutsuki', 'code', 'eida', 'jura', 'kurama'],
  power: ['karma', 'jogan', 'scientific-ninja-tools', 'vanishing-rasengan', 'baryon-mode', 'daikokuten', 'claw-marks', 'eida-charm', 'rasengan-uzuhiko', 'himawari-jinchuriki', 'ohirume'],
  group: ['kara', 'otsutsuki-clan', 'uchiha-clan', 'hyuga-clan', 'team-7', 'ino-shika-cho', 'team-shinki', 'otsutsuki-cult', 'shinju'],
  world: ['konoha', 'hokage-monument', 'sunagakure', 'kirigakure', 'land-of-fire'],
  story: ['flash-forward', 'chunin-exams', 'momoshiki-attack', 'kawaki-arrives', 'jigens-assault', 'battle-with-isshiki', 'omnipotence', 'borutos-return', 'himawari-and-kurama', 'battle-for-suna'],
  relic: ['sasukes-forehead-protector', 'ninja-tool-gauntlet', 'chakra-fruit', 'divine-tree'],
} as const;

export type DiscoverFamily = keyof typeof DISCOVER_POOL;
const FAMILIES = Object.keys(DISCOVER_POOL) as DiscoverFamily[];

/** The spotlight a card is labelled with: what kind of thing the reader is being introduced to. */
export const SPOTLIGHT: Record<BorutoKind, string> = {
  character: 'Character Spotlight',
  ability: 'Power Spotlight',
  clan: 'Clan Spotlight',
  organization: 'Organisation Spotlight',
  team: 'Team Spotlight',
  village: 'World Spotlight',
  location: 'World Spotlight',
  event: 'Story Spotlight',
  era: 'Story Spotlight',
  artifact: 'Artifact Spotlight',
};

export interface Discovery {
  entry: BorutoEntry;
  /** Set when the pick follows from something the reader opened. */
  via?: { entry: BorutoEntry; note: string };
}

export interface DiscoverInput {
  progress: BorutoProgress;
  /** Ids the reader has opened, newest first (the store's history). */
  history: readonly string[];
  /** Days since the epoch, local time: the rotation key. */
  day: number;
}

/** Today's rotation key, in the reader's local time. */
export function dayIndex(now: number = Date.now()): number {
  const offset = new Date(now).getTimezoneOffset() * 60_000;
  return Math.floor((now - offset) / 86_400_000);
}

/** A small seeded generator (mulberry32): the same seed always gives the same order. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const HERO = new Set<string>(HERO_IDS);
const IN_POOL = new Set<string>(Object.values(DISCOVER_POOL).flat());

/**
 * Today's discoveries: `count` subjects from different families, the first
 * being the lead card. Unopened subjects come first; once the reader has
 * opened everything in a family it still offers something, so the section
 * never empties. The heroes are never repeated here.
 */
export function discoveries({ progress, history, day }: DiscoverInput, count = 3): Discovery[] {
  const seen = new Set(history);
  const rand = seeded(day * 2654435761);
  const families = shuffle(FAMILIES, rand);
  const out: Discovery[] = [];
  for (const family of families) {
    if (out.length >= count) break;
    const open = shuffle(DISCOVER_POOL[family], rand)
      .map((id) => openEntry(id, progress))
      .filter((e): e is BorutoEntry => !!e && !HERO.has(e.id));
    const pick = open.find((e) => !seen.has(e.id)) ?? open[0];
    if (!pick) continue;
    out.push({ entry: pick });
  }
  return out;
}

/**
 * A thread from the reader's own exploration: something connected to an entry
 * they opened recently that they have not opened themselves. The connection
 * and its note come from the catalogue's links, filtered by spoiler progress
 * (`connections` hides a link or entry the reader has not reached).
 * Returns undefined with no history, or when nothing new is linked.
 */
export function threadFromHistory({ progress, history, day }: DiscoverInput, exclude: readonly string[] = []): Discovery | undefined {
  const seen = new Set(history);
  const skip = new Set([...exclude, ...HERO_IDS]);
  // Only the last few visits: a thread should follow what the reader is doing now.
  for (const id of history.slice(0, 5)) {
    const from = openEntry(id, progress);
    if (!from || from.kind === 'era') continue;
    const links = connections(from, progress)
      .filter((l) => l.entry.kind !== 'era' && !seen.has(l.entry.id) && !skip.has(l.entry.id))
      // Curated subjects and major entries make better introductions than minor cross-references.
      .sort((a, b) => rank(b.entry) - rank(a.entry));
    if (!links.length) continue;
    const best = links.filter((l) => rank(l.entry) === rank(links[0]!.entry));
    const link = best[day % best.length]!;
    return { entry: link.entry, via: { entry: from, note: link.note } };
  }
  return undefined;
}

function rank(e: BorutoEntry): number {
  return (IN_POOL.has(e.id) ? 2 : 0) + (e.importance === 'major' ? 2 : e.importance === 'supporting' ? 1 : 0);
}

/** The most cards the section ever shows (collapsed it shows the first two). */
export const DISCOVER_MAX = 4;

/**
 * The whole section, in display order: today's first pick, then a thread
 * from the reader's history when there is one, then the rest of the picks.
 * The order is fixed for the day whatever `count` is, so showing more cards
 * only adds to the end and never changes the cards already on screen.
 */
export function discoverSection(input: DiscoverInput, count = 2): Discovery[] {
  const picks = discoveries(input, DISCOVER_MAX);
  const thread = threadFromHistory(input, picks.map((p) => p.entry.id));
  const ordered = thread && picks.length ? [picks[0]!, thread, ...picks.slice(1)] : picks;
  return ordered.slice(0, count);
}

/** Recently opened entries the reader may still see, newest first, without duplicates. */
export function recentEntries(history: readonly { id: string }[], progress: BorutoProgress, limit = 8): BorutoEntry[] {
  const out: BorutoEntry[] = [];
  const ids = new Set<string>();
  for (const v of history) {
    if (ids.has(v.id)) continue;
    const e = openEntry(v.id, progress);
    if (!e) continue;
    ids.add(v.id);
    out.push(e);
    if (out.length >= limit) break;
  }
  return out;
}

/** For tests and tools: every pool id resolves. */
export const poolEntries = (): (BorutoEntry | undefined)[] => [...IN_POOL].map((id) => borutoEntry(id));
