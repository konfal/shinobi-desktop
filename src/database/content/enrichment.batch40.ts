import type { Enrichment } from '../enrich.ts';

import { at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 40 — biography audit (Dec 2026), "Needs improvement" group: the Sound Four and
 * Sasuke's team Hebi/Taka. Each intro replaces the earlier one and keeps every earlier
 * fact at the same or a later gate.
 */
export const batch40: Enrichment = {
  characters: {
    jirobo: {
      intro: [
        now('The largest of the Sound Four, Orochimaru\'s elite bodyguards. Calm and stolid compared with his teammates, he was forever scolding Tayuya for her foul mouth, while she called him "fatso".'),
        at(118, 'With the others, he raised the barrier that sealed the Third Hokage inside his battle with Orochimaru during the invasion of Konoha, then fled with their wounded master.', read(115, 'The Sound Four\'s barrier.'), read(138, 'Orochimaru retreats.')),
        at(185, 'He helped escort Sasuke out of Konoha to Orochimaru. When the four ran into Raidō and Genma on the road, they used the power of their cursed seals to leave both jōnin close to death.', read(181, 'Thank you.'), read(185, 'Raidō and Genma fall.')),
        at(187, 'When Shikamaru\'s team caught up, Jirōbō sealed them all inside a dome of rock that drained their chakra into him, staying behind while the others carried Sasuke on. Neji found the weak point and they broke free.', read(186, 'The rock prison.'), read(187, 'The weak point.')),
        at(191, 'Chōji stayed to fight him alone. Jirōbō called up both levels of his cursed seal, but after Chōji swallowed all three of his clan\'s secret pills he struck Jirōbō down, killing him.', read(189, 'The yellow pill.'), read(190, 'The red pill.'), read(191, 'Jirōbō dies.')),
        at(191, 'His bickering with Tayuya gave away Shikamaru, who joined the others disguised as Jirōbō but failed to rebuke her.', read(191, 'A false Jirōbō.')),
        at(585, 'Kabuto, who had taken the Sound Four\'s cells into himself, later called up Jirōbō\'s Earth Release against Sasuke and Itachi.', read(585, 'The Sound Four.')),
      ],
    },
    kidomaru: {
      intro: [
        now('A six-armed member of the Sound Four, Orochimaru\'s elite bodyguards.'),
        at(118, 'With the others, he raised the barrier that sealed the Third Hokage inside his battle with Orochimaru during the invasion of Konoha.', read(115, 'The Sound Four\'s barrier.')),
        at(185, 'He helped escort Sasuke out of Konoha to Orochimaru, and with the others left the jōnin Raidō and Genma close to death on the way.', read(185, 'Raidō and Genma fall.')),
        at(192, 'The sharpest strategist of the group, he treats a fight like a game and fights from a distance with webs of chakra-hardened silk spun from his mouth. He caught most of Shikamaru\'s team in his web and sealed Neji in a cocoon.', read(191, 'Kidōmaru\'s web.'), read(192, 'Neji cocooned.')),
        at(195, 'Neji stayed behind to fight him alone. Kidōmaru coated himself in golden armour against the Sixty-Four Palms, switched to long-range attacks, and patiently tested the Byakugan until he found its blind spot.', read(194, 'Golden armour.'), read(195, 'The blind spot.')),
        at(198, 'At the second level of his cursed seal he shot guided arrows into that blind spot, but Neji let one strike him, sent his chakra back down its guiding string and killed him. With his last breath Kidōmaru said Sasuke was already Orochimaru\'s.', read(196, 'A guided arrow.'), read(197, 'Down the string.'), read(198, 'Kidōmaru\'s last words.')),
        at(585, 'Kabuto later called up his webbing against Sasuke and Itachi.', read(585, 'The Sound Four.')),
      ],
    },
    'sakon-and-ukon': {
      intro: [
        now('Twin brothers of the Sound Four, Orochimaru\'s elite bodyguards, and its apparent leaders. Through their kekkei genkai Ukon can merge into Sakon\'s body — or into an enemy\'s, attacking from inside. Spiteful and showy, Sakon likes to toy with his opponents, and Orochimaru\'s followers counted him the fastest and strongest of the four.'),
        now('With the others they had raised the barrier around the Third Hokage\'s battle with Orochimaru, helped carry Sasuke out of Konoha, and left the jōnin Raidō and Genma close to death on the way.', read(115, 'The Sound Four\'s barrier.'), read(185, 'Raidō and Genma fall.')),
        at(204, 'Against Kiba and Akamaru they went to the second level of their cursed seals. Akamaru blinded Sakon, but Ukon fused with Kiba\'s body.', read(203, 'The brothers\' second level.'), read(204, 'Inside Kiba.')),
        at(205, 'Kiba drove a kunai into himself to wound Ukon too, forcing him out.', read(204, 'Kiba stabs himself.'), read(205, 'Ukon pulls out.')),
        at(212, 'They tracked Kiba down the river, Ukon hiding his scent inside Kiba\'s own discarded coat.', read(212, 'The coat trick.')),
        at(216, 'Kankurō of the Sand arrived and defeated them. Sakon tried to merge into him, but the puppeteer trapped both brothers inside his puppet Kuroari and crushed them.', read(213, 'Kankurō\'s puppets.'), read(214, 'Kuroari.')),
        at(585, 'Kabuto, who had taken their cells into himself, later used their power against Sasuke and Itachi.', read(585, 'The Sound Four.')),
      ],
    },
    tayuya: {
      intro: [
        now('The foul-mouthed kunoichi of the Sound Four, Orochimaru\'s elite bodyguards. Blunt and abrasive even to her teammates, she called Jirōbō "fatso" whenever he scolded her for her language.'),
        at(118, 'With the others, she raised the barrier that sealed the Third Hokage inside his battle with Orochimaru during the invasion of Konoha.', read(115, 'The Sound Four\'s barrier.')),
        at(185, 'She helped escort Sasuke out of Konoha to Orochimaru, and with the others left the jōnin Raidō and Genma close to death on the way.', read(185, 'Raidō and Genma fall.')),
        at(201, 'Left with the coffin, she was shocked to see Kimimaro, the dying former leader of their group, come to take it from her.', read(201, 'The coffin taken.')),
        at(207, 'With her flute she commands three summoned demons, the Doki, and casts genjutsu, keeping her own distance from the fight. Against Shikamaru her music covered every opening, until he learned which finger positions gave which orders.', read(203, 'The flute.'), read(206, 'A new tune.'), read(207, 'Reading the fingers.')),
        at(208, 'At the second level of her cursed seal she broke free of his shadow and caught him in a genjutsu, but walked into a trap he had already laid.', read(208, 'Level two.'), read(208, 'The bait.')),
        at(216, 'She held Shikamaru at bay until Temari arrived and defeated her: Tayuya\'s sound could not cut through Temari\'s wind, and Temari\'s summon Kamatari levelled the forest and crushed her.', read(212, 'The Sand arrives.'), read(214, 'Sound against wind.'), read(214, 'Kamatari.')),
      ],
    },
    karin: {
      intro: [
        now('A kunoichi running one of Orochimaru\'s hideouts, recruited by Sasuke for his new team.'),
        at(348, 'She refused him at first, but once they were alone she was far keener to come along, and she bickered with Suigetsu from the start.', read(348, 'Karin refuses.'), read(348, 'A change of heart.')),
        at(349, 'She warned Sasuke about Jūgo, explaining that Orochimaru\'s cursed seals had been made by experimenting on him.', read(349, 'Where the seals came from.')),
        at(365, 'She is an exceptional sensor who can track chakra over great distances, and her warnings let the team slip away from the Leaf ninja pursuing Sasuke.', read(365, 'Karin senses them.')),
        at(412, 'Letting a wounded ally bite her restores their chakra and heals them, as she healed Sasuke against Killer B.', read(412, 'Going all out.')),
        at(481, 'She went with Sasuke to the Kage Summit and his fight with Danzō. When Danzō seized her as a shield, Sasuke ran his blade through both of them.', read(475, 'An arm of eyes.'), read(480, 'Through Karin.'), read(481, 'Never Hiruzen.')),
        at(482, 'She had first met Sasuke in the Forest of Death, when as a genin of Kusagakure in the Chūnin Exams she was saved from a bear by him.', wiki(482, 'Karin', 'Karin\'s memory of the Chūnin Exams.')),
        at(574, 'Sakura healed her, and Konoha took her prisoner.', read(483, 'One last appeal.'), read(574, 'Karin\'s escape plan.')),
        at(579, 'Kabuto had copied her Uzumaki healing in experiments on her.', read(579, 'Stolen abilities.')),
        at(663, 'Freed, she went to the war with Orochimaru\'s group and there wrecked part of a Zetsu statue with the Uzumaki chakra chains.', read(627, 'The Hokage set out.'), read(663, 'Karin\'s chains.')),
      ],
    },
    jugo: {
      intro: [
        now('A gentle young man subject to uncontrollable fits of murderous rage, held in Orochimaru\'s northern hideout.'),
        at(349, 'His clan\'s ability to absorb natural energy is the origin of the cursed seals Orochimaru branded on his followers. He had become Orochimaru\'s prisoner willingly, hoping for a cure.', read(349, 'Where the seals came from.')),
        at(351, 'He attacked Sasuke the moment his cell opened, then fled back inside, begging them to go before he hurt anyone.', read(350, 'Jūgo.'), read(351, 'Back into the cell.')),
        at(352, 'Only Kimimaro, his friend, had ever been able to calm him. Learning that Kimimaro had died for Sasuke\'s sake, he decided to follow Sasuke in his place.', read(352, 'Kimimaro\'s legacy.')),
        at(365, 'He speaks with animals, and once sent birds off with scraps of Sasuke\'s shirt to scatter his scent.', read(365, 'False trails.')),
        at(413, 'He can reshape his own body freely with that power, without the cursed seal eating away at him, and used his own flesh to heal Sasuke.', read(413, 'The Eight-Tails.')),
        at(473, 'At the Kage Summit his rage took over against the Kumogakure ninja until the Raikage beat him; he was later captured in the Land of Iron.', read(461, 'Jūgo steps up.'), read(462, 'Jūgo falls.'), read(473, 'Captures and rescues.')),
        at(593, 'After escaping, he found Sasuke and helped him revive Orochimaru.', read(522, 'Escape from the Land of Iron.'), read(592, 'Taka finds him.'), read(593, 'From Anko\'s seal.')),
        at(648, 'In the war he lent Sasuke\'s Susanoo his natural energy.', read(648, 'A sage\'s Susanoo.')),
      ],
    },
    'suigetsu-hozuki': {
      intro: [
        now('A sharp-tongued prisoner of Orochimaru, freed by Sasuke to join his new team.'),
        at(347, 'He can turn his body to water, and wants to collect the swords of the Seven Ninja Swordsmen of the Mist — starting with Zabuza\'s, which he took from its grave in the Land of Waves.', read(347, 'A team of four.'), read(347, 'Zabuza\'s sword.')),
        at(351, 'He quarrels constantly with Karin, and fought Jūgo when the giant lost control.', read(348, 'Karin refuses.'), read(351, 'Suigetsu steps in.')),
        at(414, 'Against the Eight-Tails, he spread his own body into a barrier to shield the team.', read(414, 'Suigetsu\'s shield.')),
        at(473, 'He was captured in the Land of Iron after the Kage Summit.', read(473, 'Captures and rescues.')),
        at(523, 'After escaping, he explained why he wants the swordsmen\'s blades and what each can do. He and his older brother Mangetsu were born in Kirigakure, where both were thought prodigies.', read(522, 'Escape from the Land of Iron.'), read(523, 'Suigetsu\'s explanation.')),
        at(593, 'He argued against Sasuke\'s plan to revive Orochimaru, his former captor, then greeted him sheepishly.', read(593, 'Sasuke\'s decision.'), read(593, 'Not interested in the war.')),
        at(635, 'He stayed with Orochimaru when Sasuke went to the war, and came with him to heal Tsunade.', read(627, 'The Hokage set out.'), read(635, 'Tsunade restored.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
