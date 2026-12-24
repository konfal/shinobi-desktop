import { z } from 'zod';

import { borutoGate } from '../../../boruto/content/schema.ts';
import { spoilerGate } from '../../../database/schema.ts';
import type { Track, Universe } from '../core/types.ts';

/** What the dashboard publishes and every app downloads. It never says where audio is stored: links are asked for by track id. */
export const TRACK_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;
const id = z.string().regex(TRACK_ID, 'id must be lower-case letters, digits and dashes');
const universe = z.enum(['naruto', 'boruto']);
const colour = z.string().regex(/^#[0-9a-f]{6}$/);
const text = z.string().trim().min(1).max(300);

/** `.strict()` is what keeps a Boruto gate off a Naruto track, and the reverse: each gate knows only its own fields. */
const trackBase = z.object({
  id, title: text,
  nativeTitle: text.optional(),
  altTitles: z.array(text).max(12).optional(),
  artist: text, albumId: id, album: text, series: text,
  number: z.number().int().positive().optional(),
  duration: z.number().min(1).max(3600),
  moods: z.array(z.enum(['emotional', 'battle', 'peaceful', 'mystery'])).max(4),
  art: z.string().min(1).max(300).optional(),
  tint: colour.optional(),
  focus: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
  addedAt: z.string().max(40).optional(),
  /** Why SHINOBI may play this recording. Nothing is published without it. */
  rights: z.string().trim().min(10).max(1000),
  /** Shown instead of the real title until the gate opens. Without one the track is absent until then. */
  safeTitle: text.optional(),
}).strict();
const track = z.discriminatedUnion('universe', [
  trackBase.extend({ universe: z.literal('naruto'), gate: spoilerGate.strict().optional() }),
  trackBase.extend({ universe: z.literal('boruto'), gate: borutoGate.strict().optional() }),
]);
const album = z.object({
  id, universe, title: text,
  nativeTitle: text.optional(),
  year: z.number().int().min(1990).max(2100).optional(),
  /** The cover, worn by every track of the album that has no picture of its own. */
  art: z.string().min(1).max(300).optional(),
  tint: colour.optional(),
  trackIds: z.array(id).max(500),
}).strict();
const catalogue = z.object({ version: z.number().int().min(0), tracks: z.array(track).max(5000), albums: z.array(album).max(500) }).strict();

export type CatalogueTrack = Track & z.infer<typeof track>;
export interface Album { id: string; universe: Universe; title: string; nativeTitle?: string; year?: number; art?: string; tint?: string; trackIds: string[] }
export interface SoundtrackCatalogue { version: number; tracks: CatalogueTrack[]; albums: Album[] }
export const EMPTY_CATALOGUE: SoundtrackCatalogue = { version: 0, tracks: [], albums: [] };

/** Checks shape and every cross-reference. Throws one readable reason per problem, naming the record. */
export function parseCatalogue(raw: unknown): SoundtrackCatalogue {
  const r = catalogue.safeParse(raw);
  if (!r.success) {
    throw new Error(r.error.issues.slice(0, 20).map((issue) => {
      const [list, at, ...field] = issue.path;
      const record = typeof at === 'number' ? (raw as Record<string, { id?: unknown }[]>)[String(list)]?.[at] : undefined;
      return `${record ? `${String(list)} "${String(record.id)}" ` : ''}${(record ? field : issue.path).join('.')}: ${issue.message}`;
    }).join('; '));
  }
  const c = r.data as SoundtrackCatalogue;
  const problems: string[] = [];
  const albums = new Map<string, Album>();
  for (const a of c.albums) { if (albums.has(a.id)) problems.push(`album "${a.id}" appears twice`); albums.set(a.id, a); }
  const tracks = new Map<string, CatalogueTrack>();
  for (const t of c.tracks) {
    if (tracks.has(t.id)) problems.push(`track "${t.id}" appears twice`);
    tracks.set(t.id, t);
    const home = albums.get(t.albumId);
    if (!home) problems.push(`track "${t.id}" belongs to a missing album "${t.albumId}"`);
    else if (home.universe !== t.universe) problems.push(`track "${t.id}" and album "${home.id}" are in different universes`);
  }
  for (const a of c.albums) for (const tid of a.trackIds) if (!tracks.has(tid)) problems.push(`album "${a.id}" lists a missing track "${tid}"`);
  if (problems.length) throw new Error(problems.join('; '));
  return c;
}
