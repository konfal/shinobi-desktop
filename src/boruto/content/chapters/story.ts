import { borutoEntry } from '../catalogue.ts';
import { isVisible } from '../repository.ts';
import type { BorutoEntry, BorutoKind } from '../schema.ts';
import { isBorutoRevealed, type BorutoProgress } from '../spoilers.ts';

import { citationsOf } from './citations.ts';
import { editorialData } from './editorial.generated.ts';
import { chapterArtRecordId, chapterAssetId } from './chapterArt.ts';
import {
  ROLES_FOR, type ChapterEditorial, type EditorialFile, type EditorialSource, type Evidence, type ImageSlot, type LinkRole, type MomentFrame, type MomentType,
} from './editorial.ts';
import { arcLabel, arcOf, chapterOf, isChapterReached, refEnd, SERIES, type BorutoChapter, type ChapterSeries } from './index.ts';

/**
 * Read side of a Boruto chapter page: everything a reader may see about one
 * chapter, assembled from the chapter index, the editorial layer
 * (editorial.json) and the citations other records make, and filtered by the
 * Boruto spoiler engine. Screens render what this returns and decide
 * nothing about spoilers themselves.
 *
 * Rules:
 *  - The chapter is its own reveal point on its own series' track: no
 *    overview, link or context line shows before the reader has read it.
 *  - Every linked entity must also be open to the reader (its own gate), and
 *    a link or "what follows" line with its own gate waits for that too.
 *    Hidden items are counted, never named.
 *  - Readers see verified and published editorial records only; development
 *    builds pass `includeResearched` to check researched ones on a device.
 */

let file: EditorialFile = editorialData;
let byId = new Map(file.chapters.map((c) => [c.id, c]));

/** Admin / test hook: replace the editorial layer (e.g. with a dashboard preview). */
export function setEditorialData(next: EditorialFile) {
  file = next;
  byId = new Map(file.chapters.map((c) => [c.id, c]));
}

export const editorialRecord = (id: string): ChapterEditorial | undefined => byId.get(id);
export const allEditorial = (): readonly ChapterEditorial[] => file.chapters;

export interface ReadOptions { includeResearched?: boolean }

const shownStatus = (r: ChapterEditorial, o: ReadOptions) =>
  r.status === 'verified' || r.status === 'published' || (o.includeResearched === true && r.status === 'researched');

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

export interface ChapterOverview {
  summary: string;
  more: string[];
  developments: string[];
  significance?: string;
  before?: string;
  /** "What follows" lines the reader has reached; the rest are counted. */
  after: string[];
  afterHidden: number;
  sources: EditorialSource[];
}

export function overviewOf(c: BorutoChapter, p: BorutoProgress, o: ReadOptions = {}): ChapterOverview | null {
  if (!isChapterReached(c.series, c.number, p)) return null;
  const r = byId.get(c.id);
  if (!r || !shownStatus(r, o)) return null;
  const after: string[] = [];
  let afterHidden = 0;
  for (const l of r.context?.after ?? []) if (isBorutoRevealed(l.gate, p)) after.push(l.text); else afterHidden++;
  return {
    summary: r.summary, more: r.more ?? [], developments: r.developments, significance: r.significance,
    before: r.context?.before, after, afterHidden, sources: r.sources,
  };
}

/* ------------------------------------------------------------------ */
/* The story                                                           */
/* ------------------------------------------------------------------ */

export const MOMENT_TYPE_LABEL: Record<MomentType, string> = {
  opening: 'Opening', introduction: 'Introduction', encounter: 'Encounter', conversation: 'Conversation', decision: 'Decision',
  conflict: 'Conflict', action: 'Action', tactics: 'Tactics', revelation: 'Revelation', 'turning-point': 'Turning point',
  consequence: 'Consequence', resolution: 'Resolution', closing: 'Closing',
};

export const FRAME_LABEL: Record<MomentFrame, string> = {
  present: 'Present', 'flash-forward': 'Flash-forward', flashback: 'Flashback', parallel: 'Meanwhile',
};

/** The reader-facing names of the evidence classes, as on Battle Intelligence. */
export const EVIDENCE_LABEL: Record<Evidence, string> = {
  explicit: 'Shown in the chapter', supported: 'Follows from the chapter', interpretation: 'Interpretation',
};

