import type { Enrichment } from '../enrich.ts';
import { batch1 } from './enrichment.batch1.ts';
import { batch2 } from './enrichment.batch2.ts';
import { batch3 } from './enrichment.batch3.ts';
import { batch4 } from './enrichment.batch4.ts';
import { batch5 } from './enrichment.batch5.ts';
import { batch6 } from './enrichment.batch6.ts';
import { batch7 } from './enrichment.batch7.ts';
import { batch8 } from './enrichment.batch8.ts';
import { batch9 } from './enrichment.batch9.ts';
import { batch10 } from './enrichment.batch10.ts';
import { batch13 } from './enrichment.batch13.ts';
import { batch14 } from './enrichment.batch14.ts';
import { batch15 } from './enrichment.batch15.ts';
import { batch16 } from './enrichment.batch16.ts';
import { batch17 } from './enrichment.batch17.ts';
import { batch18 } from './enrichment.batch18.ts';
import { batch19 } from './enrichment.batch19.ts';
import { batch20 } from './enrichment.batch20.ts';
import { batch21 } from './enrichment.batch21.ts';
import { batch22 } from './enrichment.batch22.ts';
import { batch23 } from './enrichment.batch23.ts';
import { batch24 } from './enrichment.batch24.ts';
import { batch25 } from './enrichment.batch25.ts';
import { batch26 } from './enrichment.batch26.ts';
import { batch27 } from './enrichment.batch27.ts';
import { batch28 } from './enrichment.batch28.ts';
import { batch29 } from './enrichment.batch29.ts';
import { batch30 } from './enrichment.batch30.ts';
import { batch31 } from './enrichment.batch31.ts';
import { batch32 } from './enrichment.batch32.ts';
import { batch33 } from './enrichment.batch33.ts';
import { batch34 } from './enrichment.batch34.ts';
import { batch35 } from './enrichment.batch35.ts';
import { batch36 } from './enrichment.batch36.ts';
import { batch37 } from './enrichment.batch37.ts';
import { batch38 } from './enrichment.batch38.ts';
import { batch39 } from './enrichment.batch39.ts';
import { batch40 } from './enrichment.batch40.ts';
import { batch41 } from './enrichment.batch41.ts';
import { batch42 } from './enrichment.batch42.ts';
import { batch43 } from './enrichment.batch43.ts';
import { batch44 } from './enrichment.batch44.ts';
import { batch45 } from './enrichment.batch45.ts';
import { batch46 } from './enrichment.batch46.ts';
import { batch47 } from './enrichment.batch47.ts';
import { batch48 } from './enrichment.batch48.ts';
import { batch49 } from './enrichment.batch49.ts';
import { batch11 } from './enrichment.batch11.ts';
import { batch12 } from './enrichment.batch12.ts';
import { atlasBatch } from './enrichment.atlas.ts';
import { knowledge } from './knowledge/index.ts';
import { at, bond, editor, now, reveal, title, wiki } from './enrichmentKit.ts';

/**
 * Editorial enrichment for records that exist only as thin imports.
 * Written for SHINOBI in our own words — no wiki prose is reproduced.
 *
 * Every gated sentence carries the evidence for its chapter:
 * - `title(…)`  the official English chapter title shows the event (chapter index).
 * - `wiki(…)`   a wiki footnote cites that chapter for the fact (cross-checked).
 * - `editor(…)` editorial placement, not yet checked against the page
 *               (`needs-review`). These lean late: a fact may be shown a few
 *               chapters after it happens, never before.
 *
 * Anime episodes are deliberately omitted (see gates.ts): anime-mode readers
 * see these facts only once an episode placement has been verified.
 */

