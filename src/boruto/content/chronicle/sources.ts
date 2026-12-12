/**
 * The Chronicle's source register: every source consulted for the timeline,
 * with the date it was read and what it could and could not confirm.
 * Articles cite these by key in their `provenance`.
 *
 * Research pass of 7 December 2026. The manga and anime themselves were not
 * read for this pass: chapter and episode references are checked against the
 * published listings below, which is why each reference records whether a
 * listing pins it to a chapter or only to a volume.
 */
export interface ChronicleSource {
  name: string;
  type: 'publisher' | 'listing' | 'reference';
  url: string;
  checked: string;
  /** What this source could confirm, and its limits. */
  scope: string;
}

export const CHRONICLE_SOURCES: Record<string, ChronicleSource> = {
  'wp-chapters': {
    name: 'Wikipedia — List of Boruto chapters',
    type: 'listing',
    url: 'https://en.wikipedia.org/wiki/List_of_Boruto_chapters',
    checked: '2026-12-07',
    scope: 'Chapter numbers, chapter titles, Japanese volume dates and per-volume plot summaries for Naruto Next Generations volumes 1–19 (chapters 1–75) and Two Blue Vortex volumes 1–6 (chapters 1–24). Volumes 7–9 and chapters 37–39 of Two Blue Vortex are listed by title only, with no summary. The volume 20 section (chapters 76–80) was read only through a secondary extraction.',
  },
  'wp-boruto': {
    name: 'Wikipedia — Boruto (plot, Part II)',
    type: 'reference',
    url: 'https://en.wikipedia.org/wiki/Boruto',
    checked: '2026-12-07',
    scope: 'Publication history (Weekly Shōnen Jump from 9 May 2016, V Jump from 20 July 2019, Two Blue Vortex from 21 August 2023) and the Part II plot summary.',
  },
  'wp-episodes': {
    name: 'Wikipedia — List of Boruto: Naruto Next Generations episodes (and its 52-episode subpages)',
    type: 'listing',
    url: 'https://en.wikipedia.org/wiki/List_of_Boruto:_Naruto_Next_Generations_episodes',
    checked: '2026-12-07',
    scope: 'Episode numbers, titles and Japanese air dates for all 293 episodes (5 April 2017 – 26 March 2023), with summaries for most. The listing does not label episodes as adapted or anime-original; those labels here come from comparing episode content with the chapter list.',
  },
  'wp-characters': {
    name: 'Wikipedia — List of Naruto characters (Boruto, Ōtsutsuki, Kara and Divine Tree sections)',
    type: 'reference',
    url: 'https://en.wikipedia.org/wiki/List_of_Boruto_characters',
    checked: '2026-12-08',
    scope: 'Redirects to the Naruto character list (revision 1390034275). Used to cross-check identities, Kara’s Inners and Outers, the cyborgs, and the Divine Trees’ chosen targets. It cites almost no chapter numbers, so it confirms who and what, never when. About a third of the page was read only through a secondary extraction; points resting on that part are marked partial. Its account of Eida’s Senrigan runs her charm and her far-sight together, so it was not used for Senrigan’s rules.',
  },
  'viz-vol20': {
    name: 'VIZ Media — Boruto: Naruto Next Generations, Vol. 20',
    type: 'publisher',
    url: 'https://www.viz.com/manga-books/manga/boruto-naruto-next-generations-volume-20-0/product/7931',
    checked: '2026-12-07',
    scope: 'Confirms volume 20 is the final volume of the first series (English release 6 August 2024) and that it contains the turning point Momoshiki warned of. Gives no chapter numbers.',
  },
  'viz-tbv': {
    name: 'VIZ Media — Boruto: Two Blue Vortex chapter page',
    type: 'publisher',
    url: 'https://www.viz.com/shonenjump/chapters/boruto-two-blue-vortex',
    checked: '2026-12-07',
    scope: 'Lists English volumes 5–7 only; no chapter numbers or dates. Could not confirm the latest chapter.',
  },
  'geekiary': {
    name: 'The Geekiary — Boruto: Two Blue Vortex manga issue reviews (26–30, 35–36)',
    type: 'reference',
    url: 'https://thegeekiary.com/boruto-two-blue-vortex-manga-issue-28-review-new-powers/134812',
    checked: '2026-12-07',
    scope: 'Post-release reviews with plot accounts of chapters 26, 27, 28, 29, 30 and (in one post) 35–36. A secondary source: the reviewer retells the chapter, and spells Sarada "Salad". No chapter text was read.',
  },
  'soapcentral': {
    name: 'Soap Central — Two Blue Vortex chapter recaps (25, 31)',
    type: 'reference',
    url: 'https://usa.soapcentral.com/anime/boruto-two-blue-vortex-chapter-31-mamushi-unleashes-chaos-shikamaru-takes-risky-gamble',
    checked: '2026-12-07',
    scope: 'Post-release recap of chapter 31, and search-result summaries of chapter 25 (Moegi revived with Matsuri’s Thorn Soul Bulb; Boruto’s offer to Momoshiki). Secondary; speculation in the articles was set aside.',
  },
  'animeexplained': {
    name: 'Anime Explained — Two Blue Vortex spoiler posts (32–34, 37–38)',
    type: 'reference',
    url: 'https://www.animeexplained.com/spoilers/inojin-wipes-out-the-mamushi-boruto-two-blue-vortex-chapter-33-spoilers/',
    checked: '2026-12-07',
    scope: 'Spoiler write-ups of chapters 32, 33, 34, 37 and 38 based on leaked pages. Headlines often overstate the body ("Konohamaru becomes the 9th Hokage" describes a proposal only), so only what the body states was used, and single-source points are marked.',
  },
  'ch39-reviews': {
    name: 'Chapter 39 reviews — Kyodai, DoubleSama, Game Rant',
    type: 'reference',
    url: 'https://kyodai.ghost.io/boruto-two-blue-vortex-chapter-39-review/',
    checked: '2026-12-07',
    scope: 'Three independent post-release write-ups of chapter 39 (also doublesama.com/boruto-two-blue-vortex-chapter-39 and gamerant.com/boruto-two-blue-vortex-chapter-39-code-end). They agree on the Ōhirume–Uzuhiko attack on Code and the escape, and disagree on Code’s state at the end. Game Rant dates the chapter 19 November 2026.',
  },
  'narutopedia-api': {
    name: 'Narutopedia — article wikitext through the MediaWiki API (action=parse)',
    type: 'reference',
    url: 'https://naruto.fandom.com/api.php',
    checked: '2026-12-08',
    scope: 'Wikitext of 22 Kara and Ōtsutsuki articles (Kara, Victor, Ōga, Deepa, Bug, Garō, Ao, Shinobi-Ware, Ōtsutsuki Cult, Koji Kashin, Amado Sanzu, Akebi Sanzu, Jigen, Isshiki, Momoshiki, Shibai, Delta, Ada, Daemon, Code, Boro, Human God Tree), read through the public API at 1.5 s between requests. The article pages themselves answer with a Cloudflare challenge (HTTP 403), which was not bypassed. A community wiki: its value is that most claims carry a footnote naming the chapter or episode, which is what is used here; claims without a footnote, and its interpretations, were not used. Licensed CC BY-SA; nothing was copied, the app’s text is written fresh.',
  },
};