export interface MomentLinkView { entry: BorutoEntry; role: LinkRole; label: string }

export type MomentVisualView =
  | { kind: 'image'; assetId: string; recordId: string; slot: ImageSlot }
  | { kind: 'diagram'; key: string; title: string; diagram: 'chain'; steps: { label: string; text: string }[] }
  | { kind: 'diagram'; key: string; title: string; diagram: 'structure'; frames: { index: number; title: string; frame: MomentFrame }[] };

export interface MomentView {
  /** Stable: `<chapter>:<key>`. */
  id: string;
  key: string;
  /** 1-based position in the chapter. */
  index: number;
  title: string;
  type: MomentType;
  typeLabel: string;
  frame: MomentFrame;
  scene?: string;
  chronology?: string;
  essential: string[];
  context: string[];
  contextOpen: boolean;
  deeper: { text: string; evidence: Evidence; label: string }[];
  /** "Look closer" points that open further on, counted, never shown. */
  deeperHidden: number;
  links: MomentLinkView[];
  linksHidden: number;
  visuals: MomentVisualView[];
}

export interface ChapterStory {
  intro?: { text: string; people: BorutoEntry[] };
  moments: MomentView[];
}

/**
 * The chapter told as a story: its introduction and its moments, in the order
 * the manga shows them, for a reader at `p`. Null when the chapter is not
 * reached, has no shown record, or has no moments (the page then keeps the
 * overview). Within a reached chapter every moment shows; what can still be
 * hidden is a later-gated "look closer" point, link or picture, and those are
 * counted, never named.
 *
 * Pictures are returned as slots; the screen asks the image registry whether
 * the slot's picture exists (the registry is not imported here so that Node
 * scripts can use this module).
 */
export function storyOf(c: BorutoChapter, p: BorutoProgress, o: ReadOptions = {}): ChapterStory | null {
  if (!isChapterReached(c.series, c.number, p)) return null;
  const r = byId.get(c.id);
  if (!r || !shownStatus(r, o) || (r.storyDraft && !o.includeResearched) || !r.moments?.length) return null;
  const moments = r.moments;

  const people = (r.intro?.people ?? []).map((id) => borutoEntry(id)).filter((e): e is BorutoEntry => !!e && isVisible(e, p));
  const views = moments.map((m, i): MomentView => {
    const frame = m.frame ?? 'present';
    const deeper = (m.deeper ?? []).filter((d) => isBorutoRevealed(d.gate, p));
    const links: MomentLinkView[] = [];
    let linksHidden = 0;
    for (const l of m.links ?? []) {
      const entry = borutoEntry(l.id);
      if (!entry || !ROLES_FOR[entry.kind].includes(l.role)) continue;
      if (!isVisible(entry, p) || !isBorutoRevealed(l.gate, p)) { linksHidden++; continue; }
      links.push({ entry, role: l.role, label: roleLabel(l.role, entry.kind) });
    }
    const visuals: MomentVisualView[] = [];
    for (const v of m.visuals ?? []) {
      if (!isBorutoRevealed(v.gate, p)) continue;
      if (v.kind === 'image') {
        visuals.push({ kind: 'image', assetId: chapterAssetId(c.id, v.key), recordId: chapterArtRecordId(c.id, v.key), slot: v });
      } else if (v.diagram === 'chain' && v.steps?.length) {
        visuals.push({ kind: 'diagram', key: v.key, title: v.title, diagram: 'chain', steps: v.steps });
      } else if (v.diagram === 'structure') {
        visuals.push({ kind: 'diagram', key: v.key, title: v.title, diagram: 'structure', frames: moments.map((x, j) => ({ index: j + 1, title: x.title, frame: x.frame ?? 'present' })) });
      }
    }
    return {
      id: `${c.id}:${m.key}`, key: m.key, index: i + 1, title: m.title, type: m.type, typeLabel: MOMENT_TYPE_LABEL[m.type], frame,
      scene: m.scene, chronology: m.chronology, essential: m.essential, context: m.context ?? [], contextOpen: m.contextOpen === true,
      deeper: deeper.map((d) => ({ text: d.text, evidence: d.evidence, label: EVIDENCE_LABEL[d.evidence] })),
      deeperHidden: (m.deeper?.length ?? 0) - deeper.length,
      links, linksHidden, visuals,
    };
  });
  return { intro: r.intro ? { text: r.intro.text, people } : undefined, moments: views };
}