const characters: Enrichment['characters'] = {
    'hiruzen-sarutobi': {
      tagline: 'The Third Hokage, guardian of Konoha for most of its history.',
      importance: 'major',
      intro: [
        now('The Third Hokage of Konohagakure: an elderly, pipe-smoking leader who has guided the village through decades of war and peace, and who still treats its children as his own.'),
        at(120, 'During the invasion of Konoha he faced Orochimaru — his own former student — inside a barrier on the arena rooftops.', title(120)),
        at(121, 'He once trained the three shinobi later called the Legendary Sannin, and had hoped that the brilliant Orochimaru would one day succeed him.', wiki(121, 'Hiruzen_Sarutobi', 'Hiruzen\'s hopes for Orochimaru as his successor.')),
        at(138, 'He gave his life in that battle, sealing away Orochimaru\'s arms so that he could never again form hand seals for his techniques.', title(138, 'The battle and its aftermath close the invasion arc (ch. 137–138).', 'medium')),
      ],
      relationships: [
        at(121, bond('orochimaru', 'student', 'Former student', 'Former teacher'), wiki(121, 'Hiruzen_Sarutobi', 'Orochimaru as Hiruzen\'s student.')),
      ],
      milestones: [
        at(138, { kind: 'death' as const, label: 'Dies sealing Orochimaru\'s arms during the invasion of Konoha' }, title(138, undefined, 'medium')),
      ],
    },

    'zabuza-momochi': {
      tagline: 'A feared rogue swordsman hired to kill the bridge builder.',
      importance: 'supporting',
      intro: [
        now('A rogue ninja armed with an enormous cleaver-like sword, Zabuza is hired to kill the bridge builder Tazuna and ambushes Team 7 in the Land of Waves.'),
        at(13, 'He is a deserter from Kirigakure, where he was counted among its most dangerous shinobi.', wiki(13, 'Zabuza_Momochi', 'Zabuza identified as a Kiri shinobi.')),
        at(30, 'He took the shipping magnate Gatō\'s money to fund a second attempt to overthrow his village\'s leader.', wiki(30, 'Zabuza_Momochi', 'Why Zabuza worked for Gatō.')),
        at(33, 'After Haku died shielding him, Zabuza turned on Gatō, who had planned to betray them both, and died on the bridge beside Haku.', title(33, 'Zabuza\'s last stand on the bridge.', 'medium')),
      ],
      relationships: [
        at(16, bond('haku', 'subordinate', 'Devoted follower', 'Master'), wiki(16, 'Haku', 'Haku trained by and serving Zabuza.')),
        now(bond('kakashi', 'enemy', 'Fought him on the bridge in the Land of Waves', 'Fought him on the bridge in the Land of Waves')),
      ],
      milestones: [at(33, { kind: 'death' as const, label: 'Dies on the bridge in the Land of Waves' }, title(33, undefined, 'medium'))],
    },

    haku: {
      tagline: 'A gentle boy who chose to be one man\'s weapon.',
      importance: 'supporting',
      intro: [
        now('A masked shinobi who appears in the Land of Waves posing as a hunter-nin.'),
        at(16, 'In truth he is Zabuza\'s devoted companion, trained by him, with expert knowledge of the body\'s pressure points.', wiki(16, 'Haku', 'Haku\'s training under Zabuza and use of acupuncture points.')),
        at(26, 'He carries a rare kekkei genkai that fuses wind and water into ice, and traps his opponents inside a dome of ice mirrors that he moves between at blinding speed.', wiki(24, 'Haku', 'Haku\'s two natures and his ice mirrors.'), editor(26, 'The bloodline is named during the fight on the bridge (ch. 24–26).')),
        at(32, 'He died throwing himself in front of Kakashi\'s killing blow to protect Zabuza.', title(32, 'Haku\'s death on the bridge (end of ch. 31).', 'medium')),
      ],
      techniques: [{ ...at(26, 'ice-release', editor(26, 'Haku\'s ice mirrors on the bridge.')), role: 'inherited' as const }],
      milestones: [at(32, { kind: 'death' as const, label: 'Dies shielding Zabuza on the bridge' }, title(32, undefined, 'medium'))],
    },

    'kushina-uzumaki': {
      tagline: 'Naruto\'s mother, a fiery kunoichi of the Uzumaki clan.',
      importance: 'major',
      intro: [
        now('Naruto\'s mother: a red-haired, strong-willed kunoichi whose chakra was sealed inside him, waiting for the day he would face the Nine-Tails.'),
        at(500, 'Born into the Uzumaki clan of Uzushiogakure, she was brought to Konoha as a child because her unusual chakra made her suited to contain the Nine-Tails.', wiki(500, 'Kushina_Uzumaki', 'Kushina\'s origins and move to Konoha.')),
        at(501, 'She was the Nine-Tails\' host before Naruto. The beast was torn from her on the night he was born.', title(501)),
        at(503, 'She and Minato gave their lives to protect their newborn son and seal the Nine-Tails away.', title(503, 'Kushina and Minato\'s final moments (ch. 503–504).', 'medium')),
      ],
      relationships: [
        at(498, bond('naruto', 'child', 'Son', 'Mother'), title(498)),
        at(500, bond('minato', 'spouse', 'Husband', 'Wife'), editor(500, 'Kushina and Minato as a couple in her account of the past.')),
      ],
      milestones: [at(503, { kind: 'death' as const, label: 'Dies protecting the newborn Naruto' }, title(503, undefined, 'medium'))],
    },

    'madara-uchiha': {
      tagline: 'The legendary Uchiha whose name still haunts the shinobi world.',
      importance: 'major',
      intro: [
        now('A legendary leader of the Uchiha clan, remembered as the most powerful shinobi the clan ever produced.'),
        at(386, 'Born into the age of clan warfare, he lost his brothers to the fighting with the Senju and became the rival of their leader, Hashirama. In the end the two clans made peace and founded Konoha together.', wiki(386, 'Madara_Uchiha', 'Madara\'s youth, rivalry with Hashirama and the founding.')),
        at(399, 'Passed over for leadership of the new village, he turned against it; his last battle with Hashirama was fought at the place now called the Valley of the End.', title(399, 'The masked man\'s account of Konoha\'s origins (ch. 398–399).', 'medium')),
        at(562, 'When the real Madara was revived during the Fourth Shinobi World War, it became clear that the masked man who had used his name was someone else.', title(560), editor(562, 'Madara questions who has been using his name.')),
        at(626, 'Hashirama himself later told the full story of their friendship, rivalry and parting.', title(626)),
      ],
      relationships: [
        at(386, bond('hashirama-senju', 'rival', 'Childhood friend and lifelong rival', 'Childhood friend and lifelong rival'), wiki(386, 'Madara_Uchiha', 'Madara and Hashirama\'s rivalry.')),
        at(386, bond('izuna-uchiha', 'sibling', 'Younger brother', 'Older brother'), wiki(386, 'Madara_Uchiha', 'Madara and his brother Izuna.')),
      ],
      // Ch. 560 is Kabuto's reanimation, not a return to life (corrected 4 Dec 2026; it read "Revived
      // during the Fourth Shinobi World War"). The real revival, in ch. 656, is in batch 18.
      milestones: [at(560, { kind: 'revival' as const, label: 'Reanimated by Kabuto during the Fourth Shinobi World War' }, title(560))],
    },

    'obito-uchiha': {
      tagline: 'Kakashi\'s lost teammate, who dreamed of becoming Hokage.',
      importance: 'major',
      intro: [
        now('A cheerful, chronically late Uchiha in Minato\'s team who dreamed of becoming Hokage and clashed constantly with his teammate Kakashi.'),
        at(243, 'Crushed under falling rock during the Third Shinobi World War, he gave Kakashi his newly awakened Sharingan — the eye Kakashi has carried ever since.', wiki(243, 'Obito_Uchiha', 'Obito\'s gift to Kakashi.')),
        at(599, 'He survived. Years later the masked man known as Tobi, who had claimed to be Madara Uchiha, was unmasked as Obito.', title(599)),
        at(638, 'He went on to make himself the jinchūriki of the Ten-Tails.', title(638)),
      ],
      aliases: [at(599, 'Tobi', title(599))],
      relationships: [
        now(bond('kakashi', 'teammate', 'Teammate in Team Minato', 'Teammate in Team Minato')),
        now(bond('rin-nohara', 'teammate', 'Teammate in Team Minato', 'Teammate in Team Minato')),
        now(bond('minato', 'mentor', 'Team leader', 'Student')),
      ],
      milestones: [at(599, { kind: 'revelation' as const, label: 'Revealed as the masked man Tobi' }, title(599))],
    },

    'hashirama-senju': {
      tagline: 'The First Hokage and founder of Konoha.',
      importance: 'major',
      intro: [
        now('The First Hokage of Konohagakure. Long dead, he is dragged back into the world by Orochimaru\'s forbidden summoning during the invasion of Konoha.'),
        at(122, 'He wielded Wood Release, the power to grow living trees from chakra, which no one else of his era could use.', editor(122, 'Hashirama\'s trees in the battle against Hiruzen.')),
        at(386, 'Head of the Senju clan in the Warring States period, he made peace with his rival Madara Uchiha and founded Konoha with him.', wiki(386, 'Madara_Uchiha', 'The founding of Konoha by the Senju and Uchiha.')),
        at(626, 'Revived again near the end of the Fourth Shinobi World War, he told the story of his friendship with Madara.', title(620), title(626)),
      ],
      relationships: [
        at(619, bond('tsunade', 'family', 'Granddaughter', 'Grandfather'), wiki(619, 'Tsunade', 'Tsunade as Hashirama\'s granddaughter.')),
      ],
    },

    'tobirama-senju': {
      tagline: 'The Second Hokage, a brilliant and ruthless innovator.',
      importance: 'supporting',
      intro: [
        now('The Second Hokage. Like his predecessor, he is pulled back from death by Orochimaru to fight Hiruzen during the invasion of Konoha.'),
        at(525, 'He created the Impure World Reincarnation — the very technique used to revive him.', editor(525, 'Tobirama named as the technique\'s creator during the war arc.')),
        at(621, 'He was Hashirama\'s younger brother and succeeded him as Hokage.', title(621, undefined, 'medium')),
      ],
      techniques: [{ ...at(525, 'summoning-impure-world-reincarnation', editor(525, 'Creator of the technique.')), role: 'created' as const }],
      relationships: [at(621, bond('hashirama-senju', 'sibling', 'Older brother', 'Younger brother'), title(621, undefined, 'medium'))],
    },

    'kabuto-yakushi': {
      tagline: 'A soft-spoken examinee, always ready with advice.',
      importance: 'major',
      intro: [
        now('A courteous Konoha genin on his seventh attempt at the Chūnin Exams, Kabuto offers the rookies advice and data on their rivals.'),
        at(89, 'He is in fact a spy serving Orochimaru, planted among the examinees to gather information.', wiki(88, 'Kabuto_Yakushi', 'Kabuto\'s role as a spy.'), wiki(89, 'Kabuto_Yakushi', 'Kabuto overpowers Anbu guards.')),
        at(520, 'During the Fourth Shinobi World War he raised an army of the dead with the Impure World Reincarnation.', title(520)),
        at(589, 'Itachi trapped him in an endless loop and forced him to release the technique.', title(589)),
      ],
      relationships: [at(89, bond('orochimaru', 'leader', 'Master', 'Right-hand man'), wiki(88, 'Kabuto_Yakushi', 'Kabuto serving Orochimaru.'))],
      milestones: [at(89, { kind: 'revelation' as const, label: 'Revealed as Orochimaru\'s spy' }, wiki(88, 'Kabuto_Yakushi', 'Kabuto\'s role as a spy.'))],
    },

    nagato: {
      tagline: 'A war orphan of Amegakure taught by Jiraiya.',
      importance: 'major',
      intro: [
        now('A war orphan from Amegakure whom Jiraiya sheltered and trained during the Second Shinobi World War.'),
        at(373, 'Jiraiya recognised the Rinnegan in his eyes — the legendary eyes of the Sage of Six Paths.', title(373, 'Jiraiya\'s memories of his three students.', 'medium')),
        at(444, 'He is the true power behind Pain, Akatsuki\'s leader: from hiding, he controls six bodies through the Rinnegan.', editor(444, 'Naruto finds Nagato\'s hiding place.')),
        at(449, 'Persuaded by Naruto, he spent the last of his life reviving the people of Konoha killed in his attack.', title(449, undefined, 'medium')),
      ],
      aliases: [at(444, 'Pain', editor(444, 'Nagato revealed as the one controlling Pain.'))],
      relationships: [
        now(bond('jiraiya', 'mentor', 'Teacher', 'Student')),
        at(373, bond('konan', 'teammate', 'Childhood friend', 'Childhood friend'), title(373, undefined, 'medium')),
        at(373, bond('yahiko', 'teammate', 'Childhood friend', 'Childhood friend'), title(373, undefined, 'medium')),
      ],
      milestones: [at(449, { kind: 'death' as const, label: 'Dies after reviving Konoha\'s fallen' }, title(449, undefined, 'medium'))],
    },

    deidara: {
      tagline: 'An Akatsuki bomber for whom art is an explosion.',
      importance: 'supporting',
      intro: [
        now('A rogue ninja from Iwagakure and member of Akatsuki, Deidara moulds clay into explosive sculptures and believes true art lasts only an instant.'),
        at(250, 'He captured Gaara, the Kazekage, so that Akatsuki could extract the One-Tail.', title(249), editor(250, 'Gaara taken after their battle over Suna.')),
        at(362, 'Cornered by Sasuke, he died in a final, self-destructive explosion.', title(362)),
      ],
      relationships: [at(250, bond('sasori', 'teammate', 'Akatsuki partner', 'Akatsuki partner'), editor(250, 'Sasori and Deidara operate as a pair in Suna.'))],
      milestones: [at(362, { kind: 'death' as const, label: 'Dies in a self-destructive blast against Sasuke' }, title(362))],
    },

    'danzo-shimura': {
      tagline: 'Head of Root, Konoha\'s hidden shadow.',
      importance: 'major',
      intro: [
        now('A Konoha elder who believes the village survives only through what is done in its shadows.'),
        at(285, 'He leads Root, a secret branch of the Anbu, and placed one of its agents, Sai, in Team Kakashi.', title(285)),
        at(401, 'He was among the Konoha leaders behind the order to destroy the Uchiha clan — the mission Itachi carried out.', title(401, 'Part of the account of the Uchiha clan\'s fall (ch. 399–401).', 'medium')),
        at(481, 'Made acting Hokage after Pain\'s attack, he was killed by Sasuke during the Five Kage Summit.', title(452), title(481)),
      ],
      relationships: [at(285, bond('sai', 'subordinate', 'Root agent', 'Commander'), title(285))],
      milestones: [at(481, { kind: 'death' as const, label: 'Killed by Sasuke' }, title(481))],
    },

    'shikamaru-nara': {
      tagline: 'A lazy genius who would rather watch the clouds.',
      importance: 'major',
      intro: [
        now('A member of Team 10 alongside Ino and Chōji, Shikamaru calls everything a drag, yet he is a strategist of rare intelligence.'),
        at(74, 'His clan\'s Shadow Imitation Technique binds an opponent to his own shadow and forces them to copy his movements.', title(74, 'His preliminary match against Kin Tsuchi.', 'medium')),
        at(172, 'He was the only one of his graduating class to be promoted to chūnin in Part I.', wiki(172, 'Shikamaru_Nara', 'Shikamaru as the only chūnin of his class.')),
        at(182, 'He led the team sent to bring Sasuke back after he left the village.', title(182, 'The Sasuke Recovery Team assembles.', 'medium')),
      ],
      techniques: [{ ...at(74, 'shadow-imitation-technique', title(74, 'First seen in his preliminary match.', 'medium')), role: 'inherited' as const }],
      relationships: [
        now(bond('asuma-sarutobi', 'mentor', 'Team leader', 'Student')),
        now(bond('ino-yamanaka', 'teammate', 'Team 10', 'Team 10')),
        now(bond('choji-akimichi', 'teammate', 'Team 10 and closest friend', 'Team 10 and closest friend')),
      ],
    },
};