/** Sources that were tried and could not be read, kept so the next pass does not repeat them blindly. */
export const UNREACHED_SOURCES: readonly { name: string; url: string; reason: string }[] = [
  { name: 'Narutopedia — article pages (HTML)', url: 'https://naruto.fandom.com/wiki/List_of_Story_Arcs', reason: 'HTTP 402 on 2026-12-07 and a Cloudflare challenge (HTTP 403) on 2026-12-08; not bypassed. The same wiki’s MediaWiki API is reachable and is used instead (narutopedia-api).' },
  { name: 'Sportskeeda — chapter 25 recap', url: 'https://www.sportskeeda.com/anime/boruto-two-blue-vortex-chapter-25-moegi-returns-boruto-proposes-deal-momoshiki', reason: 'HTTP 405 on 2026-12-07; chapter 25 rests on search-result summaries from several sites.' },
  { name: 'Wikipedia — List of Boruto: Two Blue Vortex chapters', url: 'https://en.wikipedia.org/wiki/List_of_Boruto:_Two_Blue_Vortex_chapters', reason: 'Does not exist (404); Two Blue Vortex is listed on the main chapter list.' },
];

/** The latest published chapter the Chronicle knows of, and how sure that is. */
export const LATEST_KNOWN = {
  tbvChapter: 39,
  title: 'Slaughter Him',
  note: 'Highest chapter on the Wikipedia chapter list on 7 December 2026 (chapters 37–39 not yet collected in a volume). Its magazine date was not stated and could not be confirmed on VIZ.',
} as const;
