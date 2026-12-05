import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, editor, now, wiki } from './enrichmentKit.ts';

/**
 * Batch 19 — biography audit (Dec 2026), Part I minor characters that had only
 * a placeholder line (Land of Waves, the first Chūnin Exam phase, the chūnin of
 * chapter 1). Researched from the character's wiki article (footnotes give the
 * chapter) and SHINOBI's chapter breakdowns; written in our own words.
 * Anime-only material is labelled as such in the text and cited to its episode, and
 * included only when it reveals nothing beyond the character's own debut point;
 * see docs/BIOGRAPHY_AUDIT.md for each entry's audit status.
 */
export const batch19: Enrichment = {
  characters: {
    bekko: {
      intro: [
        now('Bekkō is a chūnin of Konohagakure, one of the many shinobi called out in the first chapter to hunt for Naruto after he made off with the Scroll of Seals. Like much of the village at the time, he resented Naruto and wanted him caught and punished.'),
      ],
    },
    'iwana-akame': {
      intro: [
        now('Iwana Akame is a chūnin of Konohagakure who lost his left eye on an espionage mission abroad. He joined the search for Naruto when Naruto stole the Scroll of Seals, and was among those who openly wanted the boy punished for it.'),
      ],
    },
    yajirobee: {
      intro: [
        now('Yajirobee is a chūnin of Konohagakure who carries a short sword on his back. When Naruto stole the Scroll of Seals in the opening chapter, he was among the shinobi sent after him, worried aloud that the boy might unleash the power sealed inside him — and, like many villagers then, he made no secret of his contempt for Naruto.'),
      ],
    },
    genzo: {
      intro: [
        now('Genzō is a civilian photographer in Konohagakure who has taken the identification photographs of new Academy graduates for years. Impatient and unimpressed by childish antics, he still took Naruto\'s registration photo when Naruto turned up in garish face paint, warning him first and then snapping it anyway.'),
        at(603, 'Years earlier he had photographed Team Minato as well, and was annoyed by Obito Uchiha arriving late for the picture.', wiki(603, 'Genzō', 'Team Minato\'s photograph.')),
      ],
    },
    tobio: {
      intro: [
        now('Tobio is a genin of Konohagakure from the same Academy graduating class as Naruto and his friends. A clumsy boy, he bumped into Naruto while fooling around in class on the day teams were assigned and knocked him face-first into Sasuke, causing their notorious accidental kiss and earning Naruto a beating from Sasuke\'s admirers.'),
      ],
    },
    kaji: {
      intro: [
        now('Kaji is a ferryman of the Land of Waves with some twenty years of experience on its waterways. Fearful of Gatō\'s men, he smuggled Team 7 and the bridge builder Tazuna into the country under cover of fog, rowing with the motor off and scolding Naruto for shouting, before leaving them on the shore with his good wishes.'),
      ],
    },
    'kumade-toriichi': {
      intro: [
        now('Kumade Toriichi was a special jōnin of Konohagakure. He was killed by Zabuza Momochi during a mission to Kirigakure, caught inside Zabuza\'s Hiding in Mist Technique and cut down by his Silent Killing. Little else is recorded about his life.'),
        animeOnly('The anime adds that he entered the Academy in the same year as Kakashi Hatake.', anime('shippuden', 418, 'Kumade_Toriichi', 'Academy entrance flashback.')),
      ],
    },
    waraji: {
      intro: [
        now('Waraji is a samurai hired with his partner Zōri as the bodyguard of the shipping magnate Gatō. A brutal man who enjoys killing for its own sake, he moved to attack Zabuza for failing Gatō, only to find Haku holding his own sword to his throat before he could draw it.'),
        at(24, 'Gatō then sent the pair to kidnap Tazuna\'s daughter Tsunami as leverage. Waraji, a practised iaidō swordsman who cut through a wall with a single draw, was about to kill her son Inari when the boy stood up to them, and Naruto arrived to defeat both samurai.', wiki(23, 'Waraji', 'Waraji\'s iaidō at Tazuna\'s house.'), editor(24, 'The raid on Tazuna\'s home ends with Naruto\'s rescue.')),
        animeOnly('In an anime-only story the pair later return, kidnap Inari and his friends, and are beaten again by Naruto and Sasuke before the villagers capture them.', anime('shippuden', 180, 'Waraji', 'Inari kidnapping filler.')),
      ],
    },
    zori: {
      intro: [
        now('Zōri is a samurai who, with his partner Waraji, served as the shipping magnate Gatō\'s personal bodyguard. Calmer than his partner but no less cruel, he and Waraji tried to attack Zabuza for failing their employer and were disarmed in an instant by Haku.'),
        at(24, 'Sent to abduct Tazuna\'s daughter Tsunami, Zōri relied on swift iaidō strikes meant to kill in one motion. He was ready to cut down her son Inari until the boy\'s defiance bought time for Naruto to reach the house and defeat both samurai.', wiki(23, 'Zōri', 'Zōri\'s iaidō at Tazuna\'s house.'), editor(24, 'The raid on Tazuna\'s home ends with Naruto\'s rescue.')),
        animeOnly('The anime later brings the pair back for a failed kidnapping of Inari, after which the villagers capture them.', anime('shippuden', 180, 'Zōri', 'Inari kidnapping filler.')),
      ],
    },
    ageha: {
      intro: [
        now('Ageha is a young girl of the Land of Waves, one of the impoverished children Sakura meets while escorting Tazuna through a town left destitute by Gatō\'s rule. She tugged at Sakura\'s clothes asking for food, and Sakura gave her a handful of sweets — a brief scene that shows how far the country had fallen.'),
      ],
    },
    teguse: {
      intro: [
        now('Teguse is a poor man of the Land of Waves who tried to steal Sakura\'s purse while she escorted Tazuna through town. Sakura mistook his groping for a pervert\'s and kicked him in the face — one of several glimpses of the desperation Gatō\'s grip had caused.'),
      ],
    },
    akane: {
      tagline: 'A boy of the Land of Waves who once bullied Inari.',
      intro: [
        now('Akane is a boy of the Land of Waves who once bullied Tazuna\'s grandson Inari. In the flashback to Inari\'s childhood, Akane stole Inari\'s dog Pochi, threw it into the sea when he tired of it, and pushed Inari in after it when he hesitated; Inari nearly drowned and was rescued by Kaiza, the man who became a father to him.'),
        animeOnly('In an anime-only story Akane and his friends are kidnapped along with Inari by Gatō\'s former samurai. Inari\'s courage frees them, and Akane apologises for his bullying and becomes his friend.', anime('shippuden', 180, 'Akane', 'Inari kidnapping filler.')),
      ],
    },
    pochi: {
      intro: [
        now('Pochi is the dog Inari once thought of as his only friend. In the story of Inari\'s past, the bully Akane took Pochi, then threw him into the sea; when Inari hesitated to jump in, Akane pushed him in too. Pochi paddled to shore on his own and walked away from Inari for good, while Inari himself had to be saved from drowning by Kaiza.'),
      ],
    },
    kusabi: {
      intro: [
        now('Kusabi is one of the hired thugs Gatō brought to the unfinished bridge to finish off Zabuza and Team 7 once they had worn each other down, sparing himself Zabuza\'s fee. A loud, violent man armed with a polearm, he talked of plundering the Land of Waves after Gatō\'s death, but fled with the others when the villagers turned out to face them, backed by a crowd of Naruto\'s and Kakashi\'s shadow clones.'),
        animeOnly('In the anime he later joins Zōri and Waraji in kidnapping Inari and is captured by the villagers.', anime('shippuden', 180, 'Kusabi', 'Inari kidnapping filler.')),
      ],
    },
    nejiri: {
      intro: [
        now('Nejiri is a genin of Sunagakure who sat beside Sakura during the written first phase of the Chūnin Exams. When Ibiki Morino announced the tenth question, he asked how many teams would be allowed to pass, then dropped the question on realising the answer could not help him.'),
      ],
    },
    okei: {
      intro: [
        now('Ōkei is a chūnin of Konohagakure who sat among the candidates in the written first phase of the Chūnin Exams.'),
        at(44, 'He was one of two chūnin — the other was his academic rival Hayase — planted in the room with the answers, so that candidates skilled at gathering information would have someone to copy from.', editor(44, 'Ibiki explains how the test was designed to reward information gathering.')),
      ],
    },
    hayase: {
      intro: [
        now('Hayase is a bright chūnin of Konohagakure credited with writing the questions for the first phase of the Chūnin Exams. Together with his academic rival Ōkei, he was planted among the candidates already knowing the answers, so that examinees who could spy on others without being caught had a source to copy.'),
      ],
    },
    sukima: {
      intro: [
        now('Sukima is a genin of Konohagakure who sat directly behind Naruto in the written phase of the Chūnin Exams. Twenty-five minutes in, he became the first candidate caught cheating five times — a kunai from the invigilator Kotetsu Hagane pinned his paper — and his whole team was failed with him.'),
      ],
    },
    jimei: {
      intro: [
        now('Jimei is a genin of Konohagakure who entered the Chūnin Exams with his team. During the written first phase he was caught cheating five times, which failed not only him but both of his teammates.'),
      ],
    },
    komaza: {
      intro: [
        now('Komaza is a genin of Sunagakure who took the written first phase of the Chūnin Exams. After being caught cheating five times, he angrily demanded to know how the invigilators could possibly be watching everyone, and was answered with a show of force by the proctor Tonbo Tobitake — the examiners\' skill was their proof.'),
      ],
    },
    'hoki-takigakure': {
      intro: [
        now('Hōki is a genin of Takigakure who entered the Chūnin Exams in Konoha. He stayed in the room through the tenth question of the written test, steadied like many others by Naruto\'s defiant outburst.'),
        at(115, 'His team did not come through the survival test in the Forest of Death and went no further in the exams.', arc(115, 'Chūnin Exams')),
      ],
    },
    hosei: {
      intro: [
        now('Hōsei is a genin of Konohagakure who entered the Chūnin Exams. When Ibiki Morino warned that anyone who answered the tenth question wrongly could never take the exams again, Hōsei lost his nerve and withdrew, knowing that doing so also disqualified both of his teammates.'),
      ],
    },
    'manabu-akado': {
      intro: [
        now('Manabu Akado is a genin of Konohagakure who has failed to become a chūnin many times over; the exams Naruto entered were his eighteenth attempt. He held on through the written first phase and its tenth question.'),
        at(115, 'He was not among the candidates who made it out of the Forest of Death, so his long run of failed attempts continued.', arc(115, 'Chūnin Exams')),
        animeOnly('The anime places him in the same Academy entrance year as Kakashi Hatake.', anime('shippuden', 418, 'Manabu_Akado', 'Academy entrance flashback.')),
      ],
    },
    shiore: {
      intro: [
        now('Shiore is a genin of Kusagakure who entered the Chūnin Exams in Konoha with his team.'),
        at(49, 'Before the second phase began, he and his teammates were murdered and their faces stolen; the bodies were found by the exam proctors, and Anko Mitarashi recognised the method as Orochimaru\'s. Orochimaru had been wearing Shiore\'s face to get close to Sasuke in the Forest of Death.', wiki(49, 'Shiore', 'The bodies of the Kusagakure team.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
