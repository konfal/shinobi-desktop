import type { ArchiveEntry } from '../types.ts';

import { eras } from './eras.ts';
import { leafEvents } from './events.leaf.ts';
import { originEvents } from './events.origins.ts';
import { shippudenEvents } from './events.shippuden.ts';
import { warEvents } from './events.wars.ts';

/**
 * The Living Timeline's historical archive: eras and events. They are
 * ordinary archive entries (kind 'era' and 'event') carrying a `history`
 * dossier, so search, spoiler gating, bookmarks, images and the knowledge
 * graph all treat them like any other record. See docs/LIVING_TIMELINE.md.
 */
export const historicalEvents: ArchiveEntry[] = [...originEvents, ...warEvents, ...leafEvents, ...shippudenEvents];
export const historicalEras: ArchiveEntry[] = eras;
export const historical: ArchiveEntry[] = [...eras, ...historicalEvents];
