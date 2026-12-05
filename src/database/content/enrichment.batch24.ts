import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, editor, now, wiki } from './enrichmentKit.ts';

/**
 * Batch 24 — biography audit (Dec 2026): the Five Kage Summit and the eve of
 * the Fourth Shinobi World War — Kirigakure's elders, Root agents, the samurai
 * who met Sasuke, the five daimyō, the Infiltration and Reconnaissance Party,
 * and the island of Genbu. Method as in batch 19.
 */
export const batch24: Enrichment = {
  characters: {
    genji: {
      intro: [
        now('Genji is the elder of Kirigakure, a man who has given decades to the village\'s development and whose word carries as much weight as the Mizukage\'s on its gravest matters. Before Mei Terumī left for the Five Kage Summit, he handed her the Mizukage\'s hat, and chuckled warmly as she vowed to do her duty to the best of her ability.'),
        animeOnly('In the anime, taking Ao\'s advice, he recommended that Kirigakure stay out of the Chūnin Exams co-hosted by Konoha and Suna and concentrate on its internal affairs.', anime('shippuden', 394, 'Genji', 'Kiri declines the joint exams.')),
      ],
    },
    gonbee: {
      intro: [
        now('Gonbee is a jōnin of Kirigakure and a close associate of the elder Genji. Stern on the surface but caring underneath, he was Chōjūrō\'s superior and taught him strictly but with affection over the years. As the Mizukage set out for the Five Kage Summit, he told Chōjūrō to protect her by any means.'),
      ],
    },
    heki: {
      intro: [
        now('Heki is a veteran jōnin of Kirigakure who once fought many battles as Ao\'s partner before choosing to support the village from within as a close associate of the elder Genji. As Mei Terumī left for the Five Kage Summit, he asked Ao and Chōjūrō to make sure she did nothing improper at the meeting.'),
      ],
    },
    tera: {
      intro: [
        now('Tera is a member of Root who remains loyal to Danzō even though the faction has officially been disbanded, ready to carry out any order — even against Konoha\'s own shinobi. He and another Root agent had secretly been assigned to assassinate Anko Mitarashi, but with the village in crisis the mission was set aside in favour of finding Kabuto Yakushi before she did.'),
      ],
    },
    terai: {
      intro: [
        now('Terai is a member of Root who takes his orders directly from Danzō, unshakeably loyal even after Root was officially disbanded; the databook ranks his ability alongside that of Fū Yamanaka and Torune. Before leaving for the Five Kage Summit, Danzō ordered him to find Kabuto Yakushi before Anko Mitarashi could.'),
      ],
    },
    kurozuka: {
      tagline: 'A Land of Woods shinobi who sought revenge on Danzō.',
      intro: [
        now('Kurozuka was a shinobi of the Land of Woods, one of the last survivors of a group Danzō had destroyed. Fearless and loyal to his fallen comrades, he joined the ambush on Danzō and his escorts as they travelled to the Five Kage Summit, but Danzō cut the first wave down. Lying helpless, Kurozuka refused to answer Danzō\'s questions and was killed with one of his comrades\' swords; Danzō then used his body as a shield against the second wave and to find the remaining attackers, killing them all.'),
      ],
    },
    chiyomatsu: {
      intro: [
        now('Chiyomatsu is a samurai of the Land of Iron who rather admires shinobi and favours a single downward strike from above. During the Five Kage Summit he was in one of the squads searching for the intruder Sasuke Uchiha. Spotting a silhouette behind a pillar, he broke away to strike — and found only a cloak left as a lure, before Sasuke knocked him out from behind.'),
      ],
    },
    yoshiteru: {
      intro: [
        now('Yoshiteru is a dependable, high-ranking samurai of the Land of Iron who fights with two swords and can channel chakra through them to extend their reach, even striking at range. Ordered by Urakaku to capture the intruder Sasuke Uchiha at the Five Kage Summit, he led a squad against him, ignored Sasuke\'s warnings after his first attack was turned aside, and was quickly cut down.'),
      ],
    },
    ponta: {
      intro: [
        now('Ponta is a giant raccoon dog and the companion of Sabu, the enka master training Killer B. He warned the pair that Kisame had arrived and charged straight in, only to be beaten easily.'),
        at(469, 'Reckless in battle, he was then trapped in Kisame\'s great dome of water, and was freed only when Killer B lured the Samehada-fused Kisame away from Ponta and Sabu.', wiki(469, 'Ponta', 'Ponta\'s fighting style.')),
      ],
    },
    agara: {
      intro: [
        now('Agara was a chūnin of Takigakure on a mission with two other Taki shinobi when Kabuto Yakushi infiltrated their group. They gave chase, and Kabuto snapped Agara\'s neck to test his new powers. The trail of bodies Kabuto left — Agara\'s among them — led Anko Mitarashi\'s team to the Mountains\' Graveyard.'),
      ],
    },
    'earth-daimyo': {
      intro: [
        now('The Earth Daimyō is the feudal lord of the Land of Earth, an impatient man. When the five daimyō met by long-distance link to decide on the Allied Shinobi Forces, he pressed the hesitant Water Daimyō to answer and questioned whether he trusted his own shinobi, before his lecture was cut short by a warning that the link was draining its batteries. He backed the alliance without hesitation, and later complained from the daimyō\'s safe house that the shinobi were making life hard for them.'),
        at(677, 'After a night of mahjong and cards, the five daimyō were woken by news of a strange light in the sky — and were caught in the Infinite Tsukuyomi with the rest of the world, until Naruto and Sasuke ended it.', wiki(677, 'Earth_Daimyō', 'The daimyō caught in the Infinite Tsukuyomi.')),
      ],
    },
    'lightning-daimyo': {
      intro: [
        now('The Lightning Daimyō is the feudal lord of the Land of Lightning. When the five daimyō met to decide the Raikage\'s proposal for an alliance of shinobi, he supported the creation of the Allied Shinobi Forces, and in the daimyō\'s safe house during the war he discussed how the forces should be rewarded once it was won.'),
        at(677, 'He and the other lords had spent the night at mahjong and cards when they were caught, with everyone else, in the Infinite Tsukuyomi — released only when Naruto and Sasuke ended the war.', wiki(677, 'Lightning_Daimyō', 'The daimyō caught in the Infinite Tsukuyomi.')),
      ],
    },
    'water-daimyo': {
      intro: [
        now('The Water Daimyō is the cautious feudal lord of the Land of Water. Asked to approve the Allied Shinobi Forces, he hesitated, fearing an alliance would give shinobi too much power — prompting the Earth Daimyō to ask whether he trusted his own ninja — before reluctantly giving his consent. He waited out the war in the daimyō\'s safe house.'),
        at(677, 'With the other lords he was caught in the Infinite Tsukuyomi after a night of cards, until Naruto and Sasuke freed the world.', wiki(677, 'Water_Daimyō', 'The daimyō caught in the Infinite Tsukuyomi.')),
      ],
    },
    'wind-daimyo-part-ii': {
      intro: [
        now('The Wind Daimyō of Part II is the feudal lord of the Land of Wind who succeeded the lord of Part I. Wary of Akatsuki\'s masked leader, who called himself Madara Uchiha, he was the third of the five daimyō to approve the Allied Shinobi Forces. During the war he grumbled about the cramped safe house the daimyō shared.'),
        at(677, 'He too was caught in the Infinite Tsukuyomi with the rest of the world, until Naruto and Sasuke brought it to an end.', wiki(677, 'Wind_Daimyō', 'The daimyō caught in the Infinite Tsukuyomi.')),
      ],
    },
    tenga: {
      intro: [
        now('Tenga is a cheerful, excitable agent of the daimyō\'s intelligence bureau who comes from a small country and takes great pride in his work. He ran the transmission screens linking the five daimyō as they debated the Allied Shinobi Forces, recorded their discussion and vote, and witnessed their decision.'),
        at(559, 'When the alliance divided into divisions, he was assigned to the Intelligence Division and was visibly flustered to meet its commander Inoichi Yamanaka, whom he admired.', arc(559, 'Fourth Shinobi World War: Confrontation')),
      ],
    },
    tobimaru: {
      intro: [
        now('Tobimaru is a messenger hawk of Sunagakure and the son of Takamaru, long Suna\'s fastest bird. Though still a rookie, he matches or even beats his father\'s speed. Returning from the Five Kage Summit, Gaara sent him ahead to tell the village what had happened at the meeting.'),
      ],
    },
    ranka: {
      intro: [
        now('Ranka is a chūnin of Konoha who handled autopsies for the Intelligence Division\'s Analysis Team, until feelings for Anko Mitarashi led him to transfer to her Infiltration and Reconnaissance Party; he cares for his teammates and dislikes seeing them take risks. Tracking Kabuto Yakushi, the team found three dead Takigakure shinobi, and Ranka confirmed Kabuto had killed them.'),
        at(520, 'When the team uncovered Tobi\'s White Zetsu army beneath the Mountains\' Graveyard, Anko sent them back with the news. Pursued by reanimated Akatsuki members, Ranka barely survived and was made into one of Sasori\'s puppets against the Surprise Attack Division, until Omoi cut the chakra threads and he was taken to be healed.', editor(520, 'Ranka and Tokuma as Sasori\'s puppets (ch. 518–520).')),
        animeOnly('In the anime he, Tokuma and Muta first joined Anko\'s search of Orochimaru\'s hideouts in place of Sai and Yamato.', anime('shippuden', 0, 'Ranka', 'Five Kage Summit (anime).')),
      ],
    },
    'tokuma-hyuga': {
      intro: [
        now('Tokuma Hyūga is a calm, selfless shinobi of Konoha\'s Hyūga clan and a member of the Infiltration and Reconnaissance Party. He has trained his Byakugan specifically for tracking. Following Kabuto\'s trail of corpses with Anko\'s team, he scouted ahead and saw Kabuto meeting Akatsuki\'s masked man before the two disappeared underground.'),
        at(515, 'Muta Aburame considered his Byakugan the finest in the clan.', wiki(515, 'Tokuma_Hyūga', 'Muta on Tokuma\'s Byakugan.')),
        at(520, 'With it he found the White Zetsu army hidden beneath the Mountains\' Graveyard. Ordered back to report, he stayed behind to hold off an approaching enemy team so the others could escape; captured, he was turned into one of Sasori\'s puppets against his own allies until Omoi cut the threads and he was carried off to be healed.', editor(520, 'Tokuma as Sasori\'s puppet (ch. 518–520).')),
      ],
    },
    'dango-mitsuki': {
      intro: [
        now('Dango Mitsuki is a chūnin of Konoha noted for his sharp powers of observation, who likes to gaze at the moon in his spare time. He belonged to the Infiltration and Reconnaissance Party that tracked Kabuto Yakushi to the Mountains\' Graveyard, and was shocked to learn there that Kabuto had joined forces with Tobi.'),
      ],
    },
    hikaru: {
      intro: [
        now('Hikaru is a shinobi of Kumogakure who captained the ship carrying Naruto to the island where he was to be hidden. Calm and hard-working, he is known as a show-off and has a habit of forgetting things he meant to say: he described the island\'s animals as harmless if left alone, but was about to mention the giant squid in its waters when it attacked. Delighted when Killer B arrived as the Eight-Tails to drive it off, he explained to a baffled Naruto that the rapping was simply B\'s style.'),
      ],
    },
    'kabure-tokisuki': {
      intro: [
        now('Kabure Tokisuki is a chūnin of Konoha, said to love fashionable things and to be rather weak-willed. After Naruto saved the village from Pain, Kabure was among the villagers who now admired him, and asked Naruto to sign an autograph for his child.'),
      ],
    },
    king: {
      intro: [
        now('King is a giant gorilla living on the island turtle Genbu, whom Killer B affectionately calls King-chan. He was about to attack the Konoha and Kumo shinobi Motoi was guiding across the island until B calmed him, and the two greeted each other with a fist bump.'),
        at(515, 'He was later among the island\'s animals that watched with interest as Might Guy opened his Eight Gates.', arc(515, 'Fourth Shinobi World War: Countdown')),
        animeOnly('The anime gives him a larger role, keeping the peace among the island\'s fiercest beasts.', anime('shippuden', 0, 'King', 'Island Turtle filler.')),
      ],
    },
    kintoki: {
      intro: [
        now('Kintoki is a giant bear living on the island turtle Genbu who wrestles sumo with Killer B. After beating him, B told Kintoki he had gone soft.'),
        at(515, 'Kintoki was later among the animals that watched Might Guy open the sixth of his Eight Gates.', arc(515, 'Fourth Shinobi World War: Countdown')),
      ],
    },
    furui: {
      intro: [
        now('Furui was an elite shinobi of Kumogakure and a member of the team the Third Raikage formed to subdue the Eight-Tails whenever its jinchūriki lost control, fighting with a weighted chain to pin the beast down. Some thirty years before the Fourth Shinobi World War he was impaled on one of the Eight-Tails\' horns during a rampage. His death long soured the friendship between his son Motoi and Killer B, who became the beast\'s next jinchūriki.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
