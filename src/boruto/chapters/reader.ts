import { SERIES, type BorutoChapter } from '../content/chapters/index.ts';
import { ROLES_FOR, type LinkRole } from '../content/chapters/editorial.ts';
import {
  arcPlace, editorialRecord, exploreChapter, GROUP_LABEL, GROUP_OF, overviewOf, storyOf,
  type ChapterStory, type ExploreGroupKey, type ExploreItem, type MomentView, type ReadOptions,
} from '../content/chapters/story.ts';
import type { BorutoEntry } from '../content/schema.ts';
import { isBorutoRevealed, type BorutoProgress } from '../content/spoilers.ts';

import type { ChapterCopy } from './guide/copy.ts';
import { nng } from './guide/nng.ts';
import { applyWording, protectedWording } from './guide/protectedWording.ts';
import { tbv } from './guide/tbv.ts';

const groups: ExploreGroupKey[] = ['people', 'abilities', 'events', 'groups', 'places'];
const rank: Record<LinkRole, number> = {
  central: 0, introduced: 1, 'turning-point': 1, begins: 1, concludes: 1, appears: 2, used: 2, explained: 2, continues: 2, mentioned: 4,
};

export interface Connection {
  entry: BorutoEntry;
  role?: LinkRole;
  note?: string;
  span?: NonNullable<ExploreItem['span']> & { label: string };
  /** The most relevant scene first. Every link carries its stable id AND display index. */
  moments: MomentView[];
}
export interface Connections { key: ExploreGroupKey; label: string; items: Connection[] }

function organize(source: ExploreItem[], story: ChapterStory | null, copy: ChapterCopy, declared: Set<string>,
  withheld: Set<string>, series: string) {
  const connections = new Map<string, Connection>();
  const scenes = new Map<string, MomentView>();
  const seen = new Set<string>();
  for (const i of source) {
    const span = i.span && { ...i.span, label: `${series} ${i.span.from}–${i.span.to}` };
    connections.set(i.entry.id, { entry: i.entry, role: i.role, note: i.note, span, moments: [] });
  }
  for (const m of story?.moments ?? []) {
    scenes.set(m.key, m);
    for (const link of m.links) {
      const { entry, role } = link;
      if (!GROUP_OF[entry.kind]) continue;
      let item = connections.get(entry.id);
      if (!item) {
        // A chapter-level link absent from Explore failed a gate. Never
        // repopulate it via a less restrictive moment or a caption.
        if (declared.has(entry.id)) continue;
        item = { entry, role, moments: [] };
        connections.set(entry.id, item);
      }
      item.moments.push(m);
      // A person who appears in one scene and is discussed in the others
      // belongs with the cast. Preserve central and first-appearance labels.
      if (!item.role || (item.role === 'mentioned' && role !== 'mentioned')) item.role = role;
    }
  }

  for (const item of connections.values()) {
    const { entry } = item;
    const caption = copy.captions?.[entry.id];
    const scene = caption?.at ? scenes.get(caption.at) : undefined;
    if (caption && (!caption.at || (scene && !withheld.has(`${scene.key}:${entry.id}`)))) {
      if (caption.role && ROLES_FOR[entry.kind].includes(caption.role)) item.role = caption.role;
      if (caption.note) item.note = caption.note;
      // A citation can describe a scene without being a link in its prose.
      // Never restore a relationship hidden within a moment.
      if (scene) {
        item.moments = [scene, ...item.moments.filter((m) => m !== scene)];
      }
    } else if (item.moments.length > 1 && item.role !== 'mentioned') {
      const primary = item.moments.find((m) => m.links.some((l) => l.entry.id === entry.id && l.role !== 'mentioned'));
      if (primary) item.moments = [primary, ...item.moments.filter((m) => m !== primary)];
    }
    // A precise, titled moment reference works even when an editor has no
    // separate caption. Don't print the same sentence under different names.
    const normalized = item.note?.trim().toLowerCase();
    if (normalized && seen.has(normalized)) item.note = undefined;
    else if (normalized) seen.add(normalized);
  }
  const out: Connections[] = [];
  for (const key of groups) {
    const score = (i: Connection) => i.role ? rank[i.role] : 3;
    const items = [...connections.values()].filter((i) => GROUP_OF[i.entry.kind] === key).sort((a, b) => score(a) - score(b));
    if (items.length) out.push({ key, label: GROUP_LABEL[key], items });
  }
  return out;
}

