import type { CorrectionMap } from '../corrections.ts';
import type { Citation, Gated, NinjaRank, RankRecord, StoryPeriod, VerificationStatus } from '../types';

import { editor, title, wiki } from './enrichmentKit.ts';

/**
 * Researched ninja ranks, per story period (canon audit, November 2026).
 *
 * The single editorial source for ranks: profiles, Chronicle, battle cards
 * and the assistant all read `Character.ranks`, assembled from this file
 * (researched, always wins) and ranks.generated.ts (tier-3 source listings,
 * `unverified`). See docs/CANON_AUDIT.md.
 *
 * Evidence rules used here:
 * - A chapter citation (`title`, `wiki`, `editor`) points at the manga page
 *   that shows or states the rank. None has been checked on the page by an
 *   editor yet, so every record is `needs_review` until approved in the
 *   admin dashboard (Canon audit page), which sets `verified`.
 * - Where only an official databook gives the rank (e.g. the Konoha 11's
 *   Part II ranks), `basis: 'databook'` and the citation names the databook;
 *   the promotions themselves are shown only in the anime (Shippūden 413).
 * - Where the story never states a rank, the record says `unknown` — nothing
 *   is filled in. "Sannin" is a title, not a rank.
 * - Being Hokage or Kazekage is an office (`position`), recorded separately
 *   from rank. Strength is never used as evidence.
 * - After-the-manga material (The Last, Gaiden, Boruto) is `post-series`,
 *   ungated (shown only with spoiler protection off) and labelled.
 */

type Opts = {
  position?: string;
  unit?: string;
  basis?: RankRecord['basis'];
  continuity?: RankRecord['continuity'];
  verification?: VerificationStatus;
  note?: string;
  /** Spoiler gate (manga chapter). Omit for a rank the character is introduced with. */
  at?: number;
  /** Disambiguates two records in one period (genin → chūnin). */
  suffix?: string;
};

const rec = (id: string, period: StoryPeriod, rank: NinjaRank, cites: Citation[], o: Opts = {}): Gated<RankRecord> => ({
  value: {
    rank,
    period,
    ...(o.position ? { position: o.position } : {}),
    ...(o.unit ? { unit: o.unit } : {}),
    basis: o.basis ?? 'shown',
    continuity: o.continuity ?? 'manga',
    verification: o.verification ?? 'needs_review',
    claim: `character:${id}:rank:${period}${o.suffix ? `:${o.suffix}` : ''}`,
    ...(o.note ? { note: o.note } : {}),
  },
  ...(period === 'post-series'
    ? { gateStatus: 'unverified' as const }
    : o.at ? { gate: { manga: o.at }, gateStatus: 'cited' as const } : {}),
  cites,
});

/* Citations beyond the shared kit. */
const databook = (work: string, note: string): Citation => ({
  canon: 'databook', work, verification: 'needs-review', confidence: 'medium', note,
});
const THIRD_DATABOOK = 'Naruto: Hiden: Tō no Sho (third official databook, 2008)';
const animeOnly = (episode: number, note: string): Citation => ({
  canon: 'anime-only', episode: { series: 'shippuden', episode }, verification: 'cross-checked', confidence: 'medium', note,
});
const sequel = (work: string, note: string): Citation => ({
  canon: 'boruto', work, verification: 'cross-checked', confidence: 'medium', note,
});
const movie = (work: string, note: string): Citation => ({
  canon: 'movie', work, verification: 'cross-checked', confidence: 'medium', note,
});
/** Rank evident from taking part in the Chūnin Exams, which are open only to genin. */
const examEntrant = (chapter: number) => editor(chapter, 'Takes part in the Chūnin Exams, which only genin may enter.');
const partTwoDatabook = (id: string, rank: NinjaRank, who: string, extra: Citation[] = [], o: Opts = {}) => rec(id, 'part-2', rank, [
  databook(THIRD_DATABOOK, `${who}'s Part II rank as listed in the databook; the page has not been checked by an editor.`),
  editor(245, 'Placed at the start of Part II: the manga never shows the promotion.'),
  ...extra,
], { basis: 'databook', continuity: 'databook', at: 245, ...o });
const exam413 = animeOnly(413, 'The promotion itself is shown only in the anime (Shippūden 413) — not manga canon.');

