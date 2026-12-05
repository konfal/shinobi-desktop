import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, epilogue, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 46 — biography audit (Dec 2026), "Needs improvement" group: Kirigakure — the
 * Fifth Mizukage and her bodyguards, the reanimated Second Mizukage, and the Seven Ninja
 * Swordsmen of the Mist. The Swordsmen appear in the manga only in passing (ch. 522–559,
 * 668); their fights are anime material, labelled as such, and they end as `Limited:`.
 */
const duy = (name: string) =>
  at(668, `Some time after the Third Shinobi World War, ${name} and the other Swordsmen cornered the young Guy, Ebisu and Genma, until Guy's father, Might Duy, opened the Eight Gates and held them off at the cost of his life.`, read(668, 'Might Duy.'));
const swordsmenRevived = at(523, 'Reanimated by Kabuto in the Fourth Shinobi World War with the rest of the Seven Swordsmen, they were set against the Allied Third Division under Kakashi.', read(522, 'The Seven Swordsmen.'), read(523, 'Against the Swordsmen.'));

export const batch46: Enrichment = {
  characters: {
    'mei-terumi': {
      intro: [
        now('The Fifth Mizukage, the leader of Kirigakure, who brought her village out of the bloody era of the Fourth Mizukage. Charming and good-humoured, she is quick to turn deadly when crossed.'),
        at(461, 'She came to the Kage Summit with Ao and Chōjūrō as her bodyguards, and was there when Ao exposed Danzō\'s use of a stolen Sharingan.', read(454, 'The Kage set out.'), read(461, 'Danzō admits it.')),
        at(466, 'She has two kekkei genkai: Lava Release, which spits melting mud, and Boil Release, a corrosive mist. With them she nearly overwhelmed Sasuke at the Summit, until Zetsu drained her chakra and gave it to him.', read(465, 'The Mizukage.'), read(466, 'Lava and vapour.'), read(466, 'Stolen chakra.')),
        at(473, 'When the masked man declared war, she backed the alliance of the five villages and the protection of the jinchūriki, and she rescued Ao from Danzō\'s agent.', read(468, 'Toward an alliance.'), read(468, 'Protecting the jinchūriki.'), read(473, 'Captures and rescues.')),
        at(563, 'In the war she guarded the daimyō, then was sent to the front by the Fourth Hokage\'s teleportation formation to face Madara, hiding the field in mist to blind him.', read(536, 'Defending the daimyō.'), read(562, 'A dangerous transfer.'), read(563, 'Ōnoki\'s strategy.')),
        at(575, 'With the other Kage she was brought down by his poison pollen and Susanoo.', read(575, 'The Kage fall.')),
        at(700, 'Fifteen years later, retired, she meets with the other former Kage while Chōjūrō leads Kirigakure.', epilogue, sequel('Mei among the former Kage.')),
      ],
    },
    ao: {
      intro: [
        now('A gruff veteran of Kirigakure and bodyguard to the Fifth Mizukage, with a patch over his right eye. A veteran of many battles who has served the village for a long time, he is blunt, suspicious of everyone, and forever lecturing the younger Chōjūrō on a bodyguard\'s duty.'),
        at(459, 'Under the patch is a Byakugan taken from a fallen member of the Hyūga. With it he saw that Danzō was using Shisui Uchiha\'s eye on the Summit.', read(459, 'Shisui\'s eye.')),
        at(461, 'Confronted, Danzō admitted he had used the eye to steer the meeting his way.', read(461, 'Danzō admits it.')),
        at(465, 'Left to guard Danzō, he went after him when Sasuke\'s arrival gave Danzō the chance to flee.', read(461, 'Danzō admits it.'), read(465, 'Mifune\'s blade.')),
        at(473, 'Danzō\'s agent Fū entered his body to steal that eye, and finding it guarded against theft, tried to cut off Ao\'s head; the Mizukage saw through it and saved him.', read(469, 'Ao trapped.'), read(471, 'The guarded eye.'), read(473, 'Captures and rescues.')),
        at(566, 'In the war he served as a sensor at headquarters, and felt Killer B transform into the Eight-Tails far away.', read(566, 'The Eight-Tails.')),
      ],
    },
    chojuro: {
      intro: [
        now('A timid, bespectacled young swordsman of Kirigakure and bodyguard to the Fifth Mizukage. Despite his nerves, he is one of the Seven Ninja Swordsmen of the Mist, and carries the twin-handled blade Hiramekarei.'),
        at(466, 'At the Kage Summit he stood with the Mizukage against Sasuke, and Zetsu drained his chakra along with hers.', read(465, 'The Mizukage.'), read(466, 'Stolen chakra.')),
        at(536, 'In the war he guarded the Fire Daimyō\'s camp beside the Mizukage.', read(536, 'Defending the daimyō.')),
        at(562, 'When the Mizukage was sent to the front, he stayed behind to guard the daimyō.', read(562, 'A dangerous transfer.')),
        at(700, 'Fifteen years later he is the Sixth Mizukage, among the Kage waiting for Naruto at the Kage Summit.', epilogue, sequel('Chōjūrō as Sixth Mizukage.')),
      ],
    },
    'gengetsu-hozuki': {
      intro: [
        at(525, 'The Second Mizukage, brought back by Kabuto: a showman of the Hōzuki clan with a mastery of illusions and clones.', read(525, 'Four Kage.')),
        at(548, 'Reanimated alongside the Third Raikage, he regretted being forced to fight, and freely told the Fourth Division his abilities.', read(546, 'Old and new Kage.'), read(548, 'Itachi and Nagato.')),
        at(553, 'He gave the Allied squad sent against him a hard fight before Gaara and Ōnoki took him on.', read(553, 'The Third Raikage.')),
        at(556, 'Even after telling them his weaknesses he was not beaten: his oily water soaked Gaara\'s sand and made it useless, and he hid behind the mirage of a giant clam while mocking the old Tsuchikage\'s bad back. Ōnoki smashed the clam, throwing out his back in the process.', read(556, 'Oily water.'), read(556, 'The giant clam.'), read(556, 'Heavier.')),
        at(557, 'His last trick was a clone made of steam, condensed into the shape of a boy, too fast for Gaara\'s sand, which tore the sealing team\'s tags.', read(557, 'Steam becomes a boy.'), read(557, 'Torn tags.')),
        at(558, 'In the end Gaara, joined by Naruto\'s clone, sealed him — and he said the two young Kage made a good team, and that he had enjoyed himself.', read(558, 'The Mizukage sealed.')),
      ],
    },
    'ameyuri-ringo': {
      intro: [
        now('One of the Seven Swordsmen of the Mist, wielder of the twin lightning blades Kiba. Kabuto reanimated her for the war.'),
        swordsmenRevived,
        animeOnly('In the anime she died young of an incurable disease. Reanimated, she was a playful hunter who never let her prey escape. She took a liking to Omoi of Kumogakure, who stood and fought her when others fled; before she was sealed she gave him her swords.', anime('shippuden', 289, 'Ameyuri_Ringo', 'Ameyuri and Omoi.')),
      ],
    },
    'jinpachi-munashi': {
      intro: [
        now('One of the Seven Swordsmen of the Mist, wielder of Shibuki, a blade lined with explosive tags that reloads from a built-in scroll. Kabuto reanimated him for the war.'),
        swordsmenRevived,
        animeOnly('In the anime he had killed his own older brother. Reanimated, he blasted Allied soldiers for fun, heedless of his own allies, and quarrelled with Kushimaru over which of them would take Zabuza\'s Kubikiribōchō back from Kakashi.', anime('shippuden', 288, 'Jinpachi_Munashi', 'Jinpachi and Kushimaru.')),
      ],
    },
    'juzo-biwa': {
      intro: [
        now('One of the Seven Swordsmen of the Mist and the wielder of Kubikiribōchō, the great cleaver Zabuza later carried. His brutality made him famous across the shinobi world.'),
        duy('Jūzō'),
        animeOnly('In the anime he survived that encounter, left the village and joined Akatsuki, where he was Itachi\'s first partner. He died in the Land of Water after the Fourth Mizukage\'s tailed-beast ball broke his sword.', anime('shippuden', 456, 'Jūzō_Biwa', 'Jūzō and Itachi.')),
      ],
    },
    'kushimaru-kuriarare': {
      intro: [
        now('One of the Seven Swordsmen of the Mist, wielder of Nuibari, a long needle trailing wire that stitches its victims together. Kabuto reanimated him for the war.'),
        duy('Kushimaru'),
        animeOnly('In the anime, masked and gangly, he had killed his own teacher. Reanimated, he laughed as he skewered enemies, and quarrelled with Jinpachi over which of them would take back Kubikiribōchō from Kakashi.', anime('shippuden', 288, 'Kushimaru_Kuriarare', 'Kushimaru and Jinpachi.')),
      ],
    },
    'fuguki-suikazan': {
      intro: [
        now('One of the Seven Ninja Swordsmen of the Mist, the wielder of Samehada before Kisame.'),
        at(507, 'He taught his subordinate Kisame that the village\'s secrets were worth more than any comrade\'s life — then sold those secrets himself, and Kisame killed him and took Samehada.', wiki(507, 'Fuguki_Suikazan', 'Kisame\'s memory.')),
        at(559, 'Reanimated in the war, he was cut down by Kakashi and sealed by Sai.', read(559, 'Fuguki sealed.')),
        duy('Fuguki'),
      ],
    },
    'raiga-kurosuki': {
      intro: [
        now('One of the Seven Ninja Swordsmen of the Mist in the generation of Might Duy, wielder of the twin lightning blades Kiba.'),
        duy('Raiga'),
        animeOnly('In the anime he deserted Kirigakure with Ranmaru, a frail boy who served as his eyes and ears, and became the tyrant of a mining village in the Land of Rivers, where he buried those who defied him alive. Naruto and his comrades finally stopped him.', anime('naruto', 154, 'Raiga_Kurosuki', 'The Kurosuki family.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
