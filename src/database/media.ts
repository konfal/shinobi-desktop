/**
 * Image resolution. Every image in the app goes through `imagesFor`, which
 * is where provenance and visual spoilers are enforced:
 *
 * - only `approved` records with a licence and an attribution are used;
 * - nothing is returned for an entity the reader may not see;
 * - an image with its own gate must be revealed; cover images without one
 *   inherit the entity's gate; action, transformation and gallery images
 *   without one count as unverified (shown only with protection off),
 *   because what a character turns into can spoil as much as text.
 *
 * Components never build image sources themselves, so a cached file can
 * never be shown past the reader's boundary: hidden images are simply never
 * requested.
 */
import { isFactRevealed } from '../features/spoilers/spoilers.ts';

import type { EntityRef, MediaAsset, ReaderProgress } from './types.ts';

export type ImageRole = MediaAsset['role'];

/** A usable image: bundled (`module`, from `require`) or remote (`uri`). */
export interface ImageRecord extends Omit<MediaAsset, 'uri'> {
  module?: number;
  uri?: string;
}

/** Roles that can stand for the entity, by placement, best first. */
export const COVER_FALLBACK: Record<'portrait' | 'thumbnail' | 'hero' | 'environment' | 'banner', ImageRole[]> = {
  portrait: ['portrait', 'hero', 'thumbnail'],
  thumbnail: ['thumbnail', 'portrait', 'hero', 'environment', 'banner'],
  hero: ['hero', 'environment', 'banner', 'portrait'],
  environment: ['environment', 'hero', 'banner'],
  banner: ['banner', 'hero', 'environment'],
};
export type CoverRole = keyof typeof COVER_FALLBACK;

export const GALLERY_ROLES: ImageRole[] = ['portrait', 'hero', 'environment', 'banner', 'action', 'transformation', 'gallery'];
const GALLERY_ONLY = new Set<ImageRole>(['action', 'transformation', 'gallery']);

export function isUsable(r: ImageRecord): boolean {
  return r.status === 'approved' && !!(r.module || r.uri) && !!r.licence && !!r.attribution;
}

export function isImageRevealed(r: ImageRecord, progress: ReaderProgress): boolean {
  if (r.gate || r.gateStatus) return isFactRevealed(r, progress);
  if (GALLERY_ONLY.has(r.role)) return progress.mode === 'full';
  return true; // covers inherit the entity's gate, checked by the caller
}

/**
 * Usable records grouped by entity, built once per record list. Every list
 * row, network node and card asks for its cover on each render; without the
 * index each ask scanned every record once per fallback role.
 */
const byEntity = new WeakMap<readonly ImageRecord[], Map<string, ImageRecord[]>>();
function recordsOf(records: readonly ImageRecord[], ref: EntityRef): readonly ImageRecord[] {
  let index = byEntity.get(records);
  if (!index) {
    index = new Map();
    for (const r of records) {
      if (!isUsable(r)) continue;
      const key = `${r.entity.kind}:${r.entity.id}`;
      const list = index.get(key);
      if (list) list.push(r);
      else index.set(key, [r]);
    }
    byEntity.set(records, index);
  }
  return index.get(`${ref.kind}:${ref.id}`) ?? [];
}

/**
 * Images for an entity in the given roles, in role order. `entityRevealed`
 * must come from the spoiler check of the entity itself.
 */
export function imagesFor(
  records: readonly ImageRecord[], ref: EntityRef, roles: readonly ImageRole[], progress: ReaderProgress, entityRevealed: boolean,
): ImageRecord[] {
  if (!entityRevealed) return [];
  const own = recordsOf(records, ref);
  const out: ImageRecord[] = [];
  for (const role of roles) {
    for (const r of own) {
      if (r.role === role && isImageRevealed(r, progress)) out.push(r);
    }
  }
  return out;
}

/** How many usable images of an entity are withheld at this setting (never which). */
export function withheldCount(records: readonly ImageRecord[], ref: EntityRef, progress: ReaderProgress, entityRevealed: boolean): number {
  if (!entityRevealed) return 0;
  return recordsOf(records, ref).filter((r) => !isImageRevealed(r, progress)).length;
}
