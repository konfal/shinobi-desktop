import { z } from 'zod';
import { edition, storyWorld, type Story } from './edition.ts';
import { storyDay, validZone } from './events.ts';

export const artwork = ['team-seven', 'cards', 'stage', 'festa', 'volume', 'vortex', 'anniversary', 'english', 'figure'] as const;
export const borutoArt = new Set(edition.filter(s => s.world === 'boruto').map(s => s.art));
export const categories = ['Manga', 'Anime', 'Games', 'Stage', 'Events', 'Merchandise'] as const;
export const routes = [...new Map(edition.flatMap(s => s.related.map(r => [r.href, r] as const))).values()];
export const assetKey = z.string().regex(/^[0-9a-f-]{36}\.webp$/);
export const storyId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,69}$/).refine(id => !['notifications','constructor'].includes(id), 'Reserved story name');
const line = (max: number) => z.string().trim().min(1).max(max).regex(/^[^\r\n]+$/);
const day = z.iso.date();
const when = z.union([z.literal(''), day, z.string().regex(/^20\d\d(?:-(?:0[1-9]|1[012]))?$/)]);
const source = z.url({ protocol: /^https$/ }).max(1024).refine(raw => {
  try {
    const u = new URL(raw);
    return !u.username && !u.password && !u.port && u.hostname.includes('.') && !/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname);
  } catch { return false; }
});
export const alertSchema = z.object({
  audience: z.enum(['topic','interest','breaking']),
  kind: z.enum(['news','date','chapter']),
  title: line(60), body: line(140),
});
export const eventSchema = z.object({
  id: storyId.optional(), date: when, label: z.string().trim().max(80), detail: z.string().trim().max(130),
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).optional(), end: when.optional(),
  zone: z.string().max(64).refine(validZone, 'Unknown time zone').optional(),
  status: z.enum(['scheduled','postponed','cancelled']).optional(), was: z.array(when).max(10).optional(),
}).superRefine((e, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
  if (e.date && !e.label) fail('Add a calendar title');
  if (e.time && (e.date.length !== 10 || !e.zone)) fail('A time needs an exact day and a time zone');
  if (e.end && !e.date) fail('Add a start date');
  if (e.end && e.end.slice(0, e.date.length) < e.date.slice(0, e.end.length)) fail('The end is before the start');
});
export const storyFields = z.object({
  id: storyId, topic: line(75), category: z.enum(categories),
  world: z.enum(['naruto','boruto','both']), date: day, art: z.enum(artwork), image: assetKey.optional(),
  title: line(126), short: line(79), paragraphs: z.array(z.string().trim().min(1).max(2000)).min(1).max(32),
  source, sourceLabel: line(120),
  related: z.array(z.object({ href: z.string().refine(h => routes.some(r => r.href === h)), label: line(60) })).max(8),
  event: eventSchema,
  updated: day.optional(),
  after: z.object({
    title: line(126), short: line(79), paragraphs: z.array(z.string().trim().min(1).max(2000)).min(1).max(32).optional(),
  }).optional(),
  revision: z.iso.datetime().optional(), alert: alertSchema.optional(),
});
const bundledWorlds = new Map(edition.map(s => [s.id, storyWorld(s)]));
export const storySchema = storyFields.superRefine((item, ctx) => {
  const original = bundledWorlds.get(item.id);
  if (original && original !== storyWorld(item)) {
    ctx.addIssue({ code: 'custom', message: 'A story cannot move between editions.', path: ['world'] });
  }
  if (item.world === 'boruto') {
    if (!borutoArt.has(item.art)) ctx.addIssue({ code: 'custom', message: 'Choose Boruto artwork.', path: ['art'] });
    if (item.related.some(link => !link.href.startsWith('/boruto/'))) {
      ctx.addIssue({ code: 'custom', message: 'Choose links in Boruto.', path: ['related'] });
    }
  }
});
export const feedSchema = z.object({
  stories: z.array(storySchema).max(500),
  removed: z.array(storyId).max(500),
});
export type Feed = z.infer<typeof feedSchema>;
/**
 * Readers use this, not feedSchema. A story written for a newer app is left out
 * on its own instead of taking the rest of the news down with it.
 */
const envelope = z.object({ stories: z.array(z.unknown()), removed: z.array(z.unknown()) });
export function readFeed(value: unknown): Feed {
  const { stories, removed } = envelope.parse(value);
  return {
    stories: stories.flatMap(s => { const r = storySchema.safeParse(s); return r.success ? [r.data] : []; }).slice(0, 500),
    removed: removed.flatMap(s => { const r = storyId.safeParse(s); return r.success ? [r.data] : []; }).slice(0, 500),
  };
}
export const mergeEdition = (feed: Feed): readonly Story[] => {
  const hidden = new Set(feed.removed);
  const items = new Map(edition.map(s => [s.id, s]));
  for (const story of feed.stories) items.set(story.id, story);
  return [...items.values()].filter(s => !hidden.has(s.id))
    .sort((a,b) => {
      const first = storyDay(a), second = storyDay(b);
      if (first !== second) return first > second ? -1 : 1;
      const left = a.revision ?? '', right = b.revision ?? '';
      return left === right ? 0 : left > right ? -1 : 1;
    });
};
/** A correction stays read. A change of substance is unread again. */
export const readKey = (s: Story) => s.updated ? s.id + '@' + s.updated : s.id;