export const researchedRanks: Record<string, Gated<RankRecord>[]> = {
  /* ---------------- Team 7 ---------------- */
  naruto: [
    rec('naruto', 'part-1', 'genin', [editor(8, 'Kakashi passes Team 7 in the bell test.'), wiki(43, 'Naruto_Uzumaki', '"I don\'t care if I do get stuck as a genin…" (pages 16–17).')], { at: 43 }),
    rec('naruto', 'part-2', 'genin', [
      editor(245, 'No promotion is shown anywhere in Part II; he never retakes the Chūnin Exams.'),
      animeOnly(479, 'After the war Kakashi only considers promoting him — anime only.'),
    ], { basis: 'not-promoted', at: 245, note: 'Still a genin: the manga shows no promotion in Part II. His fighting strength does not change his rank.' }),
    rec('naruto', 'epilogue', 'kage', [
      title(700, 'Ch. 700 shows Naruto as the Seventh Hokage.'),
      sequel('Boruto: Naruto Next Generations, episode 48', 'Sequel anime: he was still a genin when chosen to succeed Kakashi.'),
    ], { position: 'Seventh Hokage', basis: 'position', at: 700, note: 'Became Hokage without any promotion to chūnin or jōnin being shown in the manga.' }),
  ],
  sasuke: [
    rec('sasuke', 'part-1', 'genin', [editor(8, 'Kakashi passes Team 7 in the bell test.')], { at: 8, note: 'Left Konoha at the end of Part I (ch. 181–183) and was never promoted.' }),
    rec('sasuke', 'part-2', 'genin', [editor(245, 'A defector from Konoha throughout Part II; no promotion exists.')], {
      basis: 'not-promoted', position: 'Missing-nin (left Konoha)', at: 245,
      note: 'His Konoha rank was never changed after he defected. Not a rank earned in Part II.',
    }),
    rec('sasuke', 'epilogue', 'unknown', [editor(699, 'Leaves Konoha on a journey at the end of the war; no rank is given.')], {
      basis: 'not-established', verification: 'unknown', at: 700,
      note: 'The manga does not state his rank after the war.',
    }),
  ],
  sakura: [
    rec('sakura', 'part-1', 'genin', [editor(8, 'Kakashi passes Team 7 in the bell test.')], { at: 8 }),
    partTwoDatabook('sakura', 'chunin', 'Sakura', [exam413]),
    rec('sakura', 'post-series', 'jonin', [movie('The Last: Naruto the Movie', 'Jōnin two years after the war.')], {
      continuity: 'movie', note: 'After the manga (The Last). Not her rank in the original story.',
    }),
  ],
  kakashi: [
    rec('kakashi', 'before-series', 'chunin', [wiki(244, 'Kakashi_Hatake', 'Chūnin at six (Kakashi Gaiden).')], { at: 244, suffix: 'chunin', note: 'Promoted to chūnin at six.' }),
    rec('kakashi', 'before-series', 'jonin', [title(239), wiki(239, 'Kakashi_Hatake', 'Promoted to jōnin on the day of the Kannabi Bridge mission.')], { at: 244, suffix: 'jonin', note: 'Promoted during the Third Shinobi World War.' }),
    rec('kakashi', 'part-1', 'jonin', [editor(4, 'Introduced as Team 7\'s jōnin leader.')], { at: 4 }),
    rec('kakashi', 'part-2', 'jonin', [wiki(315, 'Naruto_Uzumaki', 'Called a seasoned jōnin (page 11).')], { at: 315 }),
    rec('kakashi', 'epilogue', 'unknown', [title(700, 'Kakashi had served as the Sixth Hokage before Naruto.')], {
      position: 'Former Sixth Hokage', basis: 'position', at: 700,
      note: 'Served as the Sixth Hokage after the war; by ch. 700 Naruto has succeeded him. His rank after retiring is not stated.',
    }),
  ],

  /* ---------------- Konoha 11 ---------------- */
  'shikamaru-nara': [
    rec('shikamaru-nara', 'part-1', 'genin', [examEntrant(35)], { at: 35, suffix: 'genin' }),
    rec('shikamaru-nara', 'part-1', 'chunin', [wiki(172, 'Shikamaru_Nara', 'The only one of his class promoted in Part I (page 19).')], { at: 172, suffix: 'chunin', note: 'The only rookie promoted after the Chūnin Exams.' }),
    partTwoDatabook('shikamaru-nara', 'chunin', 'Shikamaru'),
    rec('shikamaru-nara', 'epilogue', 'unknown', [title(700, 'Shown as the Seventh Hokage\'s aide.')], { position: 'Aide to the Seventh Hokage', basis: 'position', at: 700, note: 'His rank in the epilogue is not stated.' }),
  ],
  neji: [
    rec('neji', 'part-1', 'genin', [examEntrant(36), wiki(79, 'Neji_Hyūga', 'Hailed the strongest genin (page 5).')], { at: 79 }),
    partTwoDatabook('neji', 'jonin', 'Neji', [exam413], { note: 'The only one of the Konoha 11 who is a jōnin in Part II. The manga never shows how; the anime has him promoted straight from genin.' }),
  ],
  hinata: [
    rec('hinata', 'part-1', 'genin', [examEntrant(36)], { at: 36 }),
    partTwoDatabook('hinata', 'chunin', 'Hinata', [exam413]),
  ],
  'rock-lee': [
    rec('rock-lee', 'part-1', 'genin', [examEntrant(36)], { at: 36 }),
    partTwoDatabook('rock-lee', 'chunin', 'Lee', [exam413]),
  ],
  tenten: [
    rec('tenten', 'part-1', 'genin', [examEntrant(36)], { at: 36 }),
    partTwoDatabook('tenten', 'chunin', 'Tenten', [exam413]),
  ],
  'ino-yamanaka': [
    rec('ino-yamanaka', 'part-1', 'genin', [examEntrant(35)], { at: 35 }),
    rec('ino-yamanaka', 'part-2', 'chunin', [wiki(530, 'Ino_Yamanaka', 'Had become a chūnin during the time skip.'), exam413], { at: 530 }),
  ],
  'choji-akimichi': [
    rec('choji-akimichi', 'part-1', 'genin', [examEntrant(35)], { at: 35 }),
    partTwoDatabook('choji-akimichi', 'chunin', 'Chōji', [exam413]),
  ],
  'kiba-inuzuka': [
    rec('kiba-inuzuka', 'part-1', 'genin', [examEntrant(35)], { at: 35 }),
    partTwoDatabook('kiba-inuzuka', 'chunin', 'Kiba', [exam413]),
  ],
  'shino-aburame': [
    rec('shino-aburame', 'part-1', 'genin', [examEntrant(35)], { at: 35 }),
    partTwoDatabook('shino-aburame', 'chunin', 'Shino', [exam413]),
    rec('shino-aburame', 'post-series', 'jonin', [sequel('Boruto: Naruto Next Generations, episode 6', 'A jōnin and Academy teacher in the sequel.')], { continuity: 'boruto', note: 'Sequel continuity only.' }),
  ],

  /* ---------------- Sand ---------------- */
  gaara: [
    rec('gaara', 'part-1', 'genin', [wiki(39, 'Gaara', 'Known abroad as a genin for completing B-rank missions (page 13).')], { at: 39 }),
    rec('gaara', 'part-2', 'kage', [title(249, 'Gaara acts as Kazekage defending Suna.')], { position: 'Fifth Kazekage', basis: 'position', at: 249 }),
  ],
  temari: [
    rec('temari', 'part-1', 'genin', [examEntrant(35)], { at: 35 }),
    rec('temari', 'part-2', 'jonin', [editor(246, 'Her first Part II appearance presents her as a jōnin and Suna\'s envoy to Konoha (per the wiki article, no footnote) — check the page.')], { at: 246 }),
  ],
  kankuro: [
    rec('kankuro', 'part-1', 'genin', [examEntrant(35)], { at: 35 }),
  ],

  /* ---------------- Teachers & elders ---------------- */
  'might-guy': [
    rec('might-guy', 'part-1', 'jonin', [editor(37, 'Introduced as Team Guy\'s jōnin leader.')]),
  ],
  'kurenai-yuhi': [
    rec('kurenai-yuhi', 'part-1', 'jonin', [wiki(43, 'Kurenai_Yūhi', 'Only recently promoted to jōnin when Team 8 was formed.')], { at: 43 }),
  ],
  'shikaku-nara': [
    rec('shikaku-nara', 'part-2', 'jonin', [wiki(612, 'Shikaku_Nara', 'Directs the Allied Forces\' strategy.')], { position: 'Jōnin Commander', at: 612 }),
  ],
  yamato: [
    rec('yamato', 'before-series', 'chunin', [wiki(291, 'Yamato', 'Made chūnin at six.')], { at: 291 }),
    rec('yamato', 'part-2', 'unknown', [wiki(285, 'Yamato', 'Anbu service under the code name Tenzō.')], {
      unit: 'ANBU', basis: 'not-established', verification: 'unknown', at: 285,
      note: 'Served in the ANBU and led Team Kakashi in Part II. ANBU is a unit, not a rank; his rank is not stated in the manga.',
    }),
  ],
  'obito-uchiha': [
    rec('obito-uchiha', 'before-series', 'chunin', [editor(239, 'A chūnin of Team Minato when Kakashi is promoted to jōnin.')], { at: 239 }),
  ],
  'rin-nohara': [
    rec('rin-nohara', 'before-series', 'chunin', [editor(239, 'A chūnin of Team Minato when Kakashi is promoted to jōnin.')], { at: 239 }),
  ],
  'kabuto-yakushi': [
    rec('kabuto-yakushi', 'part-1', 'genin', [editor(35, 'Enters the Chūnin Exams.'), wiki(89, 'Kabuto_Yakushi', 'Posing as a Konoha genin while spying for Orochimaru.')], {
      at: 89, note: 'Held the rank as cover: he was Orochimaru\'s spy, far stronger than a genin. Strength does not change the recorded rank.',
    }),
  ],
  'konohamaru-sarutobi': [
    rec('konohamaru-sarutobi', 'part-1', 'academy-student', [title(2)], { at: 2 }),
  ],

  /* ---------------- Sannin: a title, not a rank ---------------- */
  jiraiya: [
    rec('jiraiya', 'part-1', 'unknown', [editor(91, 'Introduced as one of the Legendary Sannin.')], {
      basis: 'not-established', verification: 'unknown', at: 91,
      note: '"Sannin" is a title Hanzō gave the three; the manga does not state Jiraiya\'s rank.',
    }),
  ],
  orochimaru: [
    rec('orochimaru', 'part-1', 'unknown', [editor(45, 'A rogue former Konoha shinobi.')], {
      basis: 'not-established', verification: 'unknown', position: 'Missing-nin', at: 45,
      note: '"Sannin" is a title, not a rank, and the manga does not state his rank. The source listing "ANBU" is a unit, not a rank.',
    }),
  ],
  tsunade: [
    rec('tsunade', 'part-1', 'unknown', [editor(155, 'Introduced as one of the Legendary Sannin.')], {
      basis: 'not-established', verification: 'unknown', at: 155, suffix: 'before-office',
      note: '"Sannin" is a title, not a rank; her rank before she became Hokage is not stated.',
    }),
    rec('tsunade', 'part-1', 'kage', [title(171, 'She accepts the office and becomes the Fifth Hokage.')], { position: 'Fifth Hokage', basis: 'position', at: 171, suffix: 'kage' }),
    rec('tsunade', 'part-2', 'kage', [editor(245, 'Hokage throughout Part II; Danzō acts in her place while she is unconscious after Pain\'s attack.')], { position: 'Fifth Hokage', basis: 'position', at: 245 }),
  ],

  /* ---------------- Hokage ---------------- */
  'hashirama-senju': [
    rec('hashirama-senju', 'before-series', 'kage', [wiki(626, 'Hashirama_Senju', 'Elected the first Hokage.')], { position: 'First Hokage', basis: 'position', at: 626 }),
  ],
  'tobirama-senju': [
    rec('tobirama-senju', 'before-series', 'kage', [title(621, 'Succeeded his brother as Hokage.', 'medium')], { position: 'Second Hokage', basis: 'position', at: 621 }),
  ],
  'hiruzen-sarutobi': [
    rec('hiruzen-sarutobi', 'before-series', 'kage', [wiki(126, 'Hiruzen_Sarutobi', 'Chosen as successor by the Second Hokage.')], { position: 'Third Hokage', basis: 'position', at: 126 }),
    rec('hiruzen-sarutobi', 'part-1', 'kage', [wiki(2, 'Naruto_Uzumaki', 'The Third Hokage forbids talk of the Nine-Tails (pages 13–14).')], {
      position: 'Third Hokage (second tenure)', basis: 'position', at: 2, note: 'Returned to office after the Fourth Hokage died; killed during the invasion of Konoha (ch. 137).',
    }),
  ],
  minato: [
    rec('minato', 'before-series', 'jonin', [editor(239, 'Leads Team Minato as its jōnin during the Third Shinobi World War.')], { at: 239, suffix: 'jonin' }),
    rec('minato', 'before-series', 'kage', [wiki(450, 'Minato_Namikaze', 'Chosen as the Fourth Hokage.')], { position: 'Fourth Hokage', basis: 'position', at: 450, suffix: 'kage' }),
  ],
  'danzo-shimura': [
    rec('danzo-shimura', 'part-2', 'unknown', [title(476)], {
      position: 'Acting Hokage (never inaugurated)', basis: 'position', verification: 'needs_review', at: 476,
      note: 'Appointed to act as Hokage after Pain\'s attack; killed in ch. 481 before taking office. The manga does not state his rank.',
    }),
  ],
};

