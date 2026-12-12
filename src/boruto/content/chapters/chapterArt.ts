/**
 * Where a Boruto chapter's story pictures live in the shared image registry.
 *
 * The registry keys every picture by an entity. Chapter pictures use reserved
 * ids under the `event` kind, one per chapter, which no archive or catalogue
 * entry can take (the same approach as the universe selector's artwork,
 * src/universe/artSlots.ts):
 *
 *   assets/images/events/boruto-chapter-nng-1/gallery-<slot key>.webp
 *
 * so a story picture is uploaded, converted, framed (focal point, fit),
 * given its provenance and indexed exactly like every other picture, by the
 * same dashboard and the same `npm run images`. `gallery` is the role because
 * a story picture never stands in as anyone's cover.
 *
 * What the picture should show, its frame, gate, alt text and the editor's
 * decision live on the slot in editorial.json; this file only joins the two.
 * No imports: the indexer and the dashboard read this file too.
 */
export const CHAPTER_ART_KIND = 'event' as const;
export const CHAPTER_ART_ROLE = 'gallery' as const;
const PREFIX = 'boruto-chapter-';
const KEY = /^boruto-chapter-(nng|tbv)-\d+$/;

/** The registry entity that holds a chapter's story pictures. */
export const chapterArtKey = (chapterId: string) => ({ kind: CHAPTER_ART_KIND, id: `${PREFIX}${chapterId}` });

/** File name (without extension) of a slot's picture inside the chapter's folder. */
export const chapterArtName = (slotKey: string) => `${CHAPTER_ART_ROLE}-${slotKey}`;

/** The registry record id the indexer gives a slot's picture (scripts/images.ts recordFor). */
export const chapterArtRecordId = (chapterId: string, slotKey: string) => `${CHAPTER_ART_KIND}-${PREFIX}${chapterId}-${chapterArtName(slotKey)}`;

/** Folder of a chapter's pictures, relative to assets/images. */
export const chapterArtFolder = (chapterId: string) => `events/${PREFIX}${chapterId}`;

/** The asset id editors see: `<chapter>-<slot key>` (e.g. nng-1-flash-forward-scene). */
export const chapterAssetId = (chapterId: string, slotKey: string) => `${chapterId}-${slotKey}`;

/** Whether an image key is a chapter's reserved key. */
export const isChapterArtKey = (kind: string, id: string) => kind === CHAPTER_ART_KIND && KEY.test(id);

/** The chapter id behind a reserved key (`boruto-chapter-nng-1` → `nng-1`). */
export const chapterOfArtKey = (id: string): string | undefined => (KEY.test(id) ? id.slice(PREFIX.length) : undefined);
