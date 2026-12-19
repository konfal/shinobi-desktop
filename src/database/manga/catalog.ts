/**
 * The chapter catalog: every numbered chapter 1–700 with its verified title,
 * part and story arc. Facts only — no prose about events lives here.
 *
 * Sources
 * - Titles 1–699 and the arc ranges come from `content/chapters.generated.ts`
 *   (official English titles; arcs footnoted to the databooks — see
 *   ingestion/research-arcs.ts).
 * - `TITLE_OVERRIDES` fills the gaps that file had, each with its evidence.
 *
 * Conventions (documented in docs/MANGA_ARCHIVE.md)
 * - Part I = chapters 1–244. Kakashi Gaiden (239–244) was serialised between
 *   the parts and collected in volume 27, the last volume of Part I; it keeps
 *   its own arc but belongs to Part I. Part II = 245–700.
 * - Arc ranges follow the databooks exactly, as the generated index records
 *   them. Chapter 700 belongs to no databook arc; SHINOBI files it under an
 *   "Epilogue" arc and marks that arc's convention as `shinobi`.
 */
import { CHAPTER_TITLES, STORY_ARCS } from '../content/chapters.generated.ts';

export const TOTAL_CHAPTERS = 700;

export type PartId = 'part-1' | 'part-2';

export interface Part {
  id: PartId;
  label: string;
  kanji: string;
  range: [number, number];
  blurb: string;
}

export const PARTS: Part[] = [
  {
    id: 'part-1', label: 'Part I', kanji: '第一部', range: [1, 244],
    blurb: 'Academy dropout to genin: Team 7, the Chūnin Exams, the fall of the Third Hokage, and a friendship broken at the Valley of the End.',
  },
  {
    id: 'part-2', label: 'Part II', kanji: '第二部', range: [245, 700],
    blurb: 'Two and a half years later: Akatsuki hunts the tailed beasts, the Uchiha brothers collide, and the shinobi world goes to war.',
  },
];

export interface TitleOverride { title: string; evidence: string; status: 'verified' | 'needs-review' }

/** Titles missing from the generated index, with what each rests on. */
export const TITLE_OVERRIDES: Record<number, TitleOverride> = {
  429: {
    title: 'Know Pain',
    evidence: 'Blank in the generated index. "Know Pain" (Japanese 痛みを) appears in the Wikipedia chapter list for volume 46 and a second chapter guide (checked 17 Nov 2026). Confirm against the printed volume.',
    status: 'needs-review',
  },
  700: {
    title: 'Naruto Uzumaki!!',
    evidence: 'Missing from the generated index (it stops at 699). The final chapter repeats the first chapter\'s title, うずまきナルト!! — confirmed by several chapter guides and reviews of chapters 699–700 (checked 17 Nov 2026).',
    status: 'verified',
  },
};

/** Titles that look like placeholders but are the real, literal titles (so validation does not flag them). */
export const LITERAL_TITLES: Record<number, string> = {
  287: 'Untitled (無題, "Mudai") is the actual title.',
  310: '"Title" (タイトル) is the actual title.',
};

export interface Arc {
  id: string;
  title: string;
  part: PartId;
  range: [number, number];
  /** Original one-paragraph premise. Describes only how the arc opens. */
  premise: string;
  kanji: string;
  /** `databook`: range as published; `shinobi`: our own convention (documented). */
  convention: 'databook' | 'shinobi';
  source?: string;
  url?: string;
}

