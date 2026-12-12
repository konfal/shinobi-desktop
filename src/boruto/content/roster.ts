import { G, at, p, tbv } from './kit.ts';
import type { BorutoEntry } from './schema.ts';

/**
 * Knowledge pass of 7 December 2026: the families, clans, Kage, techniques
 * and Two Blue Vortex figures the first catalogue left out.
 *
 * Rules this file keeps (see docs/BORUTO_COVERAGE.md):
 * - A family link is written only where the story states the relationship.
 *   A shared surname is never enough; where lineage is only through a
 *   parent (Boruto and Himawari are Hyūga by their mother) the link is
 *   `related`, not `member`.
 * - Material from Two Blue Vortex chapters 25–39 rests on chapter reviews and
 *   recaps (the Chronicle's source register, status "partial"), not on the
 *   chapters themselves. Anything only one review states is kept out of the
 *   catalogue or said plainly as uncertain; open questions are in the audit.
 * - Links are declared once. The catalogue reads them from both sides.
 */

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

export const moreCharacters: BorutoEntry[] = [
  {
    id: 'sakura-uchiha', kind: 'character', name: 'Sakura Uchiha', nameJp: 'うちはサクラ',
    aliases: [{ value: 'Sakura Haruno' }],
    kanji: '桜', kanjiMeaning: 'Cherry blossom — her name',
    tagline: 'Sarada’s mother, one of Konoha’s finest medical ninja.',
    canonical: { kind: 'character', id: 'sakura' }, era: 'new-generation', importance: 'supporting', sources: ['manga', 'anime', 'tbv'],
    overview: [
      p('Born Sakura Haruno and a member of Naruto and Sasuke’s original Team 7, Sakura is married to Sasuke Uchiha and raises their daughter Sarada in Konoha while Sasuke is away. She is one of the village’s leading medical ninja.'),
      p('In Two Blue Vortex she looks after Moegi when Moegi is freed from her tree, and treats Sarada’s strained eyes, warning what overusing the Mangekyō costs.', tbv(34)),
    ],
    facts: [{ label: 'Village', value: 'Konohagakure' }, { label: 'Speciality', value: 'Medical ninjutsu' }],
    links: [
      { to: 'sasuke-uchiha', type: 'family', note: 'Husband' },
      { to: 'sarada-uchiha', type: 'family', note: 'Daughter' },
      { to: 'uchiha-clan', type: 'member', note: 'By marriage' },
      { to: 'naruto-uzumaki', type: 'teammate', note: 'The original Team 7' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'hiashi-hyuga', kind: 'character', name: 'Hiashi Hyūga', nameJp: '日向ヒアシ',
    kanji: '宗', kanjiMeaning: 'Head — the clan’s main house',
    tagline: 'Head of the Hyūga clan, and Boruto and Himawari’s grandfather.',
    canonical: { kind: 'character', id: 'hiashi-hyuga' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('The head of the Hyūga clan’s main house. He is the father of Hinata and Hanabi, which makes him the grandfather of Boruto and Himawari. He has the Byakugan and fights with the Gentle Fist.')],
    facts: [{ label: 'Clan', value: 'Hyūga (head of the main house)' }, { label: 'Village', value: 'Konohagakure' }],
    links: [
      { to: 'hyuga-clan', type: 'leader', note: 'Head of the clan' },
      { to: 'hinata-uzumaki', type: 'family', note: 'Daughter' },
      { to: 'hanabi-hyuga', type: 'family', note: 'Daughter' },
      { to: 'boruto-uzumaki', type: 'family', note: 'Grandson' },
      { to: 'himawari-uzumaki', type: 'family', note: 'Granddaughter' },
      { to: 'byakugan', type: 'user', note: 'Hyūga dōjutsu' },
      { to: 'gentle-fist', type: 'user', note: 'Hyūga style' },
    ],
  },
  {
    id: 'hanabi-hyuga', kind: 'character', name: 'Hanabi Hyūga', nameJp: '日向ハナビ',
    kanji: '花', kanjiMeaning: 'Flower — from hanabi, “fireworks”',
    tagline: 'Hinata’s younger sister, of the Hyūga main house.',
    canonical: { kind: 'character', id: 'hanabi-hyuga' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('Hinata’s younger sister and Hiashi’s second daughter, a Hyūga of the main house. She is aunt to Boruto and Himawari.')],
    facts: [{ label: 'Clan', value: 'Hyūga' }, { label: 'Village', value: 'Konohagakure' }],
    links: [
      { to: 'hinata-uzumaki', type: 'family', note: 'Older sister' },
      { to: 'hyuga-clan', type: 'member', note: 'Main house' },
      { to: 'boruto-uzumaki', type: 'family', note: 'Nephew' },
      { to: 'himawari-uzumaki', type: 'family', note: 'Niece' },
      { to: 'byakugan', type: 'user', note: 'Hyūga dōjutsu' },
      { to: 'gentle-fist', type: 'user', note: 'Hyūga style' },
    ],
  },
  {
    id: 'kakashi-hatake', kind: 'character', name: 'Kakashi Hatake', nameJp: 'はたけカカシ',
    kanji: '六', kanjiMeaning: 'Six — the Sixth Hokage',
    tagline: 'The Sixth Hokage, who handed the office to Naruto.',
    canonical: { kind: 'character', id: 'kakashi' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('Naruto, Sasuke and Sakura’s old teacher. He served as the Sixth Hokage before Naruto, and in the Boruto era he is retired from the office.')],
    facts: [{ label: 'Former position', value: 'Sixth Hokage' }, { label: 'Village', value: 'Konohagakure' }],
    links: [
      { to: 'naruto-uzumaki', type: 'student', note: 'Taught him' },
      { to: 'sasuke-uchiha', type: 'student', note: 'Taught him' },
      { to: 'sakura-uchiha', type: 'student', note: 'Taught her' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'temari', kind: 'character', name: 'Temari', nameJp: 'テマリ',
    aliases: [{ value: 'Temari Nara' }],
    kanji: '扇', kanjiMeaning: 'Fan — her weapon',
    tagline: 'Shikadai’s mother, born in the Hidden Sand.',
    canonical: { kind: 'character', id: 'temari' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('Gaara and Kankurō’s elder sister, from Sunagakure. She married Shikamaru Nara and lives in Konoha, where they raise their son Shikadai.')],
    links: [
      { to: 'shikamaru-nara', type: 'family', note: 'Husband' },
      { to: 'shikadai-nara', type: 'family', note: 'Son' },
      { to: 'gaara', type: 'family', note: 'Younger brother' },
      { to: 'kankuro', type: 'family', note: 'Younger brother' },
      { to: 'sunagakure', type: 'member', note: 'Born there' },
    ],
  },
  {
    id: 'kankuro', kind: 'character', name: 'Kankurō', nameJp: 'カンクロウ',
    kanji: '傀', kanjiMeaning: 'Puppet — his craft',
    tagline: 'Gaara’s brother, a puppet master of the Hidden Sand.',
    canonical: { kind: 'character', id: 'kankuro' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('A Sunagakure puppet master, brother to Gaara and Temari, who serves the Sand under his brother.')],
    links: [
      { to: 'gaara', type: 'family', note: 'Younger brother' },
      { to: 'sunagakure', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'ino-yamanaka', kind: 'character', name: 'Ino Yamanaka', nameJp: '山中いの',
    kanji: '心', kanjiMeaning: 'Mind — the Yamanaka techniques',
    tagline: 'Inojin’s mother, of the Yamanaka clan.',
    canonical: { kind: 'character', id: 'ino-yamanaka' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('Of the Yamanaka clan and Shikamaru and Chōji’s old teammate. She is married to Sai, and their son Inojin inherits her clan’s mind techniques.')],
    links: [
      { to: 'sai', type: 'family', note: 'Husband' },
      { to: 'inojin-yamanaka', type: 'family', note: 'Son' },
      { to: 'yamanaka-clan', type: 'member', note: 'Clan' },
      { to: 'mind-transfer', type: 'user', note: 'Clan technique' },
    ],
  },
  {
    id: 'sai', kind: 'character', name: 'Sai', nameJp: 'サイ',
    aliases: [{ value: 'Sai Yamanaka' }],
    kanji: '画', kanjiMeaning: 'Picture — his ink drawings',
    tagline: 'Inojin’s father, whose drawings come to life.',
    canonical: { kind: 'character', id: 'sai' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    overview: [p('Once of the Root, now married to Ino. Inojin inherits his ink-drawing technique, bringing painted beasts to life.')],
    links: [
      { to: 'ino-yamanaka', type: 'family', note: 'Wife' },
      { to: 'inojin-yamanaka', type: 'family', note: 'Son' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'choji-akimichi', kind: 'character', name: 'Chōji Akimichi', nameJp: '秋道チョウジ',
    kanji: '倍', kanjiMeaning: 'Multiply — the Akimichi expansion',
    tagline: 'Chōchō’s father, head of the Akimichi.',
    canonical: { kind: 'character', id: 'choji-akimichi' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('Shikamaru and Ino’s old teammate. He married Karui of Kumogakure, and their daughter Chōchō carries the Akimichi techniques into the new Ino–Shika–Chō.')],
    links: [
      { to: 'chocho-akimichi', type: 'family', note: 'Daughter' },
      { to: 'akimichi-clan', type: 'member', note: 'Clan' },
    ],
  },
  {
    id: 'rock-lee', kind: 'character', name: 'Rock Lee', nameJp: 'ロック・リー',
    kanji: '体', kanjiMeaning: 'Body — pure taijutsu',
    tagline: 'Taijutsu master, and Metal Lee’s father.',
    canonical: { kind: 'character', id: 'rock-lee' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('Konoha’s great taijutsu specialist, who fights without ninjutsu or genjutsu. His son Metal Lee is in Boruto’s generation.')],
    links: [
      { to: 'metal-lee', type: 'family', note: 'Son' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'metal-lee', kind: 'character', name: 'Metal Lee', nameJp: 'メタル・リー',
    kanji: '鋼', kanjiMeaning: 'Steel — from metal',
    tagline: 'Rock Lee’s son, a taijutsu genin of Boruto’s generation.',
    canonical: { kind: 'character', id: 'metal-lee' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('Rock Lee’s son and one of Boruto’s classmates. Like his father he fights with taijutsu.')],
    links: [{ to: 'boruto-uzumaki', type: 'ally', note: 'Classmate' }, { to: 'konoha', type: 'member', note: 'Village' }],
  },
  {
    id: 'moegi-kazamatsuri', kind: 'character', name: 'Moegi Kazamatsuri', nameJp: '風祭モエギ',
    kanji: '萌', kanjiMeaning: 'Sprout — her name',
    tagline: 'Konohamaru’s childhood teammate, now a jōnin.',
    canonical: { kind: 'character', id: 'moegi-kazamatsuri' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    overview: [
      p('One of Konohamaru’s childhood teammates, now a jōnin of Konoha.'),
      p('In Two Blue Vortex she is among the people turned into trees, and one of the Shinju, Matsuri, takes her likeness.', tbv(24)),
      p('Konohamaru brings her back using Matsuri’s Thorn Soul Bulb. Weak from her time as a tree, she needs rest.', tbv(25)),
    ],
    links: [
      { to: 'konohamaru-sarutobi', type: 'teammate', note: 'Childhood teammate' },
      { to: 'matsuri', type: 'related', note: 'Matsuri took her likeness', gate: tbv(24) },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'orochimaru', kind: 'character', name: 'Orochimaru', nameJp: '大蛇丸',
    kanji: '蛇', kanjiMeaning: 'Snake',
    tagline: 'The Sannin whose child is Mitsuki.',
    canonical: { kind: 'character', id: 'orochimaru' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('One of the Legendary Sannin, a former enemy of Konoha who now lives under its watch. Mitsuki is his child and left him to find his own way.')],
    links: [{ to: 'mitsuki', type: 'family', note: 'Child' }],
  },
  {
    id: 'kurotsuchi', kind: 'character', name: 'Kurotsuchi', nameJp: '黒ツチ',
    kanji: '土', kanjiMeaning: 'Earth — the Tsuchikage',
    tagline: 'The Fourth Tsuchikage of the Hidden Stone.',
    canonical: { kind: 'character', id: 'kurotsuchi' }, era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime'], gate: G.momoshiki,
    overview: [p('Ōnoki’s granddaughter and successor, the Fourth Tsuchikage. She is one of the Five Kage who fight Momoshiki and Kinshiki at the Chūnin Exams.')],
    links: [{ to: 'naruto-uzumaki', type: 'ally', note: 'Fellow Kage' }, { to: 'iwagakure', type: 'leader', note: 'Fourth Tsuchikage' }, { to: 'momoshiki-attack', type: 'participant', note: 'One of the Five Kage' }],
  },
  {
    id: 'darui', kind: 'character', name: 'Darui', nameJp: 'ダルイ',
    kanji: '雷', kanjiMeaning: 'Thunder — the Raikage',
    tagline: 'The Fifth Raikage of the Hidden Cloud.',
    canonical: { kind: 'character', id: 'darui' }, era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime'], gate: G.momoshiki,
    overview: [p('The Fifth Raikage of Kumogakure, one of the Five Kage who fight Momoshiki and Kinshiki at the Chūnin Exams.')],
    links: [{ to: 'naruto-uzumaki', type: 'ally', note: 'Fellow Kage' }, { to: 'kumogakure', type: 'leader', note: 'Fifth Raikage' }, { to: 'momoshiki-attack', type: 'participant', note: 'One of the Five Kage' }],
  },
  {
    id: 'chojuro', kind: 'character', name: 'Chōjūrō', nameJp: '長十郎',
    kanji: '水', kanjiMeaning: 'Water — the Mizukage',
    tagline: 'The Sixth Mizukage of the Hidden Mist.',
    canonical: { kind: 'character', id: 'chojuro' }, era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime'], gate: G.momoshiki,
    overview: [p('One of the Seven Ninja Swordsmen of the Mist and now the Sixth Mizukage, one of the Five Kage who fight Momoshiki and Kinshiki at the Chūnin Exams.')],
    links: [{ to: 'naruto-uzumaki', type: 'ally', note: 'Fellow Kage' }, { to: 'kirigakure', type: 'leader', note: 'Sixth Mizukage' }, { to: 'momoshiki-attack', type: 'participant', note: 'One of the Five Kage' }],
  },
  {
    id: 'ryu', kind: 'character', name: 'Ryū', nameJp: 'リュウ',
    kanji: '竜', kanjiMeaning: 'Dragon — from his name',
    tagline: 'A Shinju who attacks the Hidden Sand.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(24),
    overview: [p('One of the Shinju. He and Matsuri fight Sarada, Mitsuki and Konohamaru in the Hidden Sand.')],
    links: [{ to: 'shinju', type: 'member', note: 'One of them' }, { to: 'battle-for-suna', type: 'participant', note: 'Attacker' }, { to: 'sarada-uchiha', type: 'opponent', note: 'Fought in the Sand' }],
  },
  {
    id: 'matsuri', kind: 'character', name: 'Matsuri', nameJp: 'マツリ',
    kanji: '祭', kanjiMeaning: 'Festival — from her name',
    tagline: 'A Shinju in the likeness of Moegi.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(24),
    overview: [
      p('One of the Shinju, grown in the likeness of Moegi, one of the people turned into trees. Childlike and trusting, she is betrayed by Konohamaru in the Hidden Sand.'),
      p('Her Thorn Soul Bulb is what Konohamaru uses to bring Moegi back.', tbv(25)),
    ],
    links: [
      { to: 'shinju', type: 'member', note: 'One of them' },
      { to: 'battle-for-suna', type: 'participant', note: 'Attacker' },
      { to: 'konohamaru-sarutobi', type: 'opponent', note: 'He betrayed her trust' },
    ],
  },
  {
    id: 'mamushi', kind: 'character', name: 'Mamushi', nameJp: 'マムシ',
    kanji: '蝮', kanjiMeaning: 'Viper — from his name',
    tagline: 'A Shinju who multiplies into a swarm.',
    era: 'two-blue-vortex', importance: 'supporting', sources: ['tbv'], gate: tbv(28),
    overview: [
      p('One of the Shinju. Kashin Koji foresees his attack on Konoha. He divides into copies that share his chakra, and the more there are, the less each can think for itself.'),
      p('His copies share one consciousness. Inojin takes control of one through the Mind Transfer and, through it, of them all; the swarm is destroyed.', tbv(33)),
    ],
    links: [
      { to: 'shinju', type: 'member', note: 'One of them' },
      { to: 'shinju-division', type: 'user', note: 'His power' },
      { to: 'inojin-yamanaka', type: 'opponent', note: 'Took over his swarm', gate: tbv(33) },
    ],
  },
  {
    id: 'kobu', kind: 'character', name: 'Kobu', nameJp: 'コブ',
    aliases: [{ value: 'Lord Kobu' }],
    kanji: '吏', kanjiMeaning: 'Official',
    tagline: 'The Fire Daimyō’s chief advisor, sent to find a traitor in Konoha.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(26),
    overview: [
      p('Chief advisor to the Fire Daimyō, sent to Konoha to judge Shikamaru’s fitness as Hokage. He looks for a mole in the inner circle; efficient and a sharp interrogator, he sees shinobi as obsolete and is willing to bend the truth to be rid of them.'),
      p('Boruto saves him from Mamushi’s flames, but Kobu calls it a staged rescue. A sensor, Nishi, gives him evidence that Shikamaru passed Mitsuki the code to Boruto’s cuffs.', tbv(38)),
      p('He presses to remove Shikamaru as Hokage and proposes Konohamaru in his place. In the source reviews this remains a proposal.', tbv(38)),
      p('Kashin Koji tells Shikamaru that Kobu wants more than a new Hokage: an end to the shinobi system, with figureheads loyal to him in every village until then. That is Koji’s account; Kobu has not said it himself.', tbv(39)),
    ],
    links: [
      { to: 'shikamaru-nara', type: 'opponent', note: 'Investigates his leadership' },
      { to: 'land-of-fire', type: 'member', note: 'Feudal court' },
      { to: 'ikkyu-madoka', type: 'related', note: 'His chief advisor' },
    ],
  },
  {
    id: 'furuta', kind: 'character', name: 'Furuta', nameJp: 'フルタ',
    kanji: '書', kanjiMeaning: 'Book — the bookseller',
    tagline: 'A Konoha bookseller caught between Shikamaru and Jura.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(37),
    overview: [
      p('A bookseller in Konoha. Shikamaru asks him to keep Jura occupied while the village moves to rescue Sarada.'),
      p('He later asks Jura to kill Boruto. What he is and whose side he is on is not established in the sources read.', tbv(39)),
    ],
    links: [
      { to: 'shikamaru-nara', type: 'related', note: 'Asked to delay Jura' },
      { to: 'jura', type: 'related', note: 'Deals with him' },
      { to: 'konoha', type: 'located-in', note: 'His bookshop' },
    ],
  },
  // Coverage pass of 8 December 2026 (docs/BORUTO_KNOWLEDGE_MANIFEST.md).
  {
    id: 'garo', kind: 'character', name: 'Garō', nameJp: 'ガロウ',
    aliases: [{ value: 'Garo' }],
    kanji: '牙', kanjiMeaning: 'Fang — from the sound of his name',
    tagline: 'The Kara agent sent to bring Kawaki back.',
    era: 'kara', importance: 'minor', sources: ['manga', 'anime'], gate: G.kawaki,
    overview: [
      p('A Kara Outer, one of the agents Kashin Koji leaves to retrieve Kawaki. He reaches the boy in Konoha, calls him a “vessel” — the first time the word is used for him — and is killed by Kawaki’s Karma (chapter 24).'),
    ],
    links: [
      { to: 'kara', type: 'member', note: 'Outer' },
      { to: 'kawaki', type: 'opponent', note: 'Sent to take him back; killed by him' },
      { to: 'kawaki-arrives', type: 'participant', note: 'Comes for Kawaki' },
    ],
  },
  // Research pass 2 (8 December 2026): Kara and the Ōtsutsuki core. Cross-checked
  // between Narutopedia (read through its MediaWiki API, footnoted chapter and
  // episode numbers) and Wikipedia; see dossiers/passes.ts.
  {
    id: 'victor', kind: 'character', name: 'Victor', nameJp: 'ヴィクター',
    kanji: '杖', kanjiMeaning: 'Cane — the old man’s walking stick',
    tagline: 'An aged Inner of Kara, killed by one of his own.',
    era: 'kara', importance: 'minor', sources: ['manga', 'anime'], gate: G.kara,
    overview: [
      p('One of Kara’s Inners: an old man on a peg leg who keeps himself alive with a body that regenerates. In the manga he appears only at Kara’s meetings, projected from afar, and is never named there — the name comes from a V Jump profile.'),
      p('Kashin Koji kills him with a kunai and a fire that will not go out, shortly after a meeting of the Inners. The manga gives no reason; the anime says it was Jigen’s order.'),
    ],
    facts: [
      { label: 'Name source', value: 'V Jump (November 2019); unnamed in the manga' },
      { label: 'Anime role', value: 'Central villain of the Kara Actuation arc (episodes 157–187)' },
    ],
    links: [
      { to: 'kara', type: 'member', note: 'Inner' },
      { to: 'kashin-koji', type: 'opponent', note: 'Killed by him' },
      { to: 'jigen', type: 'related', note: 'Answered to him; in the anime, killed on his order' },
      { to: 'deepa', type: 'ally', note: 'Partner in the anime’s unauthorised tree project', gate: { anime: 187 } },
    ],
  },
  {
    id: 'deepa', kind: 'character', name: 'Deepa', nameJp: 'ディーパ',
    kanji: '鋼', kanjiMeaning: 'Steel — the carbon armour of his skin',
    tagline: 'An anime-only Inner of Kara who turns his skin to metal.',
    era: 'kara', importance: 'minor', sources: ['anime-only'], gate: { anime: 193 },
    overview: [
      p('An Inner of Kara who exists only in the anime. A killer without hesitation, he rearranges the carbon in his body so his skin turns hard and mirror-dark, and he can shape raw carbon around him into barrages.'),
      p('He works with Victor on a tree-growing project Kara never authorised, and dies before the arc is over. Victor blames the theft on him; Kara later recovers his body and learns from his restored brain that the traitor was Victor.'),
    ],
    facts: [
      { label: 'Numeral', value: 'VII, tattooed below his eyes' },
      { label: 'Appears in', value: 'Anime, Kara Actuation arc (from episode 157)' },
    ],
    links: [
      { to: 'kara', type: 'member', note: 'Inner' },
      { to: 'victor', type: 'ally', note: 'His partner in the tree project' },
    ],
  },
  {
    id: 'oga', kind: 'character', name: 'Ōga', nameJp: 'オーガ',
    aliases: [{ value: 'Oga' }, { value: 'Yatsume' }],
    kanji: '迷', kanjiMeaning: 'Maze — the labyrinth she builds for her captives',
    tagline: 'An anime-only former Inner who runs a deadly labyrinth.',
    era: 'code', importance: 'minor', sources: ['anime-only'], gate: { anime: 281 },
    overview: [
      p('A former Inner of Kara who exists only in the anime. Amado augmented her brain so she could help with his research into the human heart; when she tried to study Jigen’s, it was treated as treason, and she fled with part of her brain destroyed.'),
      p('Years later she traps a train’s passengers, Boruto among them, in a genjutsu labyrinth of “experiments”, hiding among them under the name Yatsume and speaking through a puppet.'),
    ],
    facts: [
      { label: 'Numeral', value: 'VIII, tattooed on her forehead' },
      { label: 'Appears in', value: 'Anime, episodes 276–281' },
    ],
    links: [
      { to: 'kara', type: 'member', note: 'Former Inner' },
      { to: 'amado', type: 'related', note: 'Augmented her brain' },
      { to: 'jigen', type: 'opponent', note: 'Destroyed part of her brain' },
      { to: 'boruto-uzumaki', type: 'opponent', note: 'One of her captives' },
    ],
  },
  {
    id: 'bug', kind: 'character', name: 'Bug', nameJp: 'バグ',
    kanji: '蟲', kanjiMeaning: 'Bug — his name, after a software fault',
    tagline: 'An old Kara Outer who guarded what Boro hid.',
    era: 'code', importance: 'minor', sources: ['manga', 'tbv'], gate: G.eida,
    overview: [
      p('A Kara Outer and Boro’s subordinate in his cult. Ordered to dispose of two cyborgs Jigen feared, Boro hid them instead in a base on the edge of the Land of Snow, and Bug kept watch.'),
      p('After Boro and Jigen are dead, Code forces Bug to lead him to them. Bug, mercenary and afraid, goes along, and ends up travelling with Code against his will.'),
      p('In the three-year gap a Claw Grime devours him. The Shinju Mamushi grows from the tree he becomes, and Bug dies when Mamushi’s Thorn Soul Bulb decays before Boruto can free him.', tbv(34)),
    ],
    links: [
      { to: 'kara', type: 'member', note: 'Outer' },
      { to: 'boro', type: 'related', note: 'Served him' },
      { to: 'code', type: 'related', note: 'Coerced into helping him' },
      { to: 'eida', type: 'related', note: 'Guarded her pod; fell under her charm' },
      { to: 'daemon', type: 'related', note: 'Woke him; was beaten by him' },
      { to: 'mamushi', type: 'related', note: 'Mamushi grew from the tree he became', gate: tbv(34) },
    ],
  },
  {
    id: 'shibai-otsutsuki', kind: 'character', name: 'Shibai Ōtsutsuki', nameJp: '大筒木シバイ',
    aliases: [{ value: 'Shibai' }],
    kanji: '神', kanjiMeaning: 'God — what the Ōtsutsuki believed he became',
    tagline: 'The Ōtsutsuki who evolved past having a body.',
    era: 'code', importance: 'supporting', sources: ['manga', 'tbv'], gate: at(75),
    overview: [
      p('An Ōtsutsuki who, over millennia, kept reviving himself through Karma and ate fruit after fruit, until his kind regarded him as a god. His powers, used without hand signs, were the first to be called shinjutsu.'),
      p('Amado believes he ascended to a higher plane and discarded his body; Momoshiki privately confirms it to Boruto. Kara had his remains, and Amado grafted his DNA into its cyborgs, which is where powers such as Eida’s and Daemon’s come from.'),
      p('Every Inner of Kara carried his DNA — including Kashin Koji, whose foresight comes from it.', tbv(13)),
    ],
    links: [
      { to: 'otsutsuki-clan', type: 'member', note: 'One of the clan' },
      { to: 'amado', type: 'related', note: 'Studied and grafted his remains' },
      { to: 'eida', type: 'related', note: 'Her powers come from his cells' },
      { to: 'daemon', type: 'related', note: 'His power comes from his cells' },
      { to: 'kashin-koji', type: 'related', note: 'His cells are the source of Koji’s foresight', gate: tbv(13) },
      { to: 'code', type: 'related', note: 'His cells are the source of Code’s Claw Marks', gate: tbv(13) },
    ],
  },
  {
    id: 'akebi', kind: 'character', name: 'Akebi', nameJp: 'アケビ',
    aliases: [{ value: 'Akebi Sanzu' }],
    kanji: '面', kanjiMeaning: 'Likeness — the face her clones share',
    tagline: 'Amado’s late daughter.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(36),
    overview: [
      p('Amado’s daughter, who died of a disease no doctor could cure. Rather than look for a cure, Amado tried to give her a new body: he cloned her and kept her memories — but each clone, Delta among them, woke as a different person.'),
      p('Bringing her back, whole, is what Amado has worked for ever since.'),
    ],
    links: [
      { to: 'amado', type: 'family', note: 'Her father' },
      { to: 'delta', type: 'related', note: 'A clone of her' },
    ],
  },
  // Research pass 3 (8 December 2026): the Ten-Tails line and Konoha's tool side.
  {
    id: 'katasuke-tono', kind: 'character', name: 'Katasuke Tōno', nameJp: '登野カタスケ',
    aliases: [{ value: 'Katasuke' }, { value: 'Katasuke Tono' }],
    kanji: '工', kanjiMeaning: 'Craft — the tool-maker',
    tagline: 'Konoha’s scientific ninja tool developer.',
    era: 'new-generation', importance: 'supporting', sources: ['manga', 'anime'], gate: G.exams,
    overview: [
      p('A tokubetsu jōnin who leads Konoha’s scientific ninja tool team. After the Fourth Shinobi World War he began by building prosthetics for its wounded; the gauntlet that loads techniques from scrolls is his work. Boruto often drops by his lab when he is upset.'),
      p('He presses Naruto to let tools into the Chūnin Exams, and is the one who hands Boruto the gauntlet that gets him disqualified.', G.momoshiki),
      p('He is under guard with his newest tools when Ao attacks the team protecting him. He also builds Naruto a prototype hand that absorbs ninjutsu, modelled on Momoshiki’s Rinnegan.', G.kara),
      p('Kawaki’s body proves beyond him; he admits that Amado is far ahead of him.', at(47, 220)),
    ],
    facts: [
      { label: 'Rank', value: 'Tokubetsu jōnin' },
      { label: 'Anime only', value: 'His recklessness before the exams is revealed as a Kara genjutsu, broken by Ino', gate: { anime: 193 } },
    ],
    links: [
      { to: 'scientific-ninja-tools', type: 'related', note: 'Their lead developer' },
      { to: 'konoha', type: 'located-in', note: 'His lab' },
      { to: 'boruto-uzumaki', type: 'ally', note: 'Confides in him; gave him the gauntlet' },
      { to: 'naruto-uzumaki', type: 'ally', note: 'Builds tools at his request' },
      { to: 'ao', type: 'opponent', note: 'Robbed by him', gate: G.kara },
      { to: 'amado', type: 'related', note: 'Works alongside him; admits he is the better scientist', gate: at(47, 220) },
      { to: 'momoshiki-attack', type: 'participant', note: 'His tools are in play', gate: G.momoshiki },
      { to: 'ao-ambush', type: 'participant', note: 'The developer under guard', gate: G.kara },
    ],
  },
  {
    id: 'mugino', kind: 'character', name: 'Mugino', nameJp: 'ムギノ',
    kanji: '岩', kanjiMeaning: 'Rock — the cave he brings down',
    tagline: 'A Konoha jōnin who dies in the ambush by Ao.',
    era: 'kara', importance: 'minor', sources: ['manga', 'anime'], gate: G.kara,
    overview: [
      p('A Konoha jōnin and Konohamaru’s comrade on a long mission to calm small wars abroad. Cornered with Team 7 in a cave by Ao, he collapses the cave on the enemy with Earth Release and dies of his wounds (chapters 17–21).'),
      p('Konohamaru later visits his grave and keeps him informed about the village.'),
    ],
    facts: [{ label: 'Anime backstory', value: 'A war orphan once forced to attempt Hiruzen’s assassination', gate: { anime: 193 } }],
    links: [
      { to: 'konohamaru-sarutobi', type: 'ally', note: 'His comrade' },
      { to: 'ao', type: 'opponent', note: 'Killed in his ambush' },
      { to: 'konoha', type: 'located-in', note: 'Buried in its cemetery' },
      { to: 'ao-ambush', type: 'participant', note: 'Dies in it' },
    ],
  },
  {
    id: 'tento-madoka', kind: 'character', name: 'Tento Madoka', nameJp: '円テントウ',
    aliases: [{ value: 'Tentō Madoka' }, { value: 'Tento' }],
    kanji: '札', kanjiMeaning: 'Card — the trading cards he collects',
    tagline: 'The lonely rich boy Boruto is hired to guard.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime'], gate: G.mujina,
    overview: [
      p('The son of a powerful, distant father. Spoiled and lonely, he hires Boruto as his bodyguard, plays cards with him and learns to throw a shuriken; Boruto gives him the Seventh Hokage card he was missing (chapter 12).'),
      p('The Mujina Bandits kidnap him for a ransom and the release of prisoners. Boruto goes after him alone — and in that fight his mark spreads for the first time, frightening the bandits’ leader.'),
    ],
    links: [
      { to: 'boruto-uzumaki', type: 'ally', note: 'His bodyguard and friend' },
      { to: 'mujina-bandits', type: 'opponent', note: 'Kidnapped him' },
      { to: 'mujina-bandits-mission', type: 'participant', note: 'The boy Boruto guards' },
    ],
  },
  {
    id: 'ten-tails', kind: 'character', name: 'Ten-Tails', nameJp: '十尾',
    aliases: [{ value: 'Juubi' }],
    kanji: '十', kanjiMeaning: 'Ten — its tails',
    tagline: 'A beast of vast chakra, kept by Kara.',
    era: 'kara', importance: 'major', sources: ['manga', 'anime', 'tbv'], gate: at(39, 205),
    overview: [
      p('A beast of vast chakra. Kara keeps one in a dimension of its own, and Jigen draws on its chakra.'),
      p('It is the beast from which a Divine Tree grows.', at(47, 220)),
      p('It is Isshiki’s seedling: fed an Ōtsutsuki, it would bloom into a tree and bear a chakra fruit.', at(55, 220)),
      p('After Isshiki’s death Code binds it, and once his limiters are gone he tears its flesh apart with his Claw Marks to make the Claw Grimes.', at(75)),
      p('What remained of it becomes Jura, the first of the Shinju.', tbv(14)),
    ],
    links: [
      { to: 'kara', type: 'related', note: 'Kept it' },
      { to: 'jigen', type: 'related', note: 'Drew on its chakra' },
      { to: 'isshiki-otsutsuki', type: 'related', note: 'His seedling', gate: at(55, 220) },
      { to: 'code', type: 'related', note: 'Bound it, then broke it apart', gate: at(75) },
      { to: 'jura', type: 'related', note: 'Its remains', gate: tbv(14) },
    ],
  },
  {
    id: 'ikkyu-madoka', kind: 'character', name: 'Ikkyū Madoka', nameJp: '円イッキュウ',
    aliases: [{ value: 'Ikkyu Madoka' }, { value: 'Fire Daimyō' }],
    kanji: '円', kanjiMeaning: 'Circle — Madoka, his family name',
    tagline: 'The Fire Daimyō, Tento’s busy father.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime', 'novel', 'tbv'], gate: G.mujina,
    overview: [
      p('The daimyō of the Land of Fire, a businesslike man who admires shinobi and treats Naruto as a friend. Work keeps him from his son Tento, whom he leaves to servants and gifts; when Tento is kidnapped he is frantic, and moved by what the boy learned from Boruto (chapters 12–13).'),
      p('Three years later he warns Konoha’s elders that those responsible will answer for the village’s failure to recapture Boruto, and sends his chief advisor, Kobu, to judge whether Shikamaru should stay on as Hokage.', tbv(26)),
    ],
    facts: [{ label: 'Rules', value: 'The Land of Fire' }],
    links: [
      { to: 'tento-madoka', type: 'family', note: 'Son' },
      { to: 'naruto-uzumaki', type: 'ally', note: 'Friends' },
      { to: 'land-of-fire', type: 'leader', note: 'Its daimyō' },
    ],
  },
  {
    id: 'homura-mitokado', kind: 'character', name: 'Homura Mitokado', nameJp: '水戸門ホムラ',
    kanji: '炎', kanjiMeaning: 'Flame — homura',
    tagline: 'One of Konoha’s two elders.',
    canonical: { kind: 'character', id: 'homura-mitokado' }, era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(24),
    overview: [p('A veteran councillor who, with Koharu Utatane, advises the Hokage. In Two Blue Vortex the Fire Daimyō holds the elders to account for Konoha’s failure to recapture Boruto.')],
    links: [{ to: 'koharu-utatane', type: 'ally', note: 'Fellow elder' }],
  },
  {
    id: 'koharu-utatane', kind: 'character', name: 'Koharu Utatane', nameJp: 'うたたねコハル',
    kanji: '春', kanjiMeaning: 'Spring — the haru of her name',
    tagline: 'One of Konoha’s two elders.',
    canonical: { kind: 'character', id: 'koharu-utatane' }, era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(24),
    overview: [p('A veteran councillor who, with Homura Mitokado, advises the Hokage. In Two Blue Vortex the Fire Daimyō holds the elders to account for Konoha’s failure to recapture Boruto.')],
  },
  {
    id: 'wasabi-izuno', kind: 'character', name: 'Wasabi Izuno', nameJp: '伊豆野ワサビ',
    kanji: '猫', kanjiMeaning: 'Cat — her cat-like style and tail',
    tagline: 'Boruto’s outspoken, cat-like classmate.',
    era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'], gate: at(1, 1),
    overview: [
      p('A classmate of Boruto’s, close to Sumire and best friends with Namida. Direct, energetic and quick to say what she thinks.'),
      p('The three of them form Team 15.', at(1, 38)),
      p('In the anime she fights with a fast, feral taijutsu and is one of the two fastest in her Academy class; her clan’s expectations weigh on her.', { anime: 37 }),
      p('In the anime she is later made a chūnin and becomes Team 15’s captain.', { anime: 251 }),
    ],
    facts: [{ label: 'Village', value: 'Konohagakure' }],
    links: [
      { to: 'namida-suzumeno', type: 'teammate', note: 'Team 15; best friend' },
      { to: 'sumire-kakei', type: 'teammate', note: 'Team 15' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'namida-suzumeno', kind: 'character', name: 'Namida Suzumeno', nameJp: '雀乃なみだ',
    kanji: '涙', kanjiMeaning: 'Tears — namida',
    tagline: 'Boruto’s timid classmate with a deafening voice.',
    era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'], gate: at(1, 1),
    overview: [
      p('Wasabi’s best friend: sweet, easily frightened, and loyal to her friends.'),
      p('The two are teammates on Team 15.', at(1, 38)),
      p('In the anime her parents almost stop her from becoming a shinobi; Shino, helped by Sarada, persuades them.', { anime: 38 }),
      p('In the anime her cry is a weapon that knocks out everyone nearby. She learns to focus it into a long-range shockwave, though that drains her chakra.', { anime: 96 }),
    ],
    facts: [{ label: 'Village', value: 'Konohagakure' }],
    links: [
      { to: 'sumire-kakei', type: 'teammate', note: 'Team 15' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'tsubaki-kurogane', kind: 'character', name: 'Tsubaki Kurogane', nameJp: '鉄ツバキ',
    kanji: '侍', kanjiMeaning: 'Samurai',
    tagline: 'An anime-only samurai who joins Team 15.',
    era: 'kara', importance: 'minor', sources: ['anime-only'], gate: { anime: 221 },
    overview: [
      p('A young samurai from the Land of Iron, trained by its general, who takes Sumire’s place on Team 15: the first samurai on a Konoha team. Disciplined and proud of the samurai way, she has to learn to fight as one of a team.'),
      p('She faces Sazanka, a former fellow pupil turned bandit, once her teammates convince her she must.', { anime: 231 }),
    ],
    links: [
      { to: 'wasabi-izuno', type: 'teammate', note: 'Team 15' },
      { to: 'namida-suzumeno', type: 'teammate', note: 'Team 15' },
    ],
  },
  {
    id: 'yodo', kind: 'character', name: 'Yodo', nameJp: 'ヨド',
    kanji: '砂', kanjiMeaning: 'Sand — her village',
    tagline: 'Shinki’s teammate from the Hidden Sand.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime', 'tbv'], gate: at(7, 66),
    overview: [
      p('A kunoichi of Suna on Shinki’s team, called the Sand’s great hope for the Chūnin Exams. She reaches the finals.'),
      p('Three years later she sees Shinki taken by a Claw Grime in Suna. Sent with Team 7 against Ryū, she reads his sand attacks with her sharp hearing. Ryū strikes her down, and she dies of her wounds, as Kashin Koji had foreseen.', tbv(24)),
    ],
    links: [
      { to: 'shinki', type: 'teammate', note: 'Team Shinki' },
      { to: 'araya', type: 'teammate', note: 'Team Shinki' },
      { to: 'sunagakure', type: 'member', note: 'Village' },
      { to: 'ryu', type: 'opponent', note: 'Killed by him', gate: tbv(24) },
    ],
  },
  {
    id: 'araya', kind: 'character', name: 'Araya', nameJp: 'アラヤ',
    kanji: '刀', kanjiMeaning: 'Blade — his long sword',
    tagline: 'Shinki’s other teammate, a Suna swordsman.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime', 'tbv'], gate: at(7, 66),
    overview: [
      p('A Suna shinobi on Shinki’s team who fights with a long sword and Wind Release.'),
      p('In the anime he can work other people’s puppets, as he does with Kankurō’s.', { anime: 122 }),
      p('Three years later he holds Yodo back when Shinki is taken by a Claw Grime. Sent with Team 7 against Ryū, he shields them from Ryū’s Iron Sand; afterwards he carries Yodo and Ryū’s Thorn Soul Bulb back to Suna to free Shinki.', tbv(25)),
    ],
    links: [
      { to: 'shinki', type: 'teammate', note: 'Team Shinki' },
      { to: 'sunagakure', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'kagura-karatachi', kind: 'character', name: 'Kagura Karatachi', nameJp: '枸橘かぐら',
    kanji: '霧', kanjiMeaning: 'Mist — his village',
    tagline: 'An anime-only Kirigakure swordsman and friend of Boruto’s.',
    era: 'new-generation', importance: 'minor', sources: ['anime-only'], gate: { anime: 26 },
    overview: [
      p('Grandson of the Fourth Mizukage, Yagura, and the Kirigakure shinobi who guides Boruto’s class on its school trip. Kind, and set on leaving the “Bloody Mist” behind, he is a gifted swordsman.'),
      p('The Sixth Mizukage picks him to inherit Hiramekarei, one of the Seven Ninja Swords.', { anime: 28 }),
      p('Later the Mizukage’s aide and a prison warden, he is mortally wounded in the Funato clan’s war on Kirigakure, and dies asking his friends to protect the village.', { anime: 244 }),
    ],
    links: [
      { to: 'boruto-uzumaki', type: 'ally', note: 'Friend from the school trip' },
      { to: 'kirigakure', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'urashiki-otsutsuki', kind: 'character', name: 'Urashiki Ōtsutsuki', nameJp: '大筒木ウラシキ',
    aliases: [{ value: 'Urashiki Otsutsuki' }],
    kanji: '浦', kanjiMeaning: 'Bay — from Urashima Tarō, the fisherman of the folktale he is named after',
    tagline: 'An anime-only Ōtsutsuki who fishes for chakra.',
    era: 'chunin-exams', importance: 'supporting', sources: ['anime-only'], gate: { anime: 66 },
    overview: [
      p('An Ōtsutsuki who appears only in the anime. He comes to Earth with Momoshiki and Kinshiki, joking where they are grim, but he is cruel underneath. His weapon is a fishing rod made of chakra: its hook pulls chakra out of a target, he keeps it in a gourd, and he can then use that person’s techniques.'),
      p('During the attack on the Chūnin Exams he stops Mitsuki from entering Sage Mode and takes his sage chakra for himself.'),
      p('Working alone afterwards, he hunts the tailed beasts’ chakra, beginning with Shukaku, and is held off by Gaara, Sasuke and the young shinobi escorting the One-Tail.', { anime: 127 }),
      p('His Rinnegan carries him between dimensions and, in its blue form, a few seconds back in time. He steals his clan’s relic Karasuki from Konoha to reach Naruto’s childhood and take the Nine-Tails’ chakra; Boruto and Sasuke follow him into the past.', { anime: 128 }),
      p('Beaten back, he eats his stored chakra and his own eyes and becomes a winged monster. Naruto and Boruto, with Jiraiya and Sasuke behind them, destroy him with a combined Rasengan.', { anime: 136 }),
    ],
    facts: [{ label: 'Clan', value: 'Ōtsutsuki' }, { label: 'Dōjutsu', value: 'Byakugan, Rinnegan' }],
    links: [
      { to: 'otsutsuki-clan', type: 'member', note: 'Ōtsutsuki by blood' },
      { to: 'momoshiki-otsutsuki', type: 'ally', note: 'Came to Earth with him' },
      { to: 'kinshiki-otsutsuki', type: 'ally', note: 'Came to Earth with him' },
      { to: 'mitsuki', type: 'opponent', note: 'Took his sage chakra' },
      { to: 'rinnegan', type: 'user', note: 'Space and time', gate: { anime: 128 } },
      { to: 'byakugan', type: 'user', note: 'Ōtsutsuki dōjutsu' },
    ],
  },
  {
    id: 'iwabee-yuino', kind: 'character', name: 'Iwabee Yuino', nameJp: '結乃イワベエ',
    aliases: [{ value: 'Iwabe Yuino' }],
    kanji: '岩', kanjiMeaning: 'Rock — the iwa of his name, and his Earth Release',
    tagline: 'The classmate held back twice, who becomes Boruto’s friend.',
    era: 'new-generation', importance: 'minor', sources: ['anime'], gate: { anime: 2 },
    overview: [
      p('Older and taller than the rest of Boruto’s class, Iwabee topped every physical test but failed the written ones, and was held back twice. He took it out on younger students until a fight with Boruto changed his mind; after that he became a loyal friend and began working at his studies.', { anime: 2 }),
      p('He fights with Earth Release, raising walls, weapons and large figures out of the ground, and carries a staff with a sword hidden inside it.', { anime: 30 }),
      p('After graduation he joins Team 5 under Udon, with Metal Lee and Denki.', { anime: 38 }),
    ],
    facts: [{ label: 'Village', value: 'Konohagakure' }, { label: 'Nature', value: 'Earth Release' }],
    links: [
      { to: 'boruto-uzumaki', type: 'ally', note: 'Classmate, rival turned friend' },
      { to: 'denki-kaminarimon', type: 'teammate', note: 'Team 5', gate: { anime: 38 } },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'denki-kaminarimon', kind: 'character', name: 'Denki Kaminarimon', nameJp: '雷門デンキ',
    kanji: '電', kanjiMeaning: 'Electricity — denki',
    tagline: 'Heir to the Kaminarimon Company, a classmate who fights with computers.',
    era: 'new-generation', importance: 'minor', sources: ['anime'], gate: { anime: 1 },
    overview: [
      p('The shy, bespectacled heir to the Kaminarimon Company and one of Boruto’s first friends at the Academy. His chakra reserves are small, so he relies on computers and machines, which he uses to support his team on missions.', { anime: 1 }),
      p('After graduation he joins Team 5 under Udon, with Iwabee and Metal Lee.', { anime: 38 }),
      p('For the second Chūnin Exam he builds a combat suit with a motion sensor that anticipates an opponent’s attacks. He is later made a chūnin and becomes Team 5’s captain.', { anime: 251 }),
    ],
    facts: [{ label: 'Village', value: 'Konohagakure' }, { label: 'Family business', value: 'Kaminarimon Company' }],
    links: [
      { to: 'boruto-uzumaki', type: 'ally', note: 'Classmate and friend' },
      { to: 'katasuke-tono', type: 'related', note: 'Lets him use the lab’s resources', gate: { anime: 226 } },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'udon-ise', kind: 'character', name: 'Udon Ise', nameJp: '伊勢ウドン',
    kanji: '饂', kanjiMeaning: 'From udon, the noodle his name is',
    tagline: 'Konohamaru’s childhood teammate, leader of Team 5.',
    canonical: { kind: 'character', id: 'udon-ise' }, era: 'new-generation', importance: 'minor', sources: ['anime', 'novel'], gate: { anime: 38 },
    overview: [p('One of Konohamaru’s childhood teammates, now a Konoha shinobi who leads Team 5: Metal Lee, Denki and Iwabee.')],
    links: [
      { to: 'konohamaru-sarutobi', type: 'teammate', note: 'Childhood teammate' },
      { to: 'moegi-kazamatsuri', type: 'teammate', note: 'Childhood teammate' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'iruka-umino', kind: 'character', name: 'Iruka Umino', nameJp: 'うみのイルカ',
    kanji: '海', kanjiMeaning: 'Sea — the umi of his name',
    tagline: 'Naruto’s first teacher, now head of the Academy.',
    canonical: { kind: 'character', id: 'iruka-umino' }, era: 'new-generation', importance: 'minor', sources: ['anime'],
    overview: [
      p('Naruto’s first teacher at the Ninja Academy, still there in the Boruto era.'),
      p('In the anime he has become the Academy’s headmaster, and misses teaching a class of his own.', { anime: 5 }),
    ],
    links: [
      { to: 'naruto-uzumaki', type: 'student', note: 'Taught him at the Academy' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'shino-aburame', kind: 'character', name: 'Shino Aburame', nameJp: '油女シノ',
    kanji: '蟲', kanjiMeaning: 'Insect — the Aburame fight with insects',
    tagline: 'Naruto’s classmate, insect user, and Boruto’s homeroom teacher in the anime.',
    canonical: { kind: 'character', id: 'shino-aburame' }, era: 'new-generation', importance: 'minor', sources: ['anime', 'novel'],
    overview: [
      p('One of Naruto’s Academy classmates, an Aburame who fights with the insects that live in his body.'),
      p('In the anime he is the homeroom teacher of Boruto’s Academy class. Teaching does not come naturally to him, but he sticks with it.', { anime: 1 }),
      p('With Tenten he oversees the second round of the Chūnin Exams.', { anime: 53 }),
    ],
    links: [
      { to: 'boruto-uzumaki', type: 'student', note: 'His Academy class, in the anime', gate: { anime: 1 } },
      { to: 'iwabee-yuino', type: 'student', note: 'His Academy class', gate: { anime: 2 } },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
  {
    id: 'mirai-sarutobi', kind: 'character', name: 'Mirai Sarutobi', nameJp: '猿飛ミライ',
    kanji: '未', kanjiMeaning: 'Not yet — the mi of mirai, “future”',
    tagline: 'Asuma and Kurenai’s daughter, raised in Shikamaru’s care.',
    canonical: { kind: 'character', id: 'mirai-sarutobi' }, era: 'new-generation', importance: 'minor', sources: ['manga', 'anime', 'novel'],
    overview: [
      p('The daughter of Asuma Sarutobi and Kurenai Yūhi, born after her father died. Shikamaru, Asuma’s student, kept his promise to watch over her and trained her himself.'),
      p('Grown, she is a capable kunoichi who is often asked to guard important people.'),
      p('In the anime, learning that Mitsuki is Orochimaru’s child forces her to face her anger at the man who killed her grandfather.', { anime: 92 }),
    ],
    links: [
      { to: 'shikamaru-nara', type: 'mentor', note: 'Trains her, as he promised her father' },
      { to: 'konoha', type: 'member', note: 'Village' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Clans and villages                                                  */
/* ------------------------------------------------------------------ */

export const moreGroups: BorutoEntry[] = [
  {
    id: 'uzumaki-clan', kind: 'clan', name: 'Uzumaki Clan', nameJp: 'うずまき一族',
    kanji: '渦', kanjiMeaning: 'Vortex',
    tagline: 'The family name Naruto carries into the new era.',
    canonical: { kind: 'clan', id: 'uzumaki' }, importance: 'supporting', sources: ['manga', 'anime', 'tbv'],
    overview: [
      p('A clan known for its vitality and sealing techniques. In the Boruto era the name belongs above all to the Seventh Hokage’s household: Naruto, his wife Hinata, and their children Boruto and Himawari.'),
      p('Kawaki is taken into that household and comes to bear the name.', G.kawaki),
    ],
    facts: [{ label: 'Village', value: 'Konohagakure' }],
    links: [
      { to: 'naruto-uzumaki', type: 'member', note: 'Head of the household' },
      { to: 'boruto-uzumaki', type: 'member', note: 'Naruto’s son' },
      { to: 'himawari-uzumaki', type: 'member', note: 'Naruto’s daughter' },
      { to: 'hinata-uzumaki', type: 'related', note: 'By marriage' },
      { to: 'kawaki', type: 'related', note: 'Taken into the household', gate: G.kawaki },
    ],
  },
  {
    id: 'nara-clan', kind: 'clan', name: 'Nara Clan', nameJp: '奈良一族',
    kanji: '影', kanjiMeaning: 'Shadow',
    tagline: 'Konoha’s shadow-users and strategists.',
    canonical: { kind: 'clan', id: 'nara' }, importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('A Konoha clan whose techniques manipulate shadows. Shikamaru and his son Shikadai are its members in the Boruto story, and the Nara are one third of the Ino–Shika–Chō.')],
    links: [
      { to: 'shikamaru-nara', type: 'member', note: 'Member' },
      { to: 'shikadai-nara', type: 'member', note: 'Member' },
      { to: 'shadow-possession', type: 'origin', note: 'Clan technique' },
      { to: 'ino-shika-cho', type: 'related', note: 'One of its three clans' },
    ],
  },
  {
    id: 'yamanaka-clan', kind: 'clan', name: 'Yamanaka Clan', nameJp: '山中一族',
    kanji: '心', kanjiMeaning: 'Mind',
    tagline: 'Konoha’s clan of mind techniques.',
    canonical: { kind: 'clan', id: 'yamanaka' }, importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    overview: [p('A Konoha clan whose techniques enter and link minds. Ino and her son Inojin are its members in the Boruto story.')],
    links: [
      { to: 'ino-yamanaka', type: 'member', note: 'Member' },
      { to: 'inojin-yamanaka', type: 'member', note: 'Member' },
      { to: 'mind-transfer', type: 'origin', note: 'Clan technique' },
      { to: 'ino-shika-cho', type: 'related', note: 'One of its three clans' },
    ],
  },
  {
    id: 'akimichi-clan', kind: 'clan', name: 'Akimichi Clan', nameJp: '秋道一族',
    kanji: '倍', kanjiMeaning: 'Multiply',
    tagline: 'Konoha’s clan of body expansion.',
    canonical: { kind: 'clan', id: 'akimichi' }, importance: 'minor', sources: ['manga', 'anime'],
    overview: [p('A Konoha clan whose techniques expand the body. Chōji and his daughter Chōchō are its members in the Boruto story.')],
    links: [
      { to: 'choji-akimichi', type: 'member', note: 'Member' },
      { to: 'chocho-akimichi', type: 'member', note: 'Member' },
      { to: 'ino-shika-cho', type: 'related', note: 'One of its three clans' },
    ],
  },
  {
    id: 'otsutsuki-cult', kind: 'organization', name: 'Ōtsutsuki Cult', nameJp: '大筒木教',
    aliases: [{ value: 'Otsutsuki Cult' }],
    kanji: '信', kanjiMeaning: 'Faith',
    tagline: 'Boro’s congregation, which worships the Ōtsutsuki.',
    era: 'kara', importance: 'minor', sources: ['manga', 'anime'], gate: at(43, 210),
    overview: [
      p('A congregation founded by the Kara Inner Boro, who preaches that the Ōtsutsuki are gods who will save the world.'),
      p('In the anime it has a chapel and sermons, and many of its believers are runaways who see one another as family. Boro spreads his own virus as a plague, then arrives to cure it, and sends believers away as test subjects for Kara’s vessels; after his death the faithful refuse to believe it.', { anime: 210 }),
      p('One secret base survives at the edge of the Land of Snow, kept by Bug — the place where Boro hid the cyborgs Jigen wanted destroyed.', G.eida),
    ],
    links: [
      { to: 'boro', type: 'leader', note: 'Its founder' },
      { to: 'kara', type: 'related', note: 'Boro’s cover and recruiting ground' },
      { to: 'bug', type: 'member', note: 'Kept its last base', gate: G.eida },
    ],
  },
  {
    id: 'fire-daimyo-court', kind: 'organization', name: 'The Fire Daimyō’s Court', nameJp: '火の国大名',
    aliases: [{ value: 'Feudal court' }, { value: 'Feudal court of the Land of Fire' }],
    kanji: '名', kanjiMeaning: 'Name — from daimyō, “great name”',
    tagline: 'The Land of Fire’s ruler and the advisers who speak for him.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['manga', 'tbv'], gate: tbv(26),
    overview: [
      p('The Land of Fire is ruled by its daimyō, Ikkyū Madoka, who funds Konoha and has the final word over it. When Shikamaru’s handling of Boruto comes into question, the daimyō sends his chief advisor, Kobu, to investigate.'),
      p('A daimyō can dismiss a Kage found unfit for office, acting with his chamberlain and the Kage’s own advisers.', tbv(36)),
    ],
    facts: [{ label: 'Daimyō', value: 'Ikkyū Madoka' }, { label: 'Chief advisor', value: 'Kobu' }],
    links: [
      { to: 'ikkyu-madoka', type: 'leader', note: 'The daimyō' },
      { to: 'kobu', type: 'member', note: 'Chief advisor' },
      { to: 'land-of-fire', type: 'located-in', note: 'The capital' },
      { to: 'konoha-council', type: 'related', note: 'Answers to the court' },
    ],
  },
  {
    id: 'konoha-council', kind: 'organization', name: 'Konoha Council', nameJp: '木ノ葉ご意見番',
    aliases: [{ value: 'Konoha elders' }],
    kanji: '老', kanjiMeaning: 'Elder',
    tagline: 'The two elders who advise, and check, the Hokage.',
    canonical: { kind: 'organization', id: 'konoha-council' }, era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(24),
    overview: [p('Homura Mitokado and Koharu Utatane help the Hokage govern and make sure power does not rest in one pair of hands. Three years after Boruto’s exile, it is to them that the Fire Daimyō complains of the village’s failures.')],
    links: [
      { to: 'homura-mitokado', type: 'member', note: 'Elder' },
      { to: 'koharu-utatane', type: 'member', note: 'Elder' },
      { to: 'konoha', type: 'located-in', note: 'Konohagakure' },
    ],
  },
  {
    id: 'team-5', kind: 'team', name: 'Team 5', nameJp: '第五班',
    kanji: '五', kanjiMeaning: 'Five',
    tagline: 'Udon’s squad: Iwabee, Denki and Metal Lee.',
    era: 'new-generation', importance: 'minor', sources: ['anime', 'novel'], gate: { anime: 38 },
    overview: [
      p('A Konoha genin team led by Udon Ise, with Metal Lee, Denki Kaminarimon and Iwabee Yuino. The squad belongs to the anime and the novels; the manga gives Metal Lee other teammates.'),
      p('Team Shinki knocks it out in the second round of the Chūnin Exams.', { anime: 66 }),
      p('After the next exam Denki, now a chūnin, becomes its captain.', { anime: 251 }),
    ],
    facts: [{ label: 'Leader', value: 'Udon Ise' }, { label: 'Members', value: 'Metal Lee, Denki Kaminarimon, Iwabee Yuino' }],
    links: [
      { to: 'udon-ise', type: 'leader', note: 'Squad leader' },
      { to: 'metal-lee', type: 'member', note: 'Genin' },
      { to: 'denki-kaminarimon', type: 'member', note: 'Genin, later captain' },
      { to: 'iwabee-yuino', type: 'member', note: 'Genin' },
      { to: 'konoha', type: 'located-in', note: 'Konohagakure' },
    ],
  },
  {
    id: 'team-15', kind: 'team', name: 'Team 15', nameJp: '第十五班',
    kanji: '十', kanjiMeaning: 'Ten — from fifteen',
    tagline: 'Sumire, Wasabi and Namida’s squad.',
    era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'], gate: at(1, 38),
    overview: [
      p('A Konoha genin team of Sumire Kakei, Wasabi Izuno and Namida Suzumeno.'),
      p('In the anime its leader is Hanabi Hyūga.', { anime: 38 }),
      p('In the Chūnin Exams it passes the written test, then loses its flag to Team Yurui in the second round.', at(4, 55)),
      p('In the anime Sumire leaves for the Scientific Ninja Weapons Team and Tsubaki Kurogane, a samurai, takes her place. Wasabi is later made a chūnin and becomes the team’s captain.', { anime: 251 }),
    ],
    facts: [{ label: 'Members', value: 'Sumire Kakei, Wasabi Izuno, Namida Suzumeno' }],
    links: [
      { to: 'hanabi-hyuga', type: 'leader', note: 'Squad leader, in the anime', gate: { anime: 38 } },
      { to: 'sumire-kakei', type: 'member', note: 'Genin' },
      { to: 'wasabi-izuno', type: 'member', note: 'Genin, later captain' },
      { to: 'namida-suzumeno', type: 'member', note: 'Genin' },
      { to: 'tsubaki-kurogane', type: 'member', note: 'Replaces Sumire, in the anime', gate: { anime: 251 } },
      { to: 'konoha', type: 'located-in', note: 'Konohagakure' },
    ],
  },
  {
    id: 'team-shinki', kind: 'team', name: 'Team Shinki', nameJp: 'シンキ班',
    kanji: '砂', kanjiMeaning: 'Sand — Sunagakure',
    tagline: 'The Sand’s Chūnin Exam squad: Shinki, Yodo and Araya.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime', 'tbv'], gate: at(7, 66),
    overview: [
      p('A Sunagakure team of Gaara’s adopted son Shinki with Yodo and Araya. It comes to Konoha for the Chūnin Exams, passes the first two rounds and sends all three into the finals.'),
      p('In the anime it knocks Team 5 out of the second round.', { anime: 66 }),
      p('Three years later Shinki is taken by a Claw Grime in Suna. Yodo and Araya go with Team 7 against Ryū; Yodo is killed, and Araya carries Ryū’s Thorn Soul Bulb home to free Shinki.', tbv(25)),
    ],
    facts: [{ label: 'Members', value: 'Shinki, Yodo, Araya' }],
    links: [
      { to: 'shinki', type: 'member', note: 'Genin; Gaara’s son' },
      { to: 'yodo', type: 'member', note: 'Genin' },
      { to: 'araya', type: 'member', note: 'Genin' },
      { to: 'sunagakure', type: 'located-in', note: 'Sunagakure' },
    ],
  },
];

export const morePlaces: BorutoEntry[] = [
  {
    id: 'iwagakure', kind: 'village', name: 'Iwagakure', nameJp: '岩隠れの里',
    aliases: [{ value: 'Hidden Stone' }],
    kanji: '岩', kanjiMeaning: 'Rock',
    tagline: 'The Hidden Stone Village, led by the Tsuchikage.',
    canonical: { kind: 'village', id: 'iwagakure' }, importance: 'minor', sources: ['manga', 'anime'],
    overview: [
      p('The hidden village of the Land of Earth, one of the five great shinobi villages.'),
      p('Kurotsuchi leads it as the Fourth Tsuchikage.', at(11, 66)),
    ],
    place: { region: 'Land of Earth' },
  },
  {
    id: 'kumogakure', kind: 'village', name: 'Kumogakure', nameJp: '雲隠れの里',
    aliases: [{ value: 'Hidden Cloud' }],
    kanji: '雲', kanjiMeaning: 'Cloud',
    tagline: 'The Hidden Cloud Village, led by the Raikage.',
    canonical: { kind: 'village', id: 'kumogakure' }, importance: 'minor', sources: ['manga', 'anime'],
    overview: [
      p('The hidden village of the Land of Lightning, one of the five great shinobi villages.'),
      p('Darui leads it as the Fifth Raikage.', at(11, 66)),
    ],
    place: { region: 'Land of Lightning' },
  },
  {
    id: 'shinju-hideout', kind: 'location', name: 'The Shinju Hideout',
    kanji: '巣', kanjiMeaning: 'Nest — a hideout',
    tagline: 'Where the Shinju gather, and where Code takes Sarada.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(37),
    overview: [p('The place where Jura and the other Shinju gather. Code brings the captured Sarada here, and it is where Boruto comes for her. Where it lies is not established.')],
    place: { region: 'Location not established' },
    links: [{ to: 'shinju', type: 'related', note: 'Their base' }],
  },
  {
    id: 'land-of-wind', kind: 'location', name: 'Land of Wind', nameJp: '風の国',
    kanji: '風', kanjiMeaning: 'Wind',
    tagline: 'The desert nation that shelters the Hidden Sand.',
    canonical: { kind: 'location', id: 'land-of-wind' }, importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    overview: [
      p('A vast country, mostly desert, whose people live in villages built on oases. Once at war with the Land of Fire, it now trades closely with it. Its hidden village is Sunagakure.'),
      p('Shinju come to the Land of Wind, and Konoha sends Team 7 to meet them there.', tbv(24)),
    ],
    place: { region: 'Land of Wind' },
    links: [{ to: 'sunagakure', type: 'related', note: 'Its hidden village' }],
  },
];

/* ------------------------------------------------------------------ */
/* Abilities                                                           */
/* ------------------------------------------------------------------ */

export const moreAbilities: BorutoEntry[] = [
  {
    id: 'mangekyo-sharingan', kind: 'ability', name: 'Mangekyō Sharingan', nameJp: '万華鏡写輪眼',
    aliases: [{ value: 'Mangekyo' }],
    kanji: '万', kanjiMeaning: 'Ten thousand — from mangekyō, “kaleidoscope”',
    tagline: 'The advanced Sharingan, with powers unique to each user.',
    canonical: { kind: 'jutsu', id: 'mangekyo-sharingan' }, era: 'two-blue-vortex', importance: 'supporting', sources: ['manga', 'tbv'], gate: tbv(24),
    ability: {
      type: 'dojutsu',
      profile: [
        { label: 'Clan', value: 'Uchiha' },
        { label: 'Base', value: 'Sharingan' },
        { label: 'Users this era', value: 'Sasuke, Sarada' },
      ],
      limits: [
        p('Using it strains the eyes. Overuse leaves Sarada unconscious with a bleeding eye and blurred sight.', tbv(34)),
      ],
    },
    overview: [p('An advanced state of the Sharingan. Each user’s Mangekyō grants powers of its own; Sarada’s is Ōhirume.')],
    links: [
      { to: 'sharingan', type: 'origin', note: 'Its base form' },
      { to: 'uchiha-clan', type: 'origin', note: 'Uchiha dōjutsu' },
      { to: 'sarada-uchiha', type: 'user', note: 'Awakened in Two Blue Vortex' },
      { to: 'sasuke-uchiha', type: 'user', note: 'Since the original series' },
      { to: 'ohirume', type: 'related', note: 'Sarada’s Mangekyō power' },
    ],
  },
  {
    id: 'ohirume', kind: 'ability', name: 'Ōhirume', nameJp: '大日孁',
    aliases: [{ value: 'Ohirume' }],
    kanji: '孁', kanjiMeaning: 'From Ōhirume, a name of the sun goddess',
    tagline: 'Sarada’s Mangekyō power.',
    era: 'two-blue-vortex', importance: 'supporting', sources: ['tbv'], gate: tbv(24),
    ability: {
      type: 'dojutsu',
      profile: [{ label: 'Eye', value: 'Mangekyō Sharingan' }, { label: 'User', value: 'Sarada Uchiha' }],
      mechanism: [
        p('It distorts space and time selectively around a point, warping or swallowing attacks.'),
        p('It can also drag a target toward that point, which Sarada uses to set up Boruto’s strike on Code.', tbv(39)),
      ],
      limits: [p('Each use costs her: she collapses after using it against Mamushi’s swarm, and her sight suffers.', tbv(34))],
    },
    overview: [p('First seen when Sarada defends the Hidden Sand. How far the power reaches has not been fully explained.')],
    links: [{ to: 'sarada-uchiha', type: 'user', note: 'Her Mangekyō' }, { to: 'battle-for-suna', type: 'related', note: 'First used' }],
  },
  {
    id: 'chidori', kind: 'ability', name: 'Chidori', nameJp: '千鳥',
    kanji: '雷', kanjiMeaning: 'Lightning',
    tagline: 'Lightning chakra gathered in the hand.',
    canonical: { kind: 'jutsu', id: 'chidori' }, importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    ability: { type: 'jutsu', profile: [{ label: 'Classification', value: 'Ninjutsu' }, { label: 'Nature', value: 'Lightning Release' }] },
    overview: [p('Lightning chakra concentrated in the hand for a piercing thrust. Sasuke’s signature since the original series.')],
    links: [
      { to: 'sasuke-uchiha', type: 'user', note: 'Signature technique' },
      { to: 'hidari', type: 'user', note: 'Uses it against Sarada', gate: tbv(37) },
    ],
  },
  {
    id: 'great-fireball', kind: 'ability', name: 'Great Fireball Technique', nameJp: '豪火球の術',
    kanji: '火', kanjiMeaning: 'Fire',
    tagline: 'The Uchiha’s fire breath.',
    canonical: { kind: 'jutsu', id: 'great-fireball' }, importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    ability: { type: 'jutsu', profile: [{ label: 'Classification', value: 'Ninjutsu' }, { label: 'Nature', value: 'Fire Release' }] },
    overview: [p('A large ball of fire breathed from the mouth, a rite of passage in the Uchiha clan.')],
    links: [
      { to: 'uchiha-clan', type: 'origin', note: 'Uchiha tradition' },
      { to: 'sasuke-uchiha', type: 'user', note: 'Since the original series' },
      { to: 'sarada-uchiha', type: 'user', note: 'Against Code', gate: tbv(38) },
    ],
  },
  {
    id: 'flying-raijin', kind: 'ability', name: 'Flying Raijin', nameJp: '飛雷神の術',
    aliases: [{ value: 'Flying Thunder God' }, { value: 'Hiraishin' }],
    kanji: '飛', kanjiMeaning: 'Flight',
    tagline: 'Instant movement to a marked point.',
    canonical: { kind: 'jutsu', id: 'flying-thunder-god-technique' }, era: 'two-blue-vortex', importance: 'supporting', sources: ['tbv'], gate: G.tbvStart,
    ability: {
      type: 'jutsu',
      profile: [{ label: 'Classification', value: 'Space–time ninjutsu' }, { label: 'Requires', value: 'A marked point to travel to' }],
      mechanism: [p('The user moves instantly to a place or person carrying their mark. Boruto pursues Code to a toad he left on him.')],
    },
    overview: [p('The Fourth Hokage’s space–time technique, used again by Boruto in Two Blue Vortex.')],
    links: [{ to: 'boruto-uzumaki', type: 'user', note: 'Learned on the road' }],
  },
  {
    id: 'gentle-fist', kind: 'ability', name: 'Gentle Fist', nameJp: '柔拳',
    kanji: '柔', kanjiMeaning: 'Gentle',
    tagline: 'The Hyūga fighting style that strikes the chakra system.',
    canonical: { kind: 'jutsu', id: 'gentle-fist' }, importance: 'minor', sources: ['manga', 'anime'],
    ability: { type: 'jutsu', profile: [{ label: 'Classification', value: 'Taijutsu' }, { label: 'Clan', value: 'Hyūga' }, { label: 'Paired with', value: 'Byakugan' }] },
    overview: [p('The Hyūga clan’s fighting style: with the Byakugan to see the chakra network, its blows damage the opponent’s chakra flow from within.')],
    links: [{ to: 'hyuga-clan', type: 'origin', note: 'Hyūga style' }, { to: 'byakugan', type: 'related', note: 'Used together' }, { to: 'hinata-uzumaki', type: 'user', note: 'Hyūga style' }],
  },
  {
    id: 'shadow-possession', kind: 'ability', name: 'Shadow Possession', nameJp: '影真似の術',
    aliases: [{ value: 'Shadow Imitation' }, { value: 'Shadow Paralysis' }],
    kanji: '影', kanjiMeaning: 'Shadow',
    tagline: 'The Nara technique that binds through the shadow.',
    canonical: { kind: 'jutsu', id: 'shadow-imitation-technique' }, importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    ability: {
      type: 'jutsu',
      profile: [{ label: 'Classification', value: 'Ninjutsu' }, { label: 'Clan', value: 'Nara' }],
      mechanism: [
        p('The user extends their shadow to the target’s, binding them so that they mirror the user’s movements.'),
        p('Shikadai shapes his shadow into a net and a cage to hold Mamushi’s copies.', tbv(30)),
      ],
    },
    overview: [p('The Nara clan’s signature technique, handed from Shikamaru to Shikadai.')],
    links: [
      { to: 'shikamaru-nara', type: 'user', note: 'Clan technique' },
      { to: 'shikadai-nara', type: 'user', note: 'Clan technique' },
    ],
  },
  {
    id: 'mind-transfer', kind: 'ability', name: 'Mind Transfer', nameJp: '心転身の術',
    aliases: [{ value: 'Mind Body Switch' }],
    kanji: '転', kanjiMeaning: 'Transfer',
    tagline: 'The Yamanaka technique that enters another’s mind.',
    canonical: { kind: 'jutsu', id: 'mind-body-switch-technique' }, importance: 'minor', sources: ['manga', 'anime', 'tbv'],
    ability: {
      type: 'jutsu',
      profile: [{ label: 'Classification', value: 'Ninjutsu' }, { label: 'Clan', value: 'Yamanaka' }],
      mechanism: [p('The user sends their mind into a target’s body and takes control of it, leaving their own body defenceless.')],
    },
    overview: [p('The Yamanaka clan’s technique for taking over another body.'), p('Inojin uses it on one of Mamushi’s copies and, through the swarm’s shared mind, stops them all.', tbv(33))],
    links: [{ to: 'inojin-yamanaka', type: 'user', note: 'Against Mamushi', gate: tbv(30) }, { to: 'mind-transmission', type: 'related', note: 'Sister technique' }],
  },
  {
    id: 'mind-transmission', kind: 'ability', name: 'Mind Transmission', nameJp: '心伝身の術',
    kanji: '伝', kanjiMeaning: 'Transmit',
    tagline: 'A Yamanaka technique that links minds.',
    canonical: { kind: 'jutsu', id: 'mind-body-transmission-technique' }, era: 'two-blue-vortex', importance: 'minor', sources: ['manga', 'anime', 'tbv'], gate: tbv(28),
    ability: {
      type: 'jutsu',
      profile: [{ label: 'Classification', value: 'Ninjutsu' }, { label: 'Clan', value: 'Yamanaka' }],
      mechanism: [p('Minds are linked so that thoughts pass between people. Inojin forms a network of “receivers” across Konoha that can sense Mamushi’s copies.')],
    },
    overview: [p('Inojin learns to use a linking form of this technique, under Kashin Koji’s guidance, ahead of Mamushi’s attack.')],
    links: [{ to: 'inojin-yamanaka', type: 'user', note: 'The receiver network' }],
  },
  {
    id: 'tailed-beast-bomb', kind: 'ability', name: 'Tailed Beast Bomb', nameJp: '尾獣玉',
    aliases: [{ value: 'Tailed Beast Ball' }, { value: 'Biju Bomb' }],
    kanji: '玉', kanjiMeaning: 'Sphere',
    tagline: 'Compressed tailed-beast chakra, fired as a sphere.',
    canonical: { kind: 'jutsu', id: 'tailed-beast-ball' }, era: 'two-blue-vortex', importance: 'minor', sources: ['manga', 'anime', 'tbv'], gate: tbv(30),
    ability: { type: 'jutsu', profile: [{ label: 'Requires', value: 'A tailed beast’s chakra' }] },
    overview: [p('A tailed beast’s chakra compressed into a sphere and fired. With Kurama inside her, Himawari uses one against Mamushi’s copies, aimed away from the village.')],
    links: [{ to: 'himawari-uzumaki', type: 'user', note: 'With Kurama’s chakra' }, { to: 'kurama', type: 'origin', note: 'Kurama’s chakra' }],
  },
  {
    id: 'eida-charm', kind: 'ability', name: 'Eida’s Charm', nameJp: '魅了',
    aliases: [{ value: 'Charm' }],
    kanji: '魅', kanjiMeaning: 'Charm',
    tagline: 'The power that makes nearly everyone love Eida.',
    era: 'code', importance: 'supporting', sources: ['manga', 'tbv'], gate: G.eida,
    ability: {
      type: 'special',
      profile: [{ label: 'User', value: 'Eida' }],
      mechanism: [p('Almost anyone who sees Eida falls for her, without her choosing it.')],
      limits: [
        p('Her blood relatives and the Ōtsutsuki are immune. People who resist her for long suffer dizziness, fever and finally brain damage, though indirect moves — a shadow bind — still work against her.', at(71)),
        p('Sarada and Sumire are not affected. Eida says she must have wished, without knowing it, to leave them free.', tbv(27)),
      ],
    },
    overview: [p('The power that isolates Eida: since nearly everyone loves her, she cannot know who loves her truly.')],
    links: [{ to: 'eida', type: 'user', note: 'Her power' }, { to: 'omnipotence', type: 'related', note: 'One expression of it', gate: G.omnipotence }],
  },
  {
    id: 'senrigan', kind: 'ability', name: 'Senrigan', nameJp: '千里眼',
    kanji: '眼', kanjiMeaning: 'Eye — sight that reaches a thousand leagues',
    tagline: 'Eida’s far-sight.',
    era: 'code', importance: 'supporting', sources: ['manga', 'tbv'], gate: at(71),
    ability: {
      type: 'dojutsu',
      profile: [
        { label: 'User', value: 'Eida' },
        { label: 'Eye', value: 'Her left; its white turns black, marked with a crescent' },
        { label: 'Origin', value: 'Ōtsutsuki cells grafted by Amado', gate: at(75) },
      ],
      mechanism: [p('Eida can see anything happening anywhere, in any dimension, and anything that has happened since she was born.')],
      limits: [
        p('It reaches back only as far as her own birth, and it cannot see into minds or the spiritual plane.'),
      ],
    },
    overview: [p('Clairvoyance: the reason Eida knows what she should not. It is a separate power from her charm.')],
    links: [
      { to: 'eida', type: 'user', note: 'Her eye' },
      { to: 'shibai-otsutsuki', type: 'origin', note: 'From his cells', gate: at(75) },
    ],
  },
  {
    id: 'daemon-reflection', kind: 'ability', name: 'Daemon’s Reflection', nameJp: '反射',
    aliases: [{ value: 'Reflection' }],
    kanji: '鏡', kanjiMeaning: 'Mirror',
    tagline: 'Harm aimed at Daemon returns to its source.',
    era: 'code', importance: 'minor', sources: ['manga', 'tbv'], gate: G.eida,
    ability: {
      type: 'special',
      profile: [{ label: 'User', value: 'Daemon' }],
      mechanism: [p('Any hostility directed at Daemon is turned back on the one who means it.')],
    },
    overview: [p('Daemon’s innate power.'), p('Against Mamushi’s swarm it lets him destroy great numbers of copies.', tbv(30))],
    links: [{ to: 'daemon', type: 'user', note: 'His power' }],
  },
  {
    id: 'claw-marks', kind: 'ability', name: 'Claw Marks', nameJp: '爪痕',
    kanji: '爪', kanjiMeaning: 'Claw',
    tagline: 'Code’s marks, which he can travel through.',
    era: 'code', importance: 'supporting', sources: ['manga', 'tbv'], gate: at(67),
    ability: {
      type: 'special',
      profile: [{ label: 'User', value: 'Code' }],
      mechanism: [
        p('Code leaves marks that he can move through, appearing wherever one has been left.'),
        p('From the marks Code’s creatures, the Claw Grimes, are born; the Shinju say they evolved from them.', G.tbvStart),
      ],
      limits: [
        p('Iron from Code’s blood makes them physical matter, so a Karma cannot absorb them.'),
        p('They come in one size: shrunk past it, Code can no longer pass through, which is how Konoha disables the ones he left behind — Kawaki shrinks them with Sukunahikona.', at(71)),
      ],
    },
    overview: [p('Code’s signature power. Where it comes from is not explained in the sources read.')],
    links: [
      { to: 'code', type: 'user', note: 'His power' },
      { to: 'hidari', type: 'user', note: 'Fights Code through them', gate: tbv(38) },
      { to: 'shinju', type: 'related', note: 'Evolved from them', gate: G.tbvStart },
      { to: 'claw-grimes', type: 'related', note: 'Used to make them', gate: at(75) },
    ],
  },
  {
    id: 'shinju-division', kind: 'ability', name: 'Division', nameJp: '分裂',
    kanji: '分', kanjiMeaning: 'Divide',
    tagline: 'Mamushi’s power to multiply.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(28),
    ability: {
      type: 'special',
      profile: [{ label: 'User', value: 'Mamushi' }],
      mechanism: [p('Mamushi splits into copies that share his chakra. The more copies, the less each can think for itself; they move together as a pack.')],
      limits: [p('Every copy shares one consciousness, so whoever controls one can reach all of them.', tbv(33))],
    },
    overview: [p('The power behind the swarm that falls on Konoha.')],
    links: [{ to: 'mamushi', type: 'user', note: 'His power' }],
  },
  {
    id: 'koji-foresight', kind: 'ability', name: 'Koji’s Foresight',
    aliases: [{ value: 'Pre-Science' }, { value: 'Ten Directions' }],
    kanji: '視', kanjiMeaning: 'Sight',
    tagline: 'Kashin Koji’s visions of what is to come.',
    era: 'two-blue-vortex', importance: 'supporting', sources: ['tbv'], gate: tbv(13),
    ability: {
      type: 'special',
      profile: [
        { label: 'User', value: 'Kashin Koji' },
        { label: 'Origin', value: 'Shibai Ōtsutsuki’s cells, grafted into him by Amado' },
        { label: 'Name', value: 'Given as Pre-Science and as Ten Directions in different translations' },
      ],
      mechanism: [
        p('Koji sees possible futures and plans around them. The power awoke when he was close to death fighting Isshiki, and he uses it to steer Boruto’s training in exile.'),
        p('It lets him foresee Mamushi’s attack a week ahead.', tbv(26)),
        p('Amado alters it to shorten the gap between visions and to see them himself.', tbv(36)),
      ],
      limits: [
        p('It shows possibilities, not certainties, and Koji withholds what he sees when telling it could change it.'),
        p('The visions come rarely and when they will, not when he asks, which leaves blind spots.', tbv(33)),
      ],
    },
    overview: [p('The power that lets Koji guide Boruto through Two Blue Vortex. It is his own; Boruto benefits from what it shows, but does not have it.')],
    links: [{ to: 'kashin-koji', type: 'user', note: 'His power' }, { to: 'amado', type: 'related', note: 'Alters it', gate: tbv(36) }],
  },
  {
    id: 'claw-grimes', kind: 'ability', name: 'Claw Grimes', nameJp: '爪アカ',
    aliases: [{ value: 'Claw Grime' }],
    kanji: '傀', kanjiMeaning: 'Puppet — soldiers made from flesh',
    tagline: 'Code’s soldiers, torn from the Ten-Tails.',
    era: 'code', importance: 'supporting', sources: ['manga', 'tbv'], gate: at(75),
    ability: {
      type: 'special',
      profile: [{ label: 'User', value: 'Code' }, { label: 'Made from', value: 'The Ten-Tails’ flesh, cut away with Claw Marks' }],
      mechanism: [
        p('Code wraps his Claw Marks around the Ten-Tails and pinches off pieces of it, each a humanoid soldier under his command (chapter 72).'),
        p('A Grime that devours a person turns into a small tree with the person still alive inside. In time, the chakra it draws grows into a Shinju shaped by that person.', G.shinju),
      ],
    },
    overview: [p('An army Code makes for himself after his limiters are removed. They are what Sasuke is lost to.')],
    links: [
      { to: 'code', type: 'user', note: 'His army' },
      { to: 'ten-tails', type: 'origin', note: 'Their flesh' },
      { to: 'claw-marks', type: 'related', note: 'Made with them' },
      { to: 'shinju', type: 'related', note: 'What they grow into', gate: G.shinju },
    ],
  },
  {
    id: 'true-fire-of-samadhi', kind: 'ability', name: 'True Fire of Samadhi', nameJp: '三昧真火',
    kanji: '火', kanjiMeaning: 'Fire',
    tagline: 'Kashin Koji’s flame that does not go out.',
    era: 'kara', importance: 'minor', sources: ['manga', 'anime'], gate: G.kara,
    ability: {
      type: 'jutsu',
      profile: [{ label: 'User', value: 'Kashin Koji' }, { label: 'Nature', value: 'Fire Release' }],
      mechanism: [p('The fire is set off through something touching the target — a kunai, or one of Koji’s tiny toads — and the target bursts into flame.')],
      limits: [p('Once lit it does not go out, and it burns faster than regeneration can heal.')],
    },
    overview: [p('The technique Koji uses to kill one of his fellow Inners.')],
    links: [
      { to: 'kashin-koji', type: 'user', note: 'His technique' },
      { to: 'victor', type: 'related', note: 'Killed with it' },
    ],
  },
  {
    id: 'jogan', kind: 'ability', name: 'Jōgan', nameJp: '淨眼',
    aliases: [{ value: 'Jogan' }, { value: 'Pure Eye' }],
    kanji: '淨', kanjiMeaning: 'Pure — “pure eye”',
    tagline: 'Boruto’s eye that sees what others cannot.',
    era: 'new-generation', importance: 'supporting', sources: ['manga', 'anime'],
    ability: {
      type: 'dojutsu',
      profile: [{ label: 'User', value: 'Boruto Uzumaki' }, { label: 'Name', value: 'Given in the anime' }],
      limits: [p('As a child Boruto cannot call it up at will; it opens on its own when he focuses on something hidden.')],
    },
    overview: [
      p('An eye Boruto has had since he was small. It opens by itself when he focuses on someone or something, and lets him see chakra flowing through a body and things others cannot. In the manga it is drawn almost without a pupil.'),
      p('The anime names it the Jōgan, a dōjutsu known only in the Ōtsutsuki clan, and shows it seeing through the barriers between dimensions.', { anime: 65 }),
    ],
    links: [{ to: 'boruto-uzumaki', type: 'user', note: 'Since childhood' }],
  },
  {
    id: 'himawari-jinchuriki', kind: 'ability', name: 'Himawari’s Nine-Tails Form', nameJp: '九尾の人柱力',
    aliases: [{ value: 'Tailed Beast Mode (Himawari)' }],
    kanji: '尾', kanjiMeaning: 'Tail',
    tagline: 'The reborn Kurama’s power, in its new host.',
    era: 'two-blue-vortex', importance: 'supporting', sources: ['tbv'], gate: tbv(12),
    ability: {
      type: 'transformation',
      profile: [{ label: 'User', value: 'Himawari Uzumaki' }, { label: 'Tailed beast', value: 'Kurama, reborn' }],
      limits: [p('Healing herself again and again drains her stamina until she passes out.')],
    },
    overview: [
      p('Kurama’s chakra, regathered after its death, settled in Himawari, perhaps because she was born to its former host. She draws on it better than any jinchūriki before her: her eyes turn red and slitted, her hair flows in nine tail-like locks, and she grows far stronger.'),
      p('She can heal terrible wounds in seconds, her own or other people’s, and learns to use her hair as tendrils.'),
    ],
    links: [
      { to: 'himawari-uzumaki', type: 'user', note: 'Kurama’s new host' },
      { to: 'kurama', type: 'origin', note: 'Its chakra' },
    ],
  },
  {
    id: 'sage-mode', kind: 'ability', name: 'Sage Mode', nameJp: '仙人モード',
    aliases: [{ value: 'Senjutsu' }],
    kanji: '仙', kanjiMeaning: 'Sage, hermit',
    tagline: 'Natural energy blended with a user’s own chakra.',
    canonical: { kind: 'jutsu', id: 'sage-mode' }, era: 'new-generation', importance: 'supporting', sources: ['manga', 'anime', 'tbv'],
    ability: {
      type: 'transformation',
      profile: [{ label: 'Source', value: 'Natural energy' }, { label: 'Learned at', value: 'Mount Myōboku, Ryūchi Cave and other sage sites' }],
      limits: [
        p('The user must balance natural energy against their own chakra, and their body must be strong enough to hold it; the eyes and the skin around them still change.'),
        p('Held too long with his Sage Transformation, it wears down Mitsuki’s body.', { anime: 58 }),
      ],
    },
    overview: [
      p('Naruto learned Sage Mode from the toads before the Boruto era. Drawing in natural energy and balancing it with their own chakra makes a sage faster, stronger and able to sense chakra.'),
      p('Mitsuki, Orochimaru’s child, reaches it through Sage Transformation: snakes of chakra surround him and a horn grows from his forehead.', { anime: 58, tbv: 6 }),
      p('Three years on, Mitsuki can stay in Sage Mode for long fights without breaking down.', tbv(6)),
      p('Kashin Koji enters Sage Mode at once, his eyes turning toad-like.', G.isshikiEnd),
    ],
    links: [
      { to: 'naruto-uzumaki', type: 'user', note: 'Trained by the toads' },
      { to: 'mitsuki', type: 'user', note: 'Through Sage Transformation', gate: { anime: 58, tbv: 6 } },
      { to: 'kashin-koji', type: 'user', note: 'Toad-style sage', gate: G.isshikiEnd },
    ],
  },
];

export const moreArtifacts: BorutoEntry[] = [
  {
    id: 'thorn-soul-bulb', kind: 'artifact', name: 'Thorn Soul Bulb',
    kanji: '球', kanjiMeaning: 'Bulb',
    tagline: 'What a Shinju leaves behind — the key to freeing a person from a tree.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(25),
    overview: [
      p('A bulb tied to a Shinju. Konohamaru uses Matsuri’s to bring Moegi back from the tree she had become.'),
      p('Boruto says a bulb decays within minutes, so the people held by a Shinju would die with it.', tbv(34)),
    ],
    links: [
      { to: 'konohamaru-sarutobi', type: 'user', note: 'Revived Moegi' },
      { to: 'matsuri', type: 'origin', note: 'Hers' },
      { to: 'shinju', type: 'related', note: 'What they leave' },
    ],
  },
  {
    id: 'borutos-sword', kind: 'artifact', name: 'Boruto’s Sword',
    kanji: '剣', kanjiMeaning: 'Sword',
    tagline: 'Sasuke’s sword, carried and remade for Boruto.',
    era: 'two-blue-vortex', importance: 'minor', sources: ['tbv'], gate: tbv(28),
    overview: [
      p('The sword Boruto carries after leaving Konoha with Sasuke. Sumire upgrades it: it cuts more sharply, runs on Boruto’s chakra, and drains the chakra of anyone else who wields it.'),
    ],
    links: [
      { to: 'boruto-uzumaki', type: 'user', note: 'His blade' },
      { to: 'sasuke-uchiha', type: 'origin', note: 'Sasuke’s sword' },
      { to: 'sumire-kakei', type: 'related', note: 'Upgraded it' },
    ],
  },
  {
    id: 'divine-tree', kind: 'artifact', name: 'Divine Tree', nameJp: '神樹',
    aliases: [{ value: 'God Tree' }],
    kanji: '木', kanjiMeaning: 'Tree',
    tagline: 'The Ōtsutsuki crop: a tree that drains a world to bear one fruit.',
    era: 'kara', importance: 'major', sources: ['manga', 'anime'], gate: at(47, 220),
    overview: [
      p('The Ōtsutsuki seed worlds with young Ten-Tails, which grow into trees that drain the planet of life. The chakra fruit they bear holds that life, and an Ōtsutsuki who eats it evolves.'),
      p('To bloom, the seedling has to consume an Ōtsutsuki. The stronger the sacrifice, the stronger the fruit; a vessel will do, but if too little of the Karma’s data has been drawn out, the tree and its fruit are lesser.', at(55, 220)),
      p('In the anime, Victor grows an artificial one from a fragment of the war-era tree and Hashirama’s cells. It cannot bear fruit and only feeds on chakra nearby.', { anime: 220 }),
    ],
    links: [
      { to: 'otsutsuki-clan', type: 'related', note: 'Their crop' },
      { to: 'ten-tails', type: 'origin', note: 'Its seedling' },
      { to: 'isshiki-otsutsuki', type: 'related', note: 'Meant to grow one', gate: at(55, 220) },
      { to: 'shinju', type: 'related', note: 'Named after it', gate: G.shinju },
    ],
  },
];
