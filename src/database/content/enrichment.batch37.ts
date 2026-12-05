import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 37 — biography audit (Dec 2026), "Needs improvement" group: figures from
 * Kabuto's past, Root, the Sand council, the warring-era Senju, the toad sages and
 * the Raikage's office. Yashiro's role in the coup plot comes from the novel Book of
 * Dark Night and is left out. Method as in batch 19.
 */
export const batch37: Enrichment = {
  characters: {
    mubi: {
      intro: [
        at(63, 'Mubi is a patient, methodical genin of Amegakure on Oboro\'s team in the Chūnin Exams. Skilled in genjutsu and clone techniques — including the Mist Servant Technique — and able to travel unseen underground, he and his teammates wore Team 7 and Kabuto down with illusions in the Forest of Death, only to find that the "Team 7" they finally attacked were Naruto\'s shadow clones in disguise. They were quickly beaten and failed the second test.', read(62, 'Untouchable clones.'), read(63, 'Haze clones.')),
        animeOnly('In the anime the three Rain genin return under Aoi Rokushō to sabotage a race in the Land of Tea.', anime('naruto', 0, 'Mubi', 'The Land of Tea Escort Mission.')),
      ],
    },
    urushi: {
      intro: [
        now('Urushi is one of the children of the orphanage on the outskirts of Konoha where Kabuto grew up — outspoken and a little crass, but kind, treating the other orphans as his siblings.'),
        at(583, 'He was with the matron Nonō Yakushi when she found a wounded boy under a tree, helped carry him home, and pointed out that someone with no name was strange; when he jammed a helmet on the boy\'s head to protect it, Nonō named the boy Kabuto after it. Urushi grumbled about having to help treat Konoha\'s ninja, but did it, knowing the orphanage needed the money.', wiki(583, 'Urushi', 'Urushi and the young Kabuto.')),
        at(587, 'Grown up and fighting in the war, he told a comrade he hoped his brother Kabuto would be home when he got back — and, learning that the man had no home, offered him a place at the orphanage.', read(587, 'Not perfect.')),
      ],
    },
    'white-snake-sage': {
      intro: [
        now('The White Snake Sage is the great white snake who rules Ryūchi Cave, home of the snakes, and teaches its sage arts. She passes on her knowledge by injecting natural energy with her fangs — and, according to legend, swallows whole any trainee whose body cannot withstand it and turns into a snake.'),
        at(579, 'Orochimaru found the cave by studying Jūgo\'s powers and trained under her, but could not attain Sage Mode and instead harnessed sage chakra through his cursed seals. After injecting himself with Orochimaru\'s remains, Kabuto came to her too, and under her guidance mastered Sage Mode.', wiki(579, 'White_Snake_Sage', 'Orochimaru and Kabuto at Ryūchi Cave.')),
      ],
    },
    'yashiro-uchiha': {
      intro: [
        now('Yashiro Uchiha was a senior member of the Uchiha-run Military Police.'),
        at(222, 'He confronted Itachi over Shisui\'s death and his absence from the clan\'s meetings, saying that being in ANBU and Fugaku\'s son would earn him no special treatment. Presenting Shisui\'s supposed suicide note, whose handwriting they had confirmed, he said he hoped more evidence would turn up, and warned Itachi that he would not go unpunished if he betrayed the clan. When Itachi lashed out, Yashiro demanded that Fugaku have him arrested, and left only after Itachi apologised.', read(222, 'The police at the door.')),
        at(224, 'He was killed with the rest of the clan in the Uchiha massacre.', read(224, 'That night.')),
      ],
    },
    'yoroi-akado': {
      intro: [
        now('Yoroi Akadō was a masked genin on Kabuto Yakushi\'s team in the Chūnin Exams — brash, arrogant and unsociable, fond of toying with his opponents and boasting of his own abilities.'),
        at(66, 'He and Kabuto\'s team were secretly Orochimaru\'s agents among the examinees. Yoroi, in fact Kabuto\'s superior in Otogakure and sworn to Orochimaru, resented the favour his master showed Kabuto and criticised his choice to withdraw from the exams.', read(66, 'Sasuke vs Yoroi.'), wiki(66, 'Yoroi_Akadō', 'Yoroi and Kabuto.')),
        at(68, 'His hands drain chakra on contact — even grazing Sasuke\'s hair was enough. He drew Sasuke in the first preliminary match, and lost to a combination Sasuke had copied from Lee.', read(67, 'Yoroi drains chakra.'), read(68, 'Sasuke holds the seal back.')),
      ],
    },
    'yoshino-nara': {
      intro: [
        now('Yoshino Nara is Shikamaru\'s mother and the wife of the Nara clan head Shikaku — strict and overbearing, but warm and gentle at times, and sharp-eyed for detail. She is the one person in the Nara household nobody argues with — Shikaku included. Her easy-going husband has long accepted that she is in charge, and Shikamaru, who calls her "troublesome", is just as afraid of crossing her; when he asked his father what he saw in her, Shikaku answered that there are times when she is gentle.'),
        animeOnly('In the anime she proves formidable in a fight, beating several sumo wrestlers with her bare hands and her cookware.', anime('naruto', 0, 'Yoshino_Nara', 'Yoshino and the sumo wrestlers.')),
      ],
    },
    yura: {
      intro: [
        now('Yūra was a jōnin of Sunagakure and, for four years, a trusted member of the Kazekage\'s council — hard-working and fiercely loyal to the village, and a powerful shinobi in his own right.'),
        at(247, 'He was a sleeper agent planted by Sasori years before. When Akatsuki came for Gaara, he killed the border guards and let Sasori and Deidara in. Under Sasori\'s memory-concealing technique he had served his village without suspecting it; reawakened, he wiped out the gate\'s entire guard on his own, and Sasori was pleased his agent had stayed loyal.', read(247, 'The sleeper agent.')),
        at(281, 'His body was later sacrificed to make the copy of Itachi Uchiha that delayed Naruto and Kakashi on their way to rescue Gaara.', arc(281, 'Kazekage Rescue Mission')),
      ],
    },
    zaji: {
      intro: [
        at(517, 'Zaji is a chūnin of Konoha and a sensor who served in the Allied Forces\' Surprise Attack Division in the Fourth Shinobi World War — confident to the point of boasting, impulsive, and a little naive, as his more experienced comrade Ittan told him. Posted on lookout with Hoheto Hyūga, he sensed someone approaching despite something interfering with his senses; it was the wounded Muta Aburame, and when Zaji rushed out to help, Muta — controlled by Sasori — took him hostage. Kankurō pulled him clear with chakra threads just before Deidara\'s bomb inside Muta exploded.', wiki(517, 'Zaji', 'Zaji and Muta.')),
        animeOnly('In the anime he supports his comrades from a distance with his sensing and battle plans, and blows off the reanimated Pakura\'s left arm.', anime('shippuden', 285, 'Zaji', 'Zaji and Pakura.')),
      ],
    },
    shin: {
      intro: [
        now('Shin was an orphan of Konoha recruited into Root, Danzō\'s hidden force. Loud, impatient and unrefined — much like Naruto, as Sai would later say — but kind-hearted, tenacious and absent-minded, he was a capable swordsman with Root\'s standard tantō.', wiki(304, 'Shin', 'Sai compares Shin and Naruto.')),
        at(310, 'Root\'s rules meant that he and Sai would one day have to fight to the death to rid themselves of emotion, but Shin died of illness first. Sai\'s training buried most of his memories of Shin, until meeting Naruto brought them back.', wiki(307, 'Shin', 'Sai remembers Shin.')),
        at(518, 'He and Sai grew up together in Root\'s training and thought of each other as brothers; Sai drew for him. Reanimated to fight in the war, he was set free when he saw the picture Sai had finally finished.', read(517, 'Sai\'s brother.'), read(518, 'The finished picture.')),
      ],
    },
    'nono-yakushi': {
      intro: [
        now('Nonō Yakushi is a woman from Kabuto\'s past.'),
        at(583, 'The kind woman who ran the orphanage where Kabuto grew up, and the one who gave him his glasses and his name. Once an intelligence expert of Root — known as "the Wandering Miko" — she left to run the orphanage on the outskirts of Konoha, where the children called her "Mother". She found the wounded, amnesiac boy near a deserted village and named him Kabuto after the helmet he wore; when she noticed him squinting at the clock, she gave him her own glasses, and he broke down crying with gratitude.', read(583, 'The orphanage.'), wiki(582, 'Nonō_Yakushi', 'Nonō\'s glasses.')),
        at(584, 'Danzō blackmailed her into Root\'s service. Root then tricked her and Kabuto, both spies, into a fight to the death — she did not recognise him, and died. Danzō had threatened the orphanage to force her to spy on Iwagakure, and taken Kabuto as the child Root demanded in her place.', read(584, 'Orochimaru\'s invitation.')),
      ],
    },
    'butsuma-senju': {
      intro: [
        now('Butsuma Senju was the head of the Senju clan in the warring era before the shinobi villages.'),
        at(622, 'The father of Hashirama, Tobirama and two younger sons killed as children in battle. He struck Hashirama for asking why children were sent to die. At his son Kawarama\'s burial he scolded his youngest, Itama, for crying, since a shinobi must not show emotion; when Hashirama questioned whether death alone made a shinobi worthy, Butsuma told him anyone with a weapon is an enemy, and was about to strike him again when Tobirama intervened.', read(622, 'A brother lost.')),
        at(624, 'When he learned Hashirama\'s friend was an Uchiha, he ordered him to spy on Madara — and in battle he and Tajima Uchiha each went for the other\'s younger son. He had Tobirama follow his elder son, discovered that Hashirama\'s friend was Madara, and told Hashirama to spy on him and kill him if their meetings were found out; when Hashirama warned Madara instead, Butsuma confronted Tajima and Izuna.', read(623, 'Discovered.'), read(624, 'Protecting brothers.')),
      ],
    },
    'third-kazekage': {
      intro: [
        now('The Third Kazekage was a leader of Sunagakure, remembered as its strongest Kazekage. Studying the One-Tail\'s host of his day, he recreated its sand powers by combining his own magnetic chakra with iron powder, creating the Iron Sand technique.'),
        now('He vanished decades ago. Sasori had killed him and turned his body into a puppet that still wields his Iron Sand, which Sasori set against Sakura and Chiyo. The capture had cost so much effort that he became Sasori\'s favourite puppet. Unaware of his fate, Sunagakure searched for him for years, but with war raging was forced to choose a Fourth Kazekage; the truth came out only during the Fifth Kazekage\'s rule.'),
        animeOnly('In the anime Orochimaru once reanimated him and set him against Sasori\'s puppet of himself; his Magnet Release won out, and, refusing to be anyone\'s tool, he freed himself from the technique and returned to the afterlife.', anime('shippuden', 457, 'Third_Kazekage', 'The reanimated Third Kazekage.')),
      ],
    },
    mabui: {
      intro: [
        now('Mabui is the Fourth Raikage\'s aide in Kumogakure.'),
        at(529, 'Calm under pressure, quick to finish any task, and exasperated, like Darui, by her leader\'s habit of leaving his office through the window. She was made his assistant for her unique technique, the Heavenly Transfer, which sends matter over great distances at the speed of light. She first appeared arranging the Five Kage Summit at the Raikage\'s orders after Sasuke\'s attack on Killer B.', wiki(529, 'Mabui', 'The Heavenly Transfer.')),
        at(529, 'In the war, from headquarters, she used it to send the fifth of the Sage\'s treasures to Darui on the battlefield, helping him seal Kinkaku.', read(529, 'Golden bonds.')),
        at(562, 'Her transfer technique was built to move objects across great distances — a living body would be torn apart. In the war Tsunade and the Raikage risked it anyway to reach the front.', read(562, 'A dangerous transfer.')),
      ],
    },
    shima: {
      intro: [
        now('Shima is an elderly toad of Mount Myōboku, small, sharp-tongued and fond of cooking. Open-hearted and clear-sighted, she is adored by the toads as the "Mother of the Toad Way", and bickers constantly with her husband Fukasaku over things like a missed dinner, though she loves him dearly.'),
        at(376, 'A Toad Sage of Mount Myōboku and Fukasaku\'s wife. With him she sat on Jiraiya\'s shoulders to fuse with him in Sage Mode against Pain. Known together as the Two Great Sage Toads, the heirs of the Great Toad Sage, she and Fukasaku had been there when the Great Toad Sage told the young Jiraiya his prophecy. A keen analyst and a sharp sensor, she joined Fukasaku in casting the sound genjutsu that caught Pain\'s bodies.', read(376, 'The sage toads.'), read(378, 'A sound genjutsu.')),
        at(437, 'She came back to Konoha with Naruto, and saw her husband die there. As Naruto lay pinned beneath Pain, she cried out that Jiraiya and Fukasaku had given their lives believing in him, and that she would never forgive him if he gave up.', read(435, 'Fukasaku falls.'), read(437, 'Fools.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