const slugify = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Original premises, keyed by arc title. Each says only how the arc begins. */
const PREMISES: Record<string, { premise: string; kanji: string }> = {
  'Prologue — Land of Waves': { kanji: '波', premise: 'Naruto graduates, Team 7 forms under Kakashi, and a simple escort job to the Land of Waves turns into their first real fight.' },
  'Chūnin Exams': { kanji: '試', premise: 'Genin from several villages gather in Konoha for the promotion exams — a written test, a survival trial in a forest, and a tournament.' },
  'Konoha Crush': { kanji: '崩', premise: 'The final round of the exams becomes the cover for an invasion of the Leaf.' },
  'Search for Tsunade': { kanji: '探', premise: 'Two strangers in dark cloaks come looking for Naruto, while Jiraiya sets out to bring home the one person who could lead the village.' },
  'Sasuke Recovery Mission': { kanji: '奪', premise: 'Sasuke weighs what his bonds in the Leaf are worth against the power he wants, and a squad of genin is sent after him.' },
  'Kakashi Gaiden': { kanji: '外', premise: 'A side story set during a past war, following a young Kakashi on his first mission as a team leader.' },
  'Kazekage Rescue Mission': { kanji: '風', premise: 'Naruto returns after two and a half years of training, just as Akatsuki strikes at the Village Hidden in the Sand.' },
  'Tenchi Bridge Reconnaissance Mission': { kanji: '橋', premise: 'A new Team Kakashi, with two unfamiliar members, follows a lead that might bring them to Sasuke.' },
  'Akatsuki Suppression Mission': { kanji: '討', premise: 'Akatsuki pairs begin hunting in the Land of Fire, and the Leaf answers with new teams and new training.' },
  'Itachi Pursuit Mission': { kanji: '追', premise: 'Sasuke breaks with his teacher and assembles a team of his own, while the Leaf races to reach him first.' },
  'Tale of Jiraiya the Gallant': { kanji: '豪', premise: 'Jiraiya goes alone into a rain-soaked village to find Akatsuki\'s leader.' },
  'Fated Battle Between Brothers': { kanji: '兄', premise: 'The long-promised confrontation between Sasuke and his brother finally arrives.' },
  "Pain's Assault": { kanji: '襲', premise: 'Naruto trains on Mount Myōboku while the enemy he has been warned about marches on Konoha.' },
  'Five Kage Summit': { kanji: '五', premise: 'The leaders of the five great villages meet in neutral territory to decide how to answer Akatsuki.' },
  'Fourth Shinobi World War: Countdown': { kanji: '備', premise: 'The villages unite and prepare for open war, and Naruto is sent somewhere out of the way.' },
  'Fourth Shinobi World War: Confrontation': { kanji: '戦', premise: 'The Allied Shinobi Forces take the field against an army that includes the dead.' },
  'Fourth Shinobi World War: Climax': { kanji: '極', premise: 'The war\'s fronts collapse toward one battlefield and one enemy.' },
  "Birth of the Ten-Tails' Jinchūriki": { kanji: '十', premise: 'The struggle over the Ten-Tails reaches its decisive turn.' },
  'Kaguya Ōtsutsuki Strikes': { kanji: '輝', premise: 'A power older than the shinobi world itself enters the fight.' },
  Epilogue: { kanji: '終', premise: 'Years later, a look at the world the war left behind.' },
};

export const ARCS: Arc[] = [
  ...STORY_ARCS.map((a): Arc => {
    const meta = PREMISES[a.title] ?? { premise: '', kanji: '章' };
    const part: PartId = a.chapters[1] <= 244 ? 'part-1' : 'part-2';
    return {
      id: slugify(a.title), title: a.title, part, range: a.chapters, premise: meta.premise, kanji: meta.kanji,
      convention: 'databook', source: a.source, url: a.url,
    };
  }),
  {
    id: 'epilogue', title: 'Epilogue', part: 'part-2', range: [700, 700], premise: PREMISES.Epilogue.premise, kanji: PREMISES.Epilogue.kanji,
    convention: 'shinobi', source: 'SHINOBI convention: chapter 700 is outside every databook arc.',
  },
];

/** The arc a chapter belongs to under SHINOBI's convention (exactly one for 1–700). */
export function arcFor(n: number): Arc | undefined {
  return ARCS.find((a) => n >= a.range[0] && n <= a.range[1]);
}

export function partFor(n: number): PartId {
  return n <= 244 ? 'part-1' : 'part-2';
}

export type TitleStatus = 'verified' | 'needs-review' | 'missing';

export function titleFor(n: number): { title: string | null; status: TitleStatus; evidence?: string } {
  const o = TITLE_OVERRIDES[n];
  if (o) return { title: o.title, status: o.status, evidence: o.evidence };
  const t = CHAPTER_TITLES[n]?.trim();
  if (!t) return { title: null, status: 'missing' };
  return { title: t, status: 'verified', evidence: LITERAL_TITLES[n] };
}

/** The anime episodes an arc's adaptation spans, when the index records them (used for anime-mode spoilers). */
const episodesByArc = new Map(STORY_ARCS.map(a => [slugify(a.title), a]));

export function arcEpisodes(arc: Arc): { series: 'naruto' | 'shippuden'; range: [number, number] } | undefined {
  const raw = episodesByArc.get(arc.id);
  return raw?.episodes && raw.series ? { series: raw.series, range: raw.episodes } : undefined;
}
