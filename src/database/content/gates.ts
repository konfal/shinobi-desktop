import type { Citation, SpoilerGate } from '../types';

/**
 * Named story points shared by all content files, so one correction fixes
 * every place that uses it.
 *
 * Manga chapters were cross-checked in November 2026 against the chapter
 * index (ingestion/evidence/chapters.json — titles per chapter, arcs footnoted
 * to the official databooks) and per-sentence chapter footnotes on the wiki
 * (ingestion/raw/fandom). `GATE_EVIDENCE` records what each one rests on.
 *
 * Anime episode placements are PROVISIONAL (editorial memory, not yet
 * checked episode by episode). Gates without an `anime` key stay hidden for
 * anime-mode readers until a placement is verified — we never infer an
 * episode from a chapter.
 */
export const G = {
  start: { manga: 1, anime: { series: 'naruto', episode: 1 } },
  team7: { manga: 3, anime: { series: 'naruto', episode: 1 } },
  kakashi: { manga: 3, anime: { series: 'naruto', episode: 3 } },
  sharingan: { manga: 15, anime: { series: 'naruto', episode: 6 } },
  sasukeSharingan: { manga: 27 },
  chuninExams: { manga: 35, anime: { series: 'naruto', episode: 20 } },
  guy: { manga: 37, anime: { series: 'naruto', episode: 21 } },
  orochimaru: { manga: 45, anime: { series: 'naruto', episode: 27 } },
  hyugaCousins: { manga: 72 },
  leeVsGaara: { manga: 83, anime: { series: 'naruto', episode: 48 } },
  jiraiya: { manga: 91, anime: { series: 'naruto', episode: 52 } },
  chidori: { manga: 113 },
  gaaraFriend: { manga: 138 },
  itachiDebut: { manga: 139, anime: { series: 'naruto', episode: 80 } },
  akatsuki: { manga: 142, anime: { series: 'naruto', episode: 82 } },
  massacre: { manga: 146, anime: { series: 'naruto', episode: 84 } },
  amaterasu: { manga: 147, anime: { series: 'naruto', episode: 85 } },
  rasengan: { manga: 150, anime: { series: 'naruto', episode: 86 } },
  tsunade: { manga: 155, anime: { series: 'naruto', episode: 86 } },
  narutoRasengan: { manga: 168, anime: { series: 'naruto', episode: 94 } },
  sasukeLeaves: { manga: 181, anime: { series: 'naruto', episode: 109 } },
  valley: { manga: 218, anime: { series: 'naruto', episode: 131 } },
  shisui: { manga: 222 },
  kakashiGaiden: { manga: 239, anime: { series: 'shippuden', episode: 119 } },
  brothers: { manga: 385, anime: { series: 'shippuden', episode: 134 } },
  susanoo: { manga: 391, anime: { series: 'shippuden', episode: 136 } },
  itachiDeath: { manga: 393, anime: { series: 'shippuden', episode: 138 } },
  foundingStory: { manga: 399, anime: { series: 'shippuden', episode: 141 } },
  truth: { manga: 401, anime: { series: 'shippuden', episode: 142 } },
  minatoFather: { manga: 440, anime: { series: 'shippuden', episode: 168 } },
  uzumakiClan: { manga: 498 },
} satisfies Record<string, SpoilerGate>;

const wiki = (chapter: number, note: string): Citation => ({
  canon: 'manga', chapter, verification: 'cross-checked', confidence: 'medium', note,
});

/** What each named gate's chapter rests on (chapter titles from the official English edition, via the arc index). */
export const GATE_EVIDENCE: Partial<Record<keyof typeof G, Citation>> = {
  team7: wiki(3, 'Ch. 3 "Sasuke Uchiha!!" — the team is formed.'),
  sharingan: wiki(15, 'Ch. 15 "The Sharingan Revived!!" — Kakashi uncovers his Sharingan (corrected from 13).'),
  sasukeSharingan: wiki(27, 'Ch. 27 "Awakening…!!" — Sasuke awakens it fighting Haku (previously shared Kakashi\'s earlier gate).'),
  orochimaru: wiki(45, 'Ch. 45 "The Second Exam!!".'),
  jiraiya: wiki(91, 'Ch. 91 "Desiring Apprenticeship?!".'),
  chidori: wiki(113, 'Wiki overview of the technique is footnoted to ch. 113, Sasuke vs Gaara (previously gated at 83 — an early reveal).'),
  gaaraFriend: wiki(138, 'Ch. 138 "Konoha Crush, Ended!!".'),
  itachiDebut: wiki(139, 'Ch. 139 "That Person\'s Name is…!!".'),
  akatsuki: wiki(142, 'Ch. 142 "Kakashi vs. Itachi".'),
  shisui: wiki(222, 'Ch. 222 "Itachi\'s Doubt" — Shisui\'s death and the accusation (corrected from 221).'),
  kakashiGaiden: wiki(239, 'Ch. 239 "Side Story 1: Mission Start…!!".'),
  brothers: wiki(385, 'Ch. 385 "The Secret of the Mangekyō…!!"; arc "Fated Battle Between Brothers" begins at 384.'),
  susanoo: wiki(391, 'Itachi\'s Susanoo is footnoted to ch. 391.'),
  itachiDeath: wiki(393, 'Ch. 393 "My Eyes…!!".'),
  foundingStory: wiki(399, 'Ch. 399 "The Beginning of Everything!!".'),
  truth: wiki(401, 'Itachi\'s orders are footnoted to ch. 400; gate at 401 once the account is complete.'),
  minatoFather: wiki(440, 'Ch. 440 "A Conversation with the Fourth!!".'),
  uzumakiClan: wiki(498, 'Ch. 498 "Mum\'s Red Hair".'),
};