/** All payloads come from the same gated views used by the dashboard and desktop.
 * Raw ids are only an exclusion list. No catalogue lookup or unrestricted
 * dossier text is used to fill missing descriptions. */
export function chapterReader(chapter: BorutoChapter, progress: BorutoProgress, options: ReadOptions = {}) {
  const overview = overviewOf(chapter, progress, options);
  const editorial = overview ? editorialRecord(chapter.id) : undefined;
  const blocked = new Set(editorial?.links.filter((l) => !isBorutoRevealed(l.gate, progress)).map((l) => l.id));
  const story = storyOf(chapter, progress, options);
  const wording = overview && protectedWording(chapter.id, progress);
  if (wording) applyWording(wording, overview, story);
  const explore = exploreChapter(chapter, progress, options);
  const place = arcPlace(chapter, progress);
  // Respect an explicitly delayed chapter relationship even when an
  // independent citation or a scene points at the same archive entry.
  if (story && blocked.size) {
    if (story.intro) story.intro.people = story.intro.people.filter((p) => !blocked.has(p.id));
    for (const scene of story.moments) {
      const visible = scene.links.filter((l) => !blocked.has(l.entry.id));
      scene.linksHidden += scene.links.length - visible.length;
      scene.links = visible;
    }
  }
  // Captions were reviewed against this revision. A new dashboard revision
  // uses its own notes until corresponding reading cues have been reviewed.
  const cues = (chapter.series === 'manga' ? nng : tbv)[chapter.id];
  const copy: ChapterCopy = story && editorial?.status === 'published' && !editorial.storyDraft && !blocked.size
    && cues?.sourceDate === editorial.updatedAt ? cues : {};
  const declared = new Set(editorial?.links.map((i) => i.id));
  const items = explore.groups.flatMap((g) => g.items).filter((i) => !blocked.has(i.entry.id));
  const withheld = new Set<string>();
  for (const m of editorial?.moments ?? []) {
    for (const link of m.links ?? []) {
      if (!isBorutoRevealed(link.gate, progress)) withheld.add(`${m.key}:${link.id}`);
    }
  }
  const connections = organize(items, story, copy, declared, withheld, SERIES[chapter.series].code);
  if (wording) {
    for (const group of connections) for (const item of group.items) {
      if (item.note) item.note = wording(item.note);
    }
  }
  const people = connections.find((g) => g.key === 'people')?.items ?? [];
  const cast = people.filter((i) => i.role && i.role !== 'mentioned');
  const lead = cast.find((i) => i.entry.id === copy.lead)?.entry ?? cast.find((i) => i.role === 'central')?.entry
    ?? cast[0]?.entry ?? story?.intro?.people[0];
  const why = (overview?.afterHidden ? copy.untilNext : undefined) ?? overview?.significance ?? copy.why;
  const prompts = (story?.moments ?? []).map((m) => ({
    context: m.context.length ? copy.background?.[m.key] ?? 'Background to this scene' : undefined,
    deeper: m.deeper.length ? (!m.deeperHidden ? copy.insights?.[m.key] : undefined)
      ?? (m.deeper[0]?.evidence === 'interpretation' ? 'A reading of this scene' : 'Why this matters') : undefined,
  }));
  // The synopsis often consists of the opening followed by the last
  // development. Keep the whole ending together, behind a single disclosure.
  const intro = story?.intro?.text;
  const summary = overview?.summary;
  const short = intro && summary && summary.length > 235 && intro.length + 60 < summary.length;
  const opening = short ? intro : summary ?? intro;
  const rest = short ? summary : intro;
  const extra = rest && opening && rest.startsWith(opening) ? rest.slice(opening.length).trim() : rest;
  let recap = extra && !opening?.includes(extra) && !overview?.before?.includes(extra) ? extra : undefined;
  const developments = overview?.developments.filter((d) => !opening?.includes(d)) ?? [];
  const last = developments.at(-1);
  if (last && recap?.startsWith(last)) {
    developments[developments.length - 1] = recap;
    recap = undefined;
  }
  return { story, overview, place, connections, hidden: explore.hidden, lead, why, prompts, opening, recap, developments };
}
export type Reader = ReturnType<typeof chapterReader>;
export type Prompt = Reader['prompts'][number];
