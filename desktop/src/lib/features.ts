import { FEATURES, type Feature } from '../../../src/features/directory/registry.ts';
import { ARCHIVE_SECTIONS, parseRoute, type ArchiveSection, type Route } from '../router/routes.ts';

/**
 * Which of SHINOBI's features exist on the desktop yet.
 *
 * The feature registry (src/features/directory/registry.ts) is shared with
 * the mobile app and stays the one description of every feature. This file
 * only answers "is there a desktop screen for it, and which route?" from the
 * feature's own mobile href, so nothing is described twice. A feature with no
 * desktop screen gets `undefined`: the UI then says it is on mobile for now
 * and offers no control that would lead nowhere.
 */
export function desktopRouteFor(feature: Pick<Feature, 'href'>): Route | undefined {
  return fromMobileHref(feature.href);
}

/**
 * A mobile app path (as the shared registry, related links and records use
 * them) → the desktop route that shows the same thing, or undefined when the
 * desktop has no screen for it yet. New desktop screens use the mobile paths
 * themselves, so most hrefs resolve through the desktop route parser.
 */
export function fromMobileHref(href: string): Route | undefined {
  const [path = '', query = ''] = href.split('?');
  const seg = path.split('/').filter(Boolean);
  if (path === '/explore') {
    const section = new URLSearchParams(query).get('section') ?? 'characters';
    return (ARCHIVE_SECTIONS as readonly string[]).includes(section) ? { name: 'archives', section: section as ArchiveSection } : undefined;
  }
  if (path === '/profile' || path === '/spoilers' || path === '/saved') return { name: 'settings' };
  if (seg[0] === 'characters' && seg[1] && seg.length === 2) return { name: 'record', ref: { kind: 'character', id: seg[1] } };
  if (seg[0] === 'jutsu' && seg[1] && seg.length === 2) return { name: 'record', ref: { kind: 'jutsu', id: seg[1] } };
  if (seg[0] === 'archive' && seg.length === 3) {
    const r = parseRoute(`#/record/${seg[1]}/${seg[2]}`);
    return r.name === 'record' ? r : undefined;
  }
  // Paths the desktop shares with mobile (/manga…). Home and the directory are handled by the shell.
  const r = parseRoute(`#${href}`);
  return r.name === 'not-found' || r.name === 'home' ? undefined : r;
}

export const onDesktop = (feature: Pick<Feature, 'href'>): boolean => desktopRouteFor(feature) !== undefined;

/** Features with a desktop screen, in registry order. */
export function desktopFeatures(features: readonly Feature[] = FEATURES): Feature[] {
  return features.filter(onDesktop);
}
