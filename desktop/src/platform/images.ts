import type { ImageRecord } from '@/database/media';

/**
 * Image source adapter. Shared image records carry either a remote `uri` or
 * a bundled `module`. On mobile `module` is Metro's numeric asset id; in the
 * desktop build vite.config.ts turns the same manifest entries into asset
 * URLs, so here it is a string. Callers never build sources themselves:
 * provenance and spoiler checks stay in the shared `coverImage`/`imagesFor`.
 */
export function imageSrc(record: ImageRecord): string | undefined {
  const bundled: unknown = record.module;
  if (typeof bundled === 'string' && bundled) return bundled;
  return record.uri;
}

/** CSS object-position for an image's focus point (usually the face). */
export function focusPosition(record: ImageRecord, fallback = 'center'): string {
  return record.focus ? `${record.focus.x * 100}% ${record.focus.y * 100}%` : fallback;
}
