/**
 * What the Manga Archive can and cannot answer, decided before retrieval.
 *
 * - Not in the manga: anime filler, films, novels and spin-offs. Listed by
 *   name with where they come from, so the reply can say so plainly instead
 *   of matching a manga chapter that merely shares a word.
 * - Not in the records: quantities nobody wrote down (exact chakra levels,
 *   heights, body counts), counted uses, and questions about the author's
 *   intentions. The archive holds what chapters show, not measurements.
 */
import { normalize } from '../../search/search.ts';

export interface OutOfCanon { terms: string[]; what: string; source: string }

/** Sources: the anime's filler episode lists and the films/novels' own credits (checked Dec 2026). */
export const OUT_OF_CANON: OutOfCanon[] = [
  { terms: ['land of tea', 'idate', 'idate morino', 'tea country'], what: 'the Land of Tea escort mission', source: 'anime-only filler (Naruto episodes 102–106)' },
  { terms: ['menma', 'road to ninja'], what: 'Menma', source: 'the film Road to Ninja: Naruto the Movie (2012)' },
  { terms: ['sora'], what: 'Sora', source: 'anime-only filler (Naruto Shippūden, Twelve Guardian Ninja arc)' },
  { terms: ['toneri', 'the last naruto the movie'], what: 'Toneri Ōtsutsuki', source: 'the film The Last: Naruto the Movie (2014)' },
  { terms: ['kawaki', 'isshiki', 'momoshiki'], what: 'that', source: 'Boruto, the sequel series, not the Naruto manga' },
  { terms: ['sasame', 'fuka', 'yukimaru', 'guren', 'kabuto s helmet'], what: 'that character', source: 'anime-only filler' },
  { terms: ['kurama clan', 'yakumo'], what: 'the Kurama clan', source: 'anime-only filler (Naruto episodes 152–157)' },
  { terms: ['akatsuchi s', 'hidden in the sea', 'mecha naruto', 'shinobi world war against the mecha'], what: 'that', source: 'anime-only filler' },
  { terms: ['shiranami', 'kurosuki', 'mukade', 'fuen', 'raiga'], what: 'that character', source: 'anime-only filler' },
  { terms: ['itachi shinden', 'kakashi hiden', 'sasuke shinden', 'shikamaru hiden', 'konoha hiden'], what: 'that story', source: 'a light novel, not the manga' },
];

const scan = (q: string) => ` ${normalize(q)} `;

export function outOfCanon(q: string): OutOfCanon | null {
  const n = scan(q);
  return OUT_OF_CANON.find((o) => o.terms.some((t) => n.includes(` ${normalize(t)} `))) ?? null;
}

export const incidentalDetailReason = 'The chapter records do not cover that kind of detail.';

/** Questions the chapter records cannot answer by their nature. Returns the reason, or null. */
export function unanswerableKind(q: string): string | null {
  const n = scan(q);
  if (/ (kishimoto|the author|mangaka|originally planned|original plan|was going to|intended to|writer s|editor s) /.test(n)) {
    return 'The archive records what the chapters show, not what the author planned or intended.';
  }
  if (/ (how tall|height|weight|how heavy|blood type|birthday|age in chapter) /.test(n)) {
    return 'The chapter records do not hold measurements such as height or weight; databooks list some of them, and SHINOBI has not imported those as chapter facts.';
  }
  if (/ (chakra level|power level|exact (chakra|power|strength|amount)|how strong exactly|how much chakra|chakra amount|percent) /.test(n)) {
    return 'The manga never measures chakra or power in numbers, so no chapter can answer that.';
  }
  if (/ how many (people|ninja|shinobi|soldiers|casualties|deaths|died|were killed) /.test(n) || / (death toll|body count|casualt) /.test(n)) {
    return 'No chapter gives a count of the dead, and SHINOBI does not estimate one.';
  }
  if (/ (hundredth|thousandth|\d+(st|nd|rd|th)) (time|use|rasengan|chidori|jutsu|clone) /.test(n) || / (the|his|her) (tenth|twentieth|fiftieth|hundredth) /.test(n)) {
    return 'The records do not count every use of a technique, so no chapter can be named as that one.';
  }
  if (/ (eat|ate|eats|eating|breakfast|lunch|dinner|wore|wearing) /.test(n) && !/ (ramen|ichiraku) /.test(n)) {
    return incidentalDetailReason;
  }
  return null;
}
