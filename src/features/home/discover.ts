/**
 * Personalised discoveries: what to open next, based on what the reader saved,
 * opened recently and chose for their shinobi identity. Every suggestion comes
 * with the reason it was made, and nothing beyond the reader's spoiler
 * setting is ever suggested — including the link that justifies it.
 */
import type { ArchiveEntry, Character, ContentSnapshot, EntityRef, Jutsu, NatureKey, ReaderProgress } from '../../database/types.ts';
import { isFactRevealed } from '../spoilers/spoilers.ts';
import { compareText } from '../../utils/compare.ts';

type Entity = Character | Jutsu | ArchiveEntry;

export interface DiscoverInput {
  saved: readonly EntityRef[];
  recent: readonly EntityRef[];
  discovered: readonly string[];
  identity: { village?: string; clan?: string; nature?: NatureKey };
}

export interface Suggestion { ref: EntityRef; name: string; reason: string; score: number }

const keyOf = (r: EntityRef) => `${r.kind}:${r.id}`;
const NATURE_LABEL: Record<NatureKey, string> = { fire: 'Fire', wind: 'Wind', lightning: 'Lightning', earth: 'Earth', water: 'Water', yin: 'Yin', yang: 'Yang' };
const notable = (c: Character) => c.importance === 'major' || c.importance === 'supporting' || c.intro.length > 0;

export function suggestions(snapshot: ContentSnapshot, progress: ReaderProgress, input: DiscoverInput, limit = 8): Suggestion[] {
  const seen = (e: { gate?: unknown; gateStatus?: unknown }) => isFactRevealed(e as never, progress);
  const chars = new Map(snapshot.characters.filter(seen).map((c) => [c.id, c]));
  const jutsu = new Map(snapshot.jutsu.filter(seen).map((j) => [j.id, j]));
  const archive = new Map(snapshot.archive.filter(seen).map((a) => [a.id, a]));
  const lookup = (r: EntityRef): Entity | undefined => {
    if (r.kind === 'character') return chars.get(r.id);
    if (r.kind === 'jutsu') return jutsu.get(r.id);
    const a = archive.get(r.id);
    return a?.kind === r.kind ? a : undefined;
  };

  const done = new Set(input.discovered);
  const anchors = new Set([...input.saved, ...input.recent].map(keyOf));
  const best = new Map<string, Suggestion>();
  const offer = (ref: EntityRef, reason: string, score: number) => {
    const k = keyOf(ref);
    if (done.has(k) || anchors.has(k)) return;
    const e = lookup(ref);
    if (!e) return;
    const prev = best.get(k);
    if (prev) { prev.score += score * 0.5; return; } // several reasons strengthen, the first reason is kept
    best.set(k, { ref, name: e.name, reason, score });
  };

  // 1. Connections of what the reader saved (strongest) or recently opened.
  const sources: [EntityRef, number][] = [...input.saved.map((r) => [r, 3] as [EntityRef, number]), ...input.recent.slice(0, 6).map((r, i) => [r, 2 - i * 0.2] as [EntityRef, number])];
  for (const [r, w] of sources) {
    const e = lookup(r);
    if (!e) continue;
    const via = `Connected to ${e.name}`;
    if (r.kind === 'character') {
      const c = e as Character;
      for (const rel of c.relationships) if (isFactRevealed(rel, progress)) offer(rel.value.target, via, w * 1.2);
      for (const t of c.techniques) if (isFactRevealed(t, progress)) offer({ kind: 'jutsu', id: t.value }, `Technique of ${e.name}`, w);
      if (c.clan && isFactRevealed(c.clan, progress) && c.clan.gateStatus !== 'inferred') offer({ kind: 'clan', id: c.clan.value }, `${e.name}'s clan`, w * 0.8);
    } else if (r.kind === 'jutsu') {
      for (const c of chars.values()) if (c.techniques.some((t) => t.value === r.id && isFactRevealed(t, progress))) offer({ kind: 'character', id: c.id }, `Uses ${e.name}`, w);
    } else {
      for (const rel of (e as ArchiveEntry).related) if (isFactRevealed(rel, progress)) offer(rel.value, via, w);
    }
  }

  // 2. The reader's chosen identity.
  const { village, clan, nature } = input.identity;
  const home = village ? archive.get(village) : undefined;
  if (home) {
    offer({ kind: home.kind, id: home.id }, 'Your village', 1.5);
    for (const c of chars.values()) if (notable(c) && c.village?.value === home.id && isFactRevealed(c.village, progress)) offer({ kind: 'character', id: c.id }, `From your village, ${home.name}`, 1);
  }
  const chosenClan = clan ? archive.get(clan) : undefined;
  if (chosenClan) offer({ kind: 'clan', id: chosenClan.id }, 'The clan you chose', 1.5);
  if (nature) for (const j of jutsu.values()) if (j.natures.includes(nature)) offer({ kind: 'jutsu', id: j.id }, `${NATURE_LABEL[nature]}-nature technique, like your shinobi`, 1.1);

  return [...best.values()].sort((a, b) => b.score - a.score || compareText(a.name, b.name)).slice(0, limit);
}
