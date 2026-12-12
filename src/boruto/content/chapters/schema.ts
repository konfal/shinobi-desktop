/**
 * The Boruto chapter index: one record per chapter of the two Boruto manga
 * series, kept apart from the Naruto Manga Archive (src/database/manga),
 * whose chapters are 1–700 under the Naruto spoiler model. Boruto chapters
 * are gated by the Boruto progress tracks instead (content/spoilers.ts).
 *
 * A chapter is identified by its series AND its number. The series keys are
 * the ones every Boruto chapter reference already uses (`manga` for Naruto
 * Next Generations, `tbv` for Two Blue Vortex); the stable id joins them as
 * `nng-12` / `tbv-12`, so chapter 12 of one series can never be taken for
 * chapter 12 of the other.
 *
 * Facts only: numbers, titles, volumes, arcs and publication. No prose about
 * what happens lives here; what SHINOBI says about a chapter comes from the
 * references that cite it (index.ts → citationsOf).
 */
export type ChapterSeries = 'manga' | 'tbv';

/** One row of the generated index (chapters.generated.ts). */
export interface ChapterRow {
  series: ChapterSeries;
  number: number;
  /** English title. */
  title: string;
  /**
   * `official`: seen on MANGA Plus by SHUEISHA exactly as given.
   * `listed`: from Wikipedia's chapter list (which follows the VIZ volumes), confirmed
   * to exist and to sit in its volume by Narutopedia; not seen on an official page.
   */
  titleStatus: 'official' | 'listed';
  /** Japanese title. */
  kanji: string;
  romaji?: string;
  /** Japanese volume (tankōbon); absent while uncollected. */
  volume?: number;
  /** Narutopedia's arc name (a fan convention; Shueisha does not name arcs). */
  arc?: string;
  /** Simultaneous English release date on MANGA Plus (ISO date), where seen. */
  released?: string;
  /** V Jump issue month (YYYY-MM) from Narutopedia. Not a release date. */
  issue?: string;
}

export interface VolumeRow {
  series: ChapterSeries;
  volume: number;
  /** Japanese release (Wikipedia, citing Shueisha). */
  released?: string;
  /** English release (Wikipedia, citing VIZ). */
  englishReleased?: string;
}

/**
 * What kind of thing a reference points at. Shown as a small label and used
 * to group long reference lists. Set on a reference explicitly, or read from
 * its own note when the note says it outright ("First…", "…explained");
 * otherwise a reference is simply a `moment`, with no claim attached.
 */
export type ReferenceKind = 'introduction' | 'explanation' | 'limitation' | 'development' | 'revelation' | 'moment';
