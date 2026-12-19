import type { LinkRole } from '../../content/chapters/editorial.ts';

/**
 * Short, mobile-only captions for already visible material. A caption cannot
 * create an entry, reveal an image, unlock a note or change the editorial
 * workflow. 'at' names a scene in the chapter, never a global route or number.
 * The reader works without this copy for new chapters and dashboard drafts.
 */
export interface Caption {
  note?: string;
  role?: LinkRole;
  at?: string;
}
export interface ChapterCopy {
  /** A dashboard revision supersedes captions for an older edition. */
  sourceDate?: string;
  /** A consequence already evident in this chapter, where the recap lacks one. */
  why?: string;
  /** Use while the editor's consequence is still locked by a later chapter. */
  untilNext?: string;
  /** A preferred face from the visible cast for the chapter masthead. */
  lead?: string;
  background?: Record<string, string>;
  insights?: Record<string, string>;
  captions?: Record<string, Caption>;
}
export type CollectionCopy = Record<string, ChapterCopy>;
