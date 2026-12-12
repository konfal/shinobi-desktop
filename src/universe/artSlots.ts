/**
 * The universe selector's two artworks, as image slots of the shared image
 * registry, so they are uploaded, replaced, cropped and previewed in the
 * image dashboard like every other picture (collection "Universe selector")
 * and reach the phone the same way (bundled by `npm run images`, or remote
 * through a content snapshot).
 *
 * The registry keys every picture by an entity; these two use reserved ids
 * under the `era` kind (folder assets/images/eras/<id>/hero.webp), which no
 * archive entry can take. No imports: the indexer and the dashboard read
 * this file too.
 */
export type UniverseArtKey = 'naruto' | 'boruto';

export const UNIVERSE_ART_SLOTS: Record<UniverseArtKey, { kind: 'era'; id: string; role: 'hero'; name: string; kanji: string }> = {
  naruto: { kind: 'era', id: 'shinobi-universe-naruto', role: 'hero', name: 'Naruto universe · selector artwork', kanji: '忍' },
  boruto: { kind: 'era', id: 'shinobi-universe-boruto', role: 'hero', name: 'Boruto universe · selector artwork', kanji: '渦' },
};

/** Whether an image key is one of the selector's slots. */
export const isUniverseArtKey = (kind: string, id: string) => Object.values(UNIVERSE_ART_SLOTS).some((s) => s.kind === kind && s.id === id);