/* ------------------------------------------------------------------ */
/* Explore this chapter                                                */
/* ------------------------------------------------------------------ */

export type ExploreGroupKey = 'people' | 'abilities' | 'groups' | 'places' | 'events';

export const GROUP_OF: Record<BorutoKind, ExploreGroupKey | null> = {
  character: 'people', ability: 'abilities', artifact: 'abilities', clan: 'groups', organization: 'groups', team: 'groups',
  village: 'places', location: 'places', event: 'events', era: null,
};

export const GROUP_LABEL: Record<ExploreGroupKey, string> = {
  people: 'People', abilities: 'Abilities and tools', groups: 'Clans, teams and organizations', places: 'Places', events: 'Events',
};

const GROUP_ORDER: readonly ExploreGroupKey[] = ['people', 'abilities', 'events', 'groups', 'places'];

/** How each relationship reads on the page. Depends on the entity's kind where the words differ. */
export function roleLabel(role: LinkRole, kind: BorutoKind): string {
  switch (role) {
    case 'central': return 'At the centre';
    case 'introduced': return kind === 'character' ? 'First appearance' : 'First shown';
    case 'appears': return 'Appears';
    case 'mentioned': return 'Mentioned';
    case 'used': return 'Used';
    case 'explained': return 'Explained';
    case 'begins': return 'Begins here';
    case 'continues': return 'Continues';
    case 'turning-point': return 'Turning point';
    case 'concludes': return 'Concludes here';
  }
}

export interface ExploreItem {
  entry: BorutoEntry;
  /** Set when an editor stated the relationship. */
  role?: LinkRole;
  /** Why the entity is here. */
  note: string;
  /** Where the note came from: this chapter's own write-up, or a record that cites the chapter. */
  from: 'chapter' | 'citation';
  /** A citation that covers several chapters: the stretch it covers, and where this chapter falls in it. */
  span?: { from: number; to: number; at: 'first' | 'middle' | 'last' };
  /** How much room the item gets: the chapter's central figures lead. */
  weight: 'feature' | 'row' | 'mention';
  /** The story moments (1-based) that link this record, when the chapter is told as a story. */
  moments?: number[];
}

export interface ExploreGroup { key: ExploreGroupKey; label: string; items: ExploreItem[] }

const ROLE_RANK: Record<LinkRole, number> = {
  central: 0, 'turning-point': 0, begins: 1, concludes: 1, introduced: 1, explained: 2, used: 2, continues: 3, appears: 3, mentioned: 4,
};

function weightOf(role: LinkRole | undefined, group: ExploreGroupKey): ExploreItem['weight'] {
  if (role === 'mentioned') return 'mention';
  if (group === 'people' && (role === 'central' || role === 'introduced')) return 'feature';
  return 'row';
}

/**
 * The entities connected to a chapter, grouped for the page. Links the
 * chapter's own write-up states come first, with their relationship; then
 * every other record that cites the chapter, with the note it cites it for
 * (the narrowest citation per record). Empty groups are left out.
 */