/** Every researched claim id — used by tests and the audit to detect duplicates. */
export const researchedClaimIds = Object.values(researchedRanks).flatMap((rs) => rs.map((r) => r.value.claim));

/* ------------------------------------------------------------------ */
/* Occupations the source mixed across continuities                    */
/* ------------------------------------------------------------------ */

const fandom = (page: string, note: string, canon: Citation['canon'] = 'boruto'): Citation => ({
  canon, sourceTitle: 'Naruto Fandom wiki — article', url: `https://naruto.fandom.com/wiki/${page}`, verification: 'cross-checked', confidence: 'medium', note,
});

/** Applied by src/database/corrections.ts. */
export const occupationCorrections: CorrectionMap = {
  'shikamaru-nara': [
    { value: 'Planner for the Shinobi Union', continuity: 'post-series', cites: [fandom('Shikamaru_Nara', 'Chief coordinator of the Shinobi Union after the war (Blank Period).')] },
    { value: 'Head of the Nara Clan', continuity: 'post-series', cites: [fandom('Shikamaru_Nara', 'Clan head in the sequel era; not shown in the original manga.')] },
    { value: 'Hokage\'s Chief Aide', continuity: 'epilogue', cites: [title(700, 'Shown as the Seventh Hokage\'s aide.')] },
  ],
  'shino-aburame': [
    { value: 'Academy Teacher', continuity: 'post-series', cites: [sequel('Boruto: Naruto Next Generations, episode 6', 'An Academy teacher in the sequel.')] },
  ],
  tenten: [
    { value: 'Weapon Seller', continuity: 'post-series', cites: [fandom('Tenten', 'Opened her weapon shop years after the war.')] },
  ],
  'ino-yamanaka': [
    { value: 'Leader of the Konoha Barrier Team', continuity: 'post-series', cites: [fandom('Ino_Yamanaka', 'Leads the Barrier Team around the era of the Seventh Hokage.')] },
  ],
  'iruka-umino': [
    { value: 'Headmaster', continuity: 'post-series', cites: [sequel('Boruto: Naruto Next Generations, episode 5', 'Promoted to Academy headmaster years later.')] },
  ],
  darui: [
    { value: 'Raikage', continuity: 'post-series', cites: [fandom('Darui', 'Succeeds A as the Fifth Raikage after the war (Naruto Gaiden).')] },
  ],
};
