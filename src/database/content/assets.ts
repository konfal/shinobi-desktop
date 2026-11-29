import type { MediaAsset } from '../types';

/**
 * Remote asset manifest (mirrors the future `media_assets` table).
 *
 * Bundled images are not listed here: drop them into assets/images and run
 * `npm run images` (see docs/ASSETS.md), which writes images.generated.ts.
 * Remote images the owner adds go in assets/images/remote.json and are merged
 * the same way. Until an entry is `approved` with a source, licence and
 * attribution, the UI shows designed fallback art.
 */
export const assets: MediaAsset[] = [
  { id: 'itachi-portrait', entity: { kind: 'character', id: 'itachi' }, role: 'portrait', status: 'pending-licence' },
  { id: 'sasuke-portrait', entity: { kind: 'character', id: 'sasuke' }, role: 'portrait', status: 'missing' },
  { id: 'naruto-portrait', entity: { kind: 'character', id: 'naruto' }, role: 'portrait', status: 'missing' },
  { id: 'land-of-fire-hero', entity: { kind: 'location', id: 'land-of-fire' }, role: 'environment', status: 'missing' },
  { id: 'valley-hero', entity: { kind: 'location', id: 'valley-of-the-end' }, role: 'environment', status: 'missing' },
];
