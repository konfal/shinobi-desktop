import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, epilogue, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 41 — biography audit (Dec 2026), "Needs improvement" group: the Hyūga family,
 * Konoha's elder councillors and the village's senior jōnin and specialists. Each intro
 * replaces the earlier one and keeps every earlier fact at the same or a later gate.
 */
export const batch41: Enrichment = {
  characters: {
    'hanabi-hyuga': {
      intro: [
        now('Hinata\'s younger sister, heir-in-waiting of the Hyūga main family, whose talent their father once rated above Hinata\'s.'),
        at(78, 'Judging Hinata unfit to lead the clan after she lost a match to her sister five years her junior, Hiashi gave up on training her and put his efforts into Hanabi instead.', wiki(78, 'Hanabi_Hyūga', 'Hiashi chooses Hanabi.')),
        animeOnly('In the anime she looks up to Hinata and wishes they had more time together. When their grandfather had the sisters fight a duel to decide the heir, Hinata found an opening but would not strike, and Hanabi won a victory she did not want.', anime('shippuden', 389, 'Hanabi_Hyūga', 'The duel between the sisters.')),
        at(700, 'In the sequel era she is a young woman and a doting aunt to Naruto and Hinata\'s children, Boruto and Himawari.', epilogue, sequel('Hanabi as an aunt.')),
      ],
    },
    'hiashi-hyuga': {
      intro: [
        now('The stern head of the Hyūga clan, father of Hinata and Hanabi, and uncle of Neji.'),
        at(78, 'Disappointed in Hinata, he gave up on training her and devoted himself to her more gifted younger sister.', wiki(78, 'Hanabi_Hyūga', 'Hiashi chooses Hanabi.')),
        at(102, 'Years earlier, when a Kumogakure ninja tried to kidnap the young Hinata, Hiashi killed him — and Kumogakure demanded his death in return.', read(102, 'The Kumogakure incident.')),
        at(105, 'His twin brother Hizashi, Neji\'s father, died in his place to settle that dispute. After Neji\'s defeat by Naruto, Hiashi told him the truth — that Hizashi had chosen it — and bowed to him.', read(105, 'Hiashi\'s story.'), read(105, 'Hiashi bows.')),
        at(137, 'When Orochimaru invaded Konoha, he cut down dozens of the attackers.', read(137, 'The village fights back.')),
        at(615, 'He fought in the war beside Neji and Hinata, deflecting the Ten-Tails\' attacks and vowing with them to protect Naruto — warning him that in war people die, but if they lose, everyone will — and saw Neji fall.', read(614, 'Hiashi\'s warning.'), read(614, 'Neji\'s sacrifice.'), read(615, 'So many dead.')),
        at(638, 'With his Byakugan he saw that Obito had sealed the Ten-Tails inside himself.', read(638, 'Sealed inside.')),
      ],
    },
    'hizashi-hyuga': {
      intro: [
        at(102, 'Neji\'s father and Hiashi\'s twin brother, born minutes too late to belong to the Hyūga\'s main house. Like every member of the branch house he bore the cursed seal that binds them to serve the main family and destroys their Byakugan at death. He resented that his gifted son would always be held back for the main family\'s sake.', read(102, 'The caged bird seal.'), read(102, 'Hizashi\'s resentment.')),
        at(102, 'When Kumogakure demanded Hiashi\'s death after he killed a Kumo ninja who had tried to kidnap Hinata, Hizashi was sent in his place, passed off as his brother\'s body.', read(102, 'The Kumogakure incident.')),
        at(105, 'Neji believed he had been sacrificed. In fact, Hiashi revealed, Hizashi had insisted — overruling his brother, and choosing for once his own fate: to save his brother and spare the village a war. He left a letter for Neji, regretting that he had shown his son only his bitterness.', read(105, 'Hiashi\'s story.'), wiki(105, 'Hizashi_Hyūga', 'Hizashi\'s last wishes.')),
      ],
    },
    'homura-mitokado': {
      intro: [
        now('An elder councillor of Konoha who advises the Hokage, once the Third Hokage\'s teammate. Stern and cautious, he puts the village\'s safety before any individual.'),
        at(140, 'After the Third\'s death he and Koharu asked Jiraiya to become Hokage; he refused, and went to fetch Tsunade instead.', read(140, 'Jiraiya refuses the hat.')),
        at(284, 'With Koharu he pressed Tsunade to keep Naruto, a jinchūriki, safe inside the village instead of sending him on missions; she refused.', read(282, 'The council\'s order.'), read(284, 'Missions, not protection.')),
        at(421, 'When Pain attacked Konoha, the council told Tsunade not to recall Naruto, since he was the enemy\'s target.', read(421, 'The council objects.')),
        at(450, 'With Tsunade in a coma after the attack, he was at the meeting where the Fire Daimyō named Danzō the next Hokage.', read(450, 'The Sixth Hokage.')),
        at(481, 'As young ninja, he, Koharu and Hiruzen had served under the Second Hokage, Tobirama, who gave his life as a decoy so that his team could escape the Kinkaku Force.', wiki(481, 'Homura_Mitokado', 'The Second Hokage\'s escort.')),
        at(488, 'After Danzō\'s death the council turned to Kakashi as Hokage, until word came that Tsunade had woken from her coma.', read(488, 'Not yet Hokage.')),
      ],
    },
    'koharu-utatane': {
      intro: [
        now('An elder councillor of Konoha who advises the Hokage, once the Third Hokage\'s teammate. Like Homura, she is cautious and conservative, and weighs every decision by its risk to the village.'),
        at(140, 'After the Third\'s death she and Homura asked Jiraiya to become Hokage; he refused, and went to fetch Tsunade instead.', read(140, 'Jiraiya refuses the hat.')),
        at(284, 'With Homura she pressed Tsunade to keep Naruto, a jinchūriki, safe inside the village instead of sending him on missions; she refused.', read(282, 'The council\'s order.'), read(284, 'Missions, not protection.')),
        at(421, 'When Pain attacked Konoha, the council told Tsunade not to recall Naruto, since he was the enemy\'s target.', read(421, 'The council objects.')),
        at(481, 'As young ninja, she, Homura and Hiruzen had served under the Second Hokage, Tobirama. Trapped by the Kinkaku Force, she proposed lying in wait for the pursuers; instead the Second gave his life as a decoy so that his team could escape.', wiki(481, 'Koharu_Utatane', 'The Second Hokage\'s escort.')),
        at(488, 'After Danzō\'s death the council turned to Kakashi as Hokage, until word came that Tsunade had woken from her coma.', read(488, 'Not yet Hokage.')),
      ],
    },
    'ibiki-morino': {
      intro: [
        at(40, 'A scarred jōnin, head of Konoha\'s interrogation and torture force, and proctor of the Chūnin Exams\' written test.', read(40, 'Ibiki takes charge.')),
        at(43, 'Kakashi calls him a sadist, and he believes pain is a language everyone understands.', wiki(43, 'Ibiki_Morino', 'Kakashi on Ibiki.')),
        at(44, 'The test\'s real point was its last question: whether the candidates would take a risk with everything at stake. Naruto\'s refusal to back down carried the whole room, and Ibiki laughed to learn he had passed a boy who answered nothing.', read(43, 'Naruto refuses to back down.'), read(44, 'What the tenth question tested.')),
        at(116, 'Guarding the village during the invasion, he admitted that Orochimaru had frightened him as a child.', wiki(116, 'Ibiki_Morino', 'Ibiki on Orochimaru.')),
        at(406, 'After Jiraiya\'s death he was given the Amegakure ninja Jiraiya had captured to question, and when his methods failed he called in Inoichi.', read(406, 'Dividing the work.'), read(418, 'Mind and body.')),
        at(425, 'When Pain\'s Animal Path tracked Shizune to the Intelligence Division, Ibiki and a few ANBU stood against it so the others could get away.', wiki(425, 'Ibiki_Morino', 'Ibiki holds off the Animal Path.')),
        at(507, 'Kisame\'s memories show Ibiki leading a squad after Kirigakure\'s secret codes years before — a mission that ended when Kisame killed his own comrades to protect them.', wiki(507, 'Ibiki_Morino', 'Kisame\'s memory.')),
      ],
    },
    'inoichi-yamanaka': {
      intro: [
        now('Ino\'s father and head of the Yamanaka clan, which reads and enters minds. With Shikaku and Chōza he formed the Ino–Shika–Chō trio. He leads the analysis team of Konoha\'s Intelligence Division.'),
        at(137, 'When Orochimaru invaded Konoha, he fought beside his old teammates to defend the village.', read(137, 'The village fights back.')),
        at(425, 'During Pain\'s attack he searched a captured Rain ninja\'s mind and found the memory of a dead woman\'s body — which turned out to be one of Pain\'s.', read(424, 'A woman\'s body.'), read(425, 'The woman from the memory.')),
        at(436, 'With Shizune he worked out that a single mind outside the village was controlling all six Paths, and later reasoned that it must be close by, at a high point.', read(428, 'Shizune caught.'), read(436, 'The highest point.')),
        at(555, 'In the war he served at headquarters, connecting the Alliance by telepathy; he linked Naruto\'s mind to Killer B\'s in the middle of a fight.', read(555, 'The Eight-Tails\' advice.')),
        at(613, 'He relayed Shikaku\'s plan to the whole Alliance, and died there with Shikaku when the Ten-Tails struck headquarters — passing on their last plan as he did.', read(612, 'The Alliance strategy.'), read(613, 'Headquarters struck.')),
      ],
    },
    'choza-akimichi': {
      intro: [
        now('Chōji\'s warm-hearted father and head of the Akimichi clan, the third of the Ino–Shika–Chō trio. Like his son, he fights by expanding his body to enormous size.'),
        at(137, 'When Orochimaru invaded Konoha, he fought beside his old teammates to defend the village.', read(137, 'The village fights back.')),
        at(427, 'In Pain\'s attack he led a team against the Deva Path with Kakashi, and with Chōji pinned it down. Badly wounded, he sent Chōji to carry the secret of its power to Tsunade.', read(423, 'The secret of the Deva Path.'), read(423, 'Almost.'), read(427, 'Chōji\'s report.')),
        at(533, 'In the war he watched his son grow the clan\'s butterfly wings against the reanimated Asuma — without the clan\'s pills, to his astonishment — after he, Ino and Shikamaru reminded Chōji of the vow he had made.', read(533, 'The vow.'), read(533, 'Butterfly wings.')),
        at(537, 'With Chōji he attacked the Demonic Statue of the Outer Path when it appeared on the battlefield.', read(537, 'The statue on the field.')),
        at(591, 'His team had sealed the reanimated Dan Katō; when Dan regained his own mind, Chōza recognised the signs he made and released him.', read(591, 'Dan returns to Tsunade.')),
      ],
    },
    'hana-inuzuka': {
      intro: [
        at(137, 'Kiba\'s older sister, a medical ninja who cares for the clan\'s dogs. She and her mother Tsume readied their ninken to defend Konoha during the invasion, Hana with her three grey dogs.', read(137, 'The village fights back.')),
        animeOnly('In the anime she is the Inuzuka clan\'s veterinarian: calmer and more even-tempered than her mother and brother, fond of Kiba — she often looked after him while their mother was away — but quick to scold him. She went through the Academy in the same class as Itachi Uchiha.', anime('shippuden', 452, 'Hana_Inuzuka', 'Hana\'s Academy class.')),
      ],
    },
    shizune: {
      intro: [
        now('Tsunade\'s assistant and travelling companion, never far from the pig Tonton. Fiercely loyal, she is the one who worries about her mentor\'s gambling, drinking and debts.'),
        at(156, 'A medical ninja herself, she fights with poison needles fired from her sleeve, and attacked Orochimaru the moment he mocked Tsunade\'s losses.', read(156, 'Shizune strikes.')),
        at(160, 'She told Naruto Tsunade\'s story: how her brother Nawaki and her beloved Dan died in the war. Dan was Shizune\'s uncle.', read(160, 'Nawaki.'), read(160, 'Dan.'), wiki(160, 'Shizune', 'Dan is Shizune\'s uncle.')),
        at(166, 'She stood with Naruto against Orochimaru and Kabuto when Tsunade could not.', read(165, 'Snakes and a small toad.')),
        at(282, 'Back in Konoha as the Hokage\'s aide, she asked the council to keep Naruto out of Akatsuki\'s reach.', read(282, 'The council\'s order.')),
        at(429, 'When Pain attacked Konoha she was studying the body of a Pain Jiraiya had sent back, and found that its piercings received chakra. She was killed protecting the secret of Naruto\'s whereabouts.', read(420, 'Chakra receivers.'), read(429, 'Shizune\'s death.')),
        at(449, 'She was brought back to life with the rest of the fallen.', read(449, 'Revival.')),
        at(545, 'In the war she worked at the medical camp, and with Sakura found that the White Zetsu were made from the First Hokage\'s cells.', read(545, 'The First Hokage\'s cells.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