export function exploreChapter(c: BorutoChapter, p: BorutoProgress, o: ReadOptions = {}): { groups: ExploreGroup[]; hidden: number } {
  if (!isChapterReached(c.series, c.number, p)) return { groups: [], hidden: 0 };
  const items = new Map<string, ExploreItem & { rank: number; order: number }>();
  let hidden = 0;
  let order = 0;

  const r = byId.get(c.id);
  const written = !!r && shownStatus(r, o);
  // Which moments involve each record, so Explore can point back into the story (moment links are gated like any link).
  const inMoments = new Map<string, number[]>();
  if (r && written && (!r.storyDraft || o.includeResearched)) {
    (r.moments ?? []).forEach((m, i) => {
      for (const l of m.links ?? []) if (isBorutoRevealed(l.gate, p)) inMoments.set(l.id, [...(inMoments.get(l.id) ?? []), i + 1]);
    });
  }
  if (r && written) {
    for (const l of r.links) {
      const entry = borutoEntry(l.id);
      const group = entry ? GROUP_OF[entry.kind] : null;
      if (!entry || !group || !ROLES_FOR[entry.kind].includes(l.role)) continue;
      if (!isVisible(entry, p) || !isBorutoRevealed(l.gate, p)) { hidden++; continue; }
      items.set(entry.id, { entry, role: l.role, note: l.note, from: 'chapter', weight: weightOf(l.role, group), moments: inMoments.get(entry.id), rank: ROLE_RANK[l.role], order: order++ });
    }
  }

  const cites = citationsOf(c.series, c.number, p);
  if (!written) hidden += cites.hidden;
  for (const x of cites.shown) {
    if (items.has(x.entry.id) || !GROUP_OF[x.entry.kind]) continue;
    const end = refEnd(x.ref);
    // Once the chapter has its own write-up, citations placed only by volume or across a long stretch add noise, not meaning.
    if (written && (x.ref.precision === 'volume' || end - x.ref.from > 2)) continue;
    const span = end !== x.ref.from
      ? { from: x.ref.from, to: end, at: (c.number === x.ref.from ? 'first' : c.number === end ? 'last' : 'middle') as 'first' | 'middle' | 'last' }
      : undefined;
    // citationsOf lists the narrowest citations first, so the first one per record is kept.
    items.set(x.entry.id, { entry: x.entry, note: x.ref.note, from: 'citation', span, weight: 'row', moments: inMoments.get(x.entry.id), rank: span ? 6 : 5, order: order++ });
  }

  const groups: ExploreGroup[] = [];
  for (const key of GROUP_ORDER) {
    const list = [...items.values()].filter((i) => GROUP_OF[i.entry.kind] === key).sort((a, b) => a.rank - b.rank || a.order - b.order);
    if (list.length) groups.push({ key, label: GROUP_LABEL[key], items: list.map(({ rank: _r, order: _o, ...i }) => i) });
  }
  return { groups, hidden };
}

/* ------------------------------------------------------------------ */
/* Place in the story                                                   */
/* ------------------------------------------------------------------ */

export interface ArcPlace {
  label: string;
  /** 1-based position of the chapter in its arc, and the arc's length. */
  index: number;
  length: number;
  first: BorutoChapter;
  last: BorutoChapter;
  /** The arc's name may still be hidden, in which case the label is "Arc N". */
  named: boolean;
}

export function arcPlace(c: BorutoChapter, p: BorutoProgress): ArcPlace | null {
  const a = arcOf(c);
  if (!a) return null;
  const first = chapterOf(a.series, a.range[0]);
  const last = chapterOf(a.series, a.range[1]);
  if (!first || !last) return null;
  const label = arcLabel(a, p);
  return { label, index: c.number - a.range[0] + 1, length: a.range[1] - a.range[0] + 1, first, last, named: !label.startsWith('Arc ') };
}

/* ------------------------------------------------------------------ */
/* Publication                                                         */
/* ------------------------------------------------------------------ */

export const OFFICIAL_LISTING: Record<ChapterSeries, { name: string; url: string }> = {
  manga: { name: 'VIZ Media, Boruto chapters', url: 'https://www.viz.com/shonenjump/chapters/boruto' },
  tbv: { name: 'VIZ Media, Two Blue Vortex chapters', url: 'https://www.viz.com/shonenjump/chapters/boruto-two-blue-vortex' },
};

/** The magazine a chapter first ran in. NNG 1–35 ran in Weekly Shōnen Jump; the series moved to V Jump from chapter 36. */
export function magazineOf(c: BorutoChapter): string {
  return c.series === 'tbv' || c.number >= 36 ? 'V Jump' : 'Weekly Shōnen Jump';
}

/* ------------------------------------------------------------------ */
/* Previous / next                                                     */
/* ------------------------------------------------------------------ */

/** Whether moving from one chapter to another crosses from one series into the other (NNG 80 ⇄ TBV 1). */
export const crossesSeries = (from: BorutoChapter, to: BorutoChapter) => from.series !== to.series;

export const seriesName = (s: ChapterSeries) => SERIES[s].short;
