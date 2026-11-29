import type { EntityRef, ReaderProgress } from '../../../src/database/types.ts';
import { placeById } from '../../../src/features/atlas/data/places.ts';
import { inRoster } from '../../../src/features/chronicle/roster.ts';
import { searchFeatures, type FeatureHit } from '../../../src/features/directory/featureSearch.ts';
import type { Feature } from '../../../src/features/directory/registry.ts';
import { parseIntent, relatedExperiences, TOPIC_KINDS, type RelatedLink } from '../../../src/features/directory/related.ts';
import { groupHits, kindLabels, normalize, search, type SearchDoc } from '../../../src/features/search/search.ts';
import type { Route } from '../router/routes.ts';

import { desktopRouteFor, fromMobileHref } from './features.ts';

/** A strong feature match ("atlas", "write an essay") goes above content results; a weak one below (as in mobile search). */
export const STRONG = 75;

/**
 * The command palette's result model: pure, so ranking and the
 * "never a dead entry" rule are tested. Content hits come from the shared
 * spoiler-aware search; feature hits from the shared feature search.
 */

export interface NavTarget { key: string; label: string; to: Route; hint?: string }

export type PaletteItem =
  | { type: 'route'; id: string; title: string; subtitle?: string; to: Route }
  | { type: 'record'; id: string; title: string; subtitle: string; ref: EntityRef; matched?: string }
  | { type: 'feature'; id: string; title: string; subtitle: string; feature: Feature; to?: Route }
  | { type: 'related'; id: string; title: string; subtitle: string; link: RelatedLink; to: Route };

export interface PaletteGroup { label: string; items: PaletteItem[] }

export function paletteResults(query: string, progress: ReaderProgress, docs: SearchDoc[], nav: readonly NavTarget[], limit = 24): PaletteGroup[] {
  const q = normalize(query);
  if (!q) return [];
  const groups: PaletteGroup[] = [];

  const go = nav.filter((n) => normalize(n.label).split(' ').some((w) => w.startsWith(q)) || normalize(n.label).startsWith(q));
  if (go.length) groups.push({ label: 'Go to', items: go.map((n) => ({ type: 'route', id: `nav:${n.key}`, title: n.label, subtitle: n.hint, to: n.to })) });

  // "Kakashi's history", "chapters with Gaara", "where is Suna": the record, and the experience that answers.
  let hits = search(docs, query, progress, limit);
  let related: RelatedLink | undefined;
  const intent = parseIntent(query);
  if (intent) {
    const kinds = TOPIC_KINDS[intent.topic];
    const fits = (x: string) => search(docs, x, progress, limit).filter((h) => kinds.includes(h.doc.ref.kind));
    const subject = fits(intent.subject);
    const found = subject.length ? subject : fits(intent.subject.split(' ')[0]!);
    const top = found[0];
    if (top) {
      const ref = top.doc.ref;
      related = relatedExperiences({
        ref, name: top.doc.title,
        inChronicle: ref.kind === 'character' && inRoster(ref.id),
        onAtlas: (ref.kind === 'village' || ref.kind === 'location') && placeById.has(ref.id),
      }).find((l) => l.topic === intent.topic && !!fromMobileHref(l.href));
    }
    if (!hits.length) hits = found.slice(0, 5);
  }
  const relatedTo = related ? fromMobileHref(related.href) : undefined;
  if (related && relatedTo) {
    groups.unshift({ label: 'Go to', items: [{ type: 'related', id: `related:${related.href}`, title: related.label, subtitle: related.caption, link: related, to: relatedTo }, ...(groups[0]?.label === 'Go to' ? groups.shift()!.items : [])] });
  }

  const features = searchFeatures(query, 5)
    // Screens already offered under "Go to" are not repeated.
    .filter((h) => h.feature.id !== related?.featureId)
    .filter((h) => { const to = desktopRouteFor(h.feature); return !to || !go.some((n) => JSON.stringify(n.to) === JSON.stringify(to)); });
  const strong = features.filter((h) => h.score >= STRONG || h.action);
  const weak = features.filter((h) => !strong.includes(h));
  const featureGroup = (list: FeatureHit[], label: string): PaletteGroup[] => (list.length ? [{
    label,
    items: list.map((h) => ({ type: 'feature' as const, id: `feature:${h.feature.id}`, title: h.feature.name, subtitle: h.feature.tagline, feature: h.feature, to: desktopRouteFor(h.feature) })),
  }] : []);

  groups.push(...featureGroup(strong, 'In SHINOBI'));
  for (const g of groupHits(hits)) {
    groups.push({
      label: kindLabels[g.kind],
      items: g.hits.map((h) => ({
        type: 'record', id: `${h.doc.ref.kind}:${h.doc.ref.id}`, title: h.doc.title, subtitle: h.doc.subtitle, ref: h.doc.ref,
        matched: normalize(h.matched) !== normalize(h.doc.title) ? h.matched : undefined,
      })),
    });
  }
  groups.push(...featureGroup(weak, strong.length ? 'More in SHINOBI' : 'In SHINOBI'));
  return groups;
}

/** Items that can be activated, in display order (for arrow-key navigation). */
export function selectable(groups: PaletteGroup[]): PaletteItem[] {
  return groups.flatMap((g) => g.items).filter((i) => i.type !== 'feature' || !!i.to);
}