/**
 * Batches are merged field by field, so a batch can add (say) `sections` to a
 * character that also has an entry here. Where both set the same field, the
 * entry in this file wins.
 */
const batches = [batch1, batch2, batch3, batch4, batch5, batch6, batch7, batch8, batch9, batch10, batch13, batch14, batch19, batch20, batch21, batch22, batch23, batch24, batch25, batch26, batch27, batch28, batch29, batch30, batch31, batch32, batch33, batch34, batch35, batch36, batch37, batch38, batch39, batch40, batch41, batch42, batch43, batch44, batch45, batch46, batch47, batch48, batch49];
const merged: Enrichment['characters'] = {};
for (const source of [...batches.map((b) => b.characters), characters]) {
  for (const [id, entry] of Object.entries(source)) merged[id] = { ...merged[id], ...entry };
}
// Batch 18 only adds milestones: appended to whatever a character already has, never replacing it.
for (const [id, entry] of Object.entries(batch18.characters)) {
  merged[id] = { ...merged[id], milestones: [...(merged[id]?.milestones ?? []), ...(entry.milestones ?? [])] };
}

const editorialEnrichment: Enrichment = {
  characters: merged,

  jutsu: {
    ...batch1.jutsu,
    ...batch2.jutsu,
    ...batch11.jutsu,
    ...batch15.jutsu,
    ...batch17.jutsu,
    'shadow-imitation-technique': {
      reveal: reveal(74, title(74, 'Shikamaru\'s preliminary match; may appear earlier — check ch. 55.', 'medium')),
      tagline: 'The Nara clan\'s art of seizing an enemy\'s shadow.',
      classification: ['ninjutsu'],
      description: [now('The user stretches their shadow across the ground to join the target\'s. Once connected, the target is frozen in place and forced to mirror the user\'s every movement.')],
      simulationProfile: { form: 'binding', delivery: 'static', scale: 'body', potential: 'medium', note: 'A shadow line racing across the ground to join the target\'s.' },
    },
    'mind-body-switch-technique': {
      tagline: 'The Yamanaka clan\'s art of entering another\'s mind.',
      classification: ['ninjutsu'],
      description: [now('The user projects their consciousness into a target and takes control of their body, while their own body lies unconscious. If the projection misses, the user is left helpless for several moments.')],
    },
    'multi-size-technique': {
      reveal: reveal(87, editor(87, 'Chōji\'s preliminary match; may appear earlier in the Forest of Death.')),
      tagline: 'The Akimichi clan\'s art of swelling to enormous size.',
      classification: ['ninjutsu'],
      description: [now('The user converts calories into chakra to enlarge their body, often rolling into a rampaging human boulder.')],
      simulationProfile: { form: 'body', delivery: 'charge', scale: 'building', potential: 'medium' },
    },
    'sage-mode': {
      reveal: reveal(377, title(377)),
      tagline: 'Drawing the world\'s natural energy into one\'s own chakra.',
      classification: ['ninjutsu'],
      description: [
        now('By drawing the natural energy of the world into their own chakra, a user enters Sage Mode and gains heightened strength, perception and resilience. Markings appear around the eyes when it is active.'),
        at(409, 'Gathering natural energy demands total stillness, and absorbing too much of it turns the user to stone — a danger Naruto had to train to overcome.', title(409)),
      ],
      simulationProfile: { form: 'aura', delivery: 'static', scale: 'body', potential: 'high', note: 'A still, gathering stance; markings settling around the eyes.' },
    },
    'wood-release': {
      reveal: reveal(122, editor(122, 'Hashirama\'s trees in the battle against Hiruzen.')),
      tagline: 'Growing living wood from chakra.',
      classification: ['kekkei-genkai'],
      description: [
        now('Hashirama Senju\'s signature power: trees, roots and wooden structures called forth from chakra.'),
        at(291, 'It combines earth and water natures. After Hashirama, only those given his cells — such as Yamato — have been able to use it.', editor(291, 'Yamato\'s Wood Release and its origin.')),
      ],
      simulationProfile: { form: 'construct', delivery: 'area', scale: 'landscape', potential: 'high' },
    },
    'mangekyo-sharingan': {
      reveal: reveal(147, editor(147, 'Itachi\'s Mangekyō during his fight with Kakashi (ch. 142–147).')),
      tagline: 'A rarer, more powerful stage of the Sharingan.',
      classification: ['dojutsu', 'kekkei-genkai'],
      description: [
        now('A rare, more powerful stage of the Sharingan with a pattern unique to each wielder. It grants techniques such as Tsukuyomi and Amaterasu.'),
        at(385, 'Every use strains the eyes, and over time the wielder goes blind.', title(385)),
      ],
    },
    'ice-release': {
      reveal: reveal(26, editor(26, 'Haku\'s ice mirrors on the bridge (ch. 24–26).')),
      tagline: 'Haku\'s bloodline: ice formed from wind and water.',
      description: [now('A kekkei genkai that fuses wind and water chakra into ice. Haku uses it to build a dome of mirrors that he can move between almost instantly.')],
      simulationProfile: { form: 'construct', delivery: 'area', scale: 'building', potential: 'high', note: 'A dome of reflective ice panels.' },
    },
    'summoning-impure-world-reincarnation': {
      reveal: reveal(119, editor(119, 'Orochimaru revives the First and Second Hokage during the invasion (ch. 118–119).')),
      tagline: 'A forbidden summoning that calls the dead back to fight.',
      classification: ['ninjutsu'],
      description: [
        now('A forbidden technique that binds a dead person\'s soul to a living sacrifice, returning them to the world under the summoner\'s control.'),
        at(520, 'Kabuto refined it to raise an army of the dead for the Fourth Shinobi World War.', title(520)),
        at(525, 'It was created by the Second Hokage, Tobirama Senju.', editor(525, 'Creator named during the war arc.')),
      ],
    },
    rinnegan: {
      tagline: 'The legendary eyes of the Sage of Six Paths.',
      classification: ['dojutsu'],
      description: [now('A legendary dōjutsu of concentric, rippled rings, said to have belonged to the Sage of Six Paths, the founder of ninjutsu.')],
    },
  },

  archive: {
    ...atlasBatch.archive,
    ...batch1.archive,
    ...batch2.archive,
    ...batch12.archive,
    ...batch16.archive,
    ...batch17.archive,
    nara: {
      tagline: 'Konoha\'s clan of shadow-wielding strategists.',
      overview: [at(74, 'A Konoha clan whose members pair sharp minds with techniques that manipulate shadows.', title(74, 'Shikamaru\'s shadow technique.', 'medium'))],
    },
    yamanaka: {
      tagline: 'Konoha\'s clan of mind techniques.',
      overview: [at(72, 'A Konoha clan whose members specialise in techniques that enter and control other people\'s minds.', title(72, 'Ino\'s preliminary match.', 'medium'))],
    },
    akimichi: {
      tagline: 'Konoha\'s clan of body-expansion techniques.',
      overview: [at(87, 'A Konoha clan known for big appetites and for techniques that enlarge the body.', editor(87, 'Chōji\'s preliminary match.'))],
    },
    aburame: {
      tagline: 'Konoha\'s clan of insect hosts.',
      overview: [at(69, 'A Konoha clan whose members host swarms of chakra-eating insects in their own bodies.', editor(69, 'Shino\'s insects in the preliminaries.'))],
    },
    inuzuka: {
      tagline: 'Konoha\'s clan of ninja hounds.',
      overview: [now('A Konoha clan whose shinobi fight alongside ninja dogs raised as lifelong partners — as Kiba does with Akamaru.')],
    },
    senju: {
      tagline: 'The clan of the First and Second Hokage.',
      overview: [
        now('The clan of the First and Second Hokage.'),
        at(386, 'Once the Uchiha\'s great rivals in the Warring States period, the Senju made peace with them and founded Konoha together.', wiki(386, 'Madara_Uchiha', 'The Senju–Uchiha rivalry and the founding.')),
      ],
    },
    sarutobi: {
      tagline: 'The family of the Third Hokage.',
      overview: [now('A Konoha family to which the Third Hokage, Hiruzen, belongs.')],
    },
    kirigakure: {
      overview: [
        now('The hidden village of the Land of Water.'),
        at(14, 'It was once nicknamed the Village of the Bloody Mist, for graduation exams in which students had to kill one another.', wiki(14, 'Zabuza_Momochi', 'Kiri\'s former graduation exams.')),
      ],
    },
    kumogakure: {
      overview: [
        now('The hidden village of the Land of Lightning.'),
        at(102, 'Years earlier, its head ninja tried to abduct the young Hinata Hyūga while visiting Konoha for a peace treaty — an incident that later cost Neji\'s father his life.', wiki(102, 'Neji_Hy%C5%ABga', 'The attempted abduction and its consequences.')),
      ],
    },
    otogakure: {
      tagline: 'The Village Hidden in the Sound.',
      overview: [
        now('A small, recently founded hidden village whose genin entered the Chūnin Exams in Konoha.'),
        at(93, 'It was created by Orochimaru as his own base, and its forces joined Sunagakure in the invasion of Konoha.', title(92), editor(93, 'The Oto–Suna plan against Konoha.')),
      ],
    },
    amegakure: {
      tagline: 'The Village Hidden in the Rain.',
      overview: [
        now('A hidden village whose genin took part in the Chūnin Exams in Konoha.'),
        at(373, 'It lies in a small country battered by the wars of its larger neighbours, where the rain almost never stops — the home of Nagato, Yahiko and Konan.', title(372), title(373, undefined, 'medium')),
      ],
    },
    iwagakure: {
      tagline: 'The Village Hidden in the Stones.',
      overview: [now('The hidden village of the Land of Earth, Konoha\'s enemy in the Third Shinobi World War.')],
    },
    uzushiogakure: {
      tagline: 'The village of the Uzumaki clan.',
      overview: [now('The home village of the Uzumaki clan, whose members were famed for their sealing techniques and unusually strong life force.')],
    },
  },
};

/**
 * The knowledge-base pass (./knowledge, docs/KNOWLEDGE_BASE.md) layered over the entries above, field by field:
 * where both set a field, the knowledge base's researched version wins. Curated records are still protected by
 * applyEnrichment (../enrich.ts), which never overwrites hand-written text.
 */
const layer = <T extends object>(base: Record<string, T>, top: Record<string, T>): Record<string, T> => {
  const out = { ...base };
  for (const [id, entry] of Object.entries(top)) out[id] = { ...out[id], ...entry };
  return out;
};

export const enrichment: Enrichment = {
  characters: editorialEnrichment.characters,
  jutsu: layer(editorialEnrichment.jutsu, knowledge.jutsu),
  archive: layer(editorialEnrichment.archive, knowledge.archive),
};
