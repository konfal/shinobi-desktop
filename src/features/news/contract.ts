import { z } from 'zod';
import { edition, storyWorld, type Story } from './edition.ts';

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
export const storyFields = z.object({
  id: storyId, topic: line(75), category: z.enum(categories),
  world: z.enum(['naruto','boruto','both']), date: day, art: z.enum(artwork), image: assetKey.optional(),
  title: line(126), short: line(79), paragraphs: z.array(z.string().trim().min(1).max(2000)).min(1).max(32),
  source, sourceLabel: line(120),
  related: z.array(z.object({ href: z.string().refine(h => routes.some(r => r.href === h)), label: line(60) })).max(8),
  event: z.object({ date: when, label: z.string().trim().max(80), detail: z.string().trim().max(130) })
    .refine(e => !e.date || !!e.label, 'Add a calendar title'),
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
export const mergeEdition = (feed: Feed): readonly Story[] => {
  const hidden = new Set(feed.removed);
  const items = new Map(edition.map(s => [s.id, s]));
  for (const story of feed.stories) items.set(story.id, story);
  return [...items.values()].filter(s => !hidden.has(s.id))
    .sort((a,b) => {
      if (a.date !== b.date) return a.date > b.date ? -1 : 1;
      const left = a.revision ?? '', right = b.revision ?? '';
      return left === right ? 0 : left > right ? -1 : 1;
    });
};
export const readKey = (s: Story) => s.revision ? s.id + '@' + s.revision : s.id;
