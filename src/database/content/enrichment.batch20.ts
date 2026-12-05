import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, wiki } from './enrichmentKit.ts';

/**
 * Batch 20 — biography audit (Dec 2026), Part I minor characters: Konoha's
 * hospital staff, Academy pupils and teachers, the Konoha Crush, and the
 * children and villagers of Gaara's childhood. Same method as batch 19: wiki
 * article + footnoted chapters + SHINOBI chapter breakdowns, our own words;
 * anime-only material labelled, and left out when it would spoil a later arc.
 */
const supp = (work: string, note: string) => ({ canon: 'supplementary' as const, work, verification: 'cross-checked' as const, confidence: 'low' as const, sourceTitle: 'Naruto Fandom wiki — footnote', note });

export const batch20: Enrichment = {
  characters: {
    iyashi: {
      intro: [
        now('Iyashi is a medical ninja of Konoha\'s hospital staff. After Sasuke\'s preliminary match in the Chūnin Exams he came forward to take the injured boy for treatment, but Kakashi insisted on taking Sasuke away himself to deal with the cursed seal.'),
        animeOnly('In the anime he is among the medics sent out to give first aid to Asuma, Kurenai and others hurt when the escaped Mizuki attacked them.', anime('naruto', 0, 'Iyashi', 'Mizuki Tracking Mission (filler).')),
      ],
    },
    fuki: {
      intro: [
        now('Fuki is a girl from Sakura and Ino\'s years at the Academy, seen in Sakura\'s memories as one of Ami\'s friends. Together they picked on the shy young Sakura over her broad forehead — the teasing that first brought Ino to Sakura\'s side.'),
      ],
    },
    kasumi: {
      intro: [
        now('Kasumi is one of Ami\'s friends from Sakura and Ino\'s Academy days, seen in the flashback to the time when Ami\'s group teased the young Sakura and Ino took Sakura under her wing. Nothing further is recorded about her.'),
      ],
    },
    suzume: {
      intro: [
        now('Suzume is a chūnin who teaches at Konoha\'s Academy. When Sakura and Ino were pupils she led their kunoichi lessons — arts such as flower arranging, meant to let a kunoichi pass as an ordinary young woman on undercover work. She has been described as something of a crybaby and a stickler for cleanliness.'),
      ],
    },
    mitate: {
      intro: [
        now('Mitate is an experienced medical ninja of Konoha\'s hospital. After Rock Lee\'s fight with Gaara in the Chūnin Exam preliminaries, it was Mitate who examined him, recognised how ruinous the damage to his limbs and spine was, and told Might Guy that Lee could never be a ninja again.'),
        animeOnly('In the anime he also treats those hurt by the escaped Mizuki, and later tries, without success, to restore lost memories with a genjutsu.', anime('naruto', 213, 'Mitate', 'Menma memory filler.')),
      ],
    },
    gama: {
      intro: [
        now('Gama is a toad of Mount Myōboku and one of Jiraiya\'s most loyal summons, the first of the toads named in the story. Jiraiya first summoned him to lash Ebisu with his long tongue for interrupting his "research" at the hot springs, and again to carry the Toad Summoning contract scroll, which Naruto then signed.'),
        at(146, 'When Kisame Hoshigaki swung his chakra-devouring sword Samehada at Naruto, Jiraiya summoned Gama clad in armour, and the toad took the blow in Naruto\'s place.', wiki(146, 'Gama', 'Gama blocks Kisame.')),
      ],
    },
    otoha: {
      intro: [
        now('Otoha is a nurse at Konoha Hospital. She appears in a single scene, bathing at the public hot spring where Naruto went to train his chakra control before the Chūnin Exam finals.'),
      ],
    },
    okyo: {
      tagline: 'A young woman of Konoha.',
      intro: [
        now('Okyō is a young woman of Konoha who was swimming and playing with her friends at the river where Jiraiya was teaching Naruto the Summoning Technique — a sight that held Jiraiya\'s attention far more than his student\'s progress. She is always shown smiling.'),
      ],
    },
    kaori: {
      intro: [
        now('Kaori is a nurse at Konoha Hospital who looked after Rock Lee while he recovered from his crippling fight with Gaara. Caring and worried for her patient, she tried to stop him from secretly continuing his daily training, knowing it could only make him worse, but Lee would not listen.'),
        animeOnly('In the anime she later nurses Kakashi after he exhausts himself in Sunagakure, and tells him, to his dismay, that solid food is a long way off.', anime('shippuden', 36, 'Kaori', 'Kakashi in hospital.')),
      ],
    },
    daichi: {
      intro: [
        now('Daichi is one of Konohamaru\'s Academy classmates. When the Third Hokage visited their outdoor lesson beneath the Hokage Rock and asked who the children wanted to protect, Daichi — foul-mouthed but good-hearted — answered that he would protect his friends.'),
        animeOnly('In the anime he takes part in a survival exercise in a temporary team with Nobori and Matsuri, led by Hinata.', anime('naruto', 0, 'Daichi', 'Academy Student Lead Mission (filler).')),
      ],
    },
    futaba: {
      intro: [
        now('Futaba is one of Konohamaru\'s Academy classmates. Asked by the Third Hokage during an outdoor lesson whom she wanted to protect, she named her parents, her older brother and her dog Gonta.'),
        animeOnly('In the anime she goes on a survival exercise led by Neji Hyūga, impressed by his skill at finding his way without a compass.', anime('naruto', 0, 'Futaba', 'Survival challenge filler.')),
      ],
    },
    hibari: {
      intro: [
        now('Hibari is one of Konohamaru\'s Academy classmates. During the class\'s outdoor lesson about the Hokage beneath the Hokage Rock, she asked Iruka who the Fifth Hokage was — only to be told that there was no Fifth Hokage yet.'),
      ],
    },
    koji: {
      intro: [
        now('Kōji is the outgoing joker of Konohamaru\'s Academy class. During the lesson beneath the Hokage Rock he announced that he would become Hokage one day, and Iruka told him he would have to improve his grades first.'),
        animeOnly('In the anime he goes on a survival exercise led by Neji Hyūga.', anime('naruto', 0, 'Kōji', 'Survival challenge filler.')),
      ],
    },
    'matsuri-konoha': {
      intro: [
        now('Matsuri is one of Konohamaru\'s Academy classmates (not to be confused with Gaara\'s student of the same name). During Iruka\'s outdoor lesson she turned the question back on the visiting Third Hokage and asked whom he most wanted to protect; he answered that he would fight for everyone in the village.'),
        at(138, 'When the village was invaded during the Chūnin Exam finals, she and her class were evacuated to the shelters behind the Hokage Monument.', arc(138, 'Konoha Crush')),
      ],
    },
    nobori: {
      intro: [
        now('Nobori is one of Konohamaru\'s Academy classmates. When the Third Hokage asked the class whom they wanted to protect, Nobori agreed with Daichi: his friends.'),
        animeOnly('In the anime he is placed in a temporary team with Daichi and Matsuri for a survival exercise led by Hinata.', anime('naruto', 0, 'Nobori', 'Academy Student Lead Mission (filler).')),
      ],
    },
    'wind-daimyo-part-i': {
      intro: [
        now('The Wind Daimyō of Part I is the feudal lord of the Land of Wind, described as devout and fond of pleasure but tight-fisted. To save money he cut the funding of Sunagakure, his country\'s hidden village, and sent much of its work to the cheaper Konohagakure instead.'),
        at(138, 'The cuts left Suna\'s shinobi convinced their lord meant to do away with them, and helped push the village into Orochimaru\'s invasion of Konoha as a show of force. By Part II, for reasons never explained, a different daimyō rules the Land of Wind.', arc(138, 'Konoha Crush')),
      ],
    },
    zo: {
      intro: [
        now('Zō is a captain of Konoha\'s ANBU, a dutiful shinobi skilled in fire, lightning and genjutsu. He was one of eight ANBU stationed in the arena for the Chūnin Exam finals.'),
        at(138, 'When Orochimaru struck, Zō and his men raced to the Third Hokage\'s side, but a barrier raised by the Sound Four shut them out, and they could only watch the Hokage\'s fatal battle; Kidōmaru\'s webs then stopped them from chasing the retreating invaders. At the funeral Zō lamented that all they could do was watch.', arc(138, 'Konoha Crush')),
        at(453, 'During Pain\'s assault on Konoha he guarded Tsunade while she healed the villagers, and with two other ANBU captains brought down one of Pain\'s summoned beasts using the Lightning Release: Four Pillar Bind.', arc(453, 'Pain\'s Assault')),
      ],
    },
    'hyuga-elder': {
      intro: [
        now('The Hyūga elder is the former head of Konoha\'s Hyūga clan, father of the twins Hiashi and Hizashi and grandfather of Hinata, Hanabi and Neji. Fiercely devoted to the clan, he put the protection of the Byakugan and its secrets above everything — even the life of his own son — a loyalty that often reads as coldness.'),
        { value: 'According to supplementary material, the decision to send Hizashi to die in Hiashi\'s place after the Kumogakure head ninja affair was his idea: he told the grieving Hiashi that every head of the clan has had to protect it in some way, and that this is why the branch family exists.', cites: [supp('Supplementary material', 'The elder\'s role in Hizashi\'s sacrifice.')] },
        animeOnly('In the anime he watches Hinata and Hanabi train, recommends Hanabi as heiress, and later openly praises Hinata for surpassing his expectations.', anime('shippuden', 389, 'Hyūga_Elder', 'Hyūga flashback episodes.')),
      ],
    },
    kanpo: {
      intro: [
        now('Kanpō is a medical ninja of Konoha. He was treating Neji Hyūga after Neji\'s defeat by Naruto in the Chūnin Exam finals when Hiashi Hyūga arrived; at Hiashi\'s request he left the room so the two could speak alone — the conversation in which Hiashi told Neji the truth about his father\'s death.'),
      ],
    },
    'tsuzumi-sarugaku': {
      intro: [
        now('Tsuzumi Sarugaku is a cheerful chūnin of Konoha who enjoys following the Chūnin Exams. He was guarding the arena entrance during the finals, greeted Rock Lee and Might Guy when they arrived, and told them that Neji had lost to Naruto.'),
        animeOnly('The anime places him in the same Academy entrance year as Kakashi Hatake.', anime('shippuden', 418, 'Tsuzumi_Sarugaku', 'Academy entrance flashback.')),
      ],
    },
    'shinobu-mibu': {
      intro: [
        now('Shinobu Mibu is a curious and brave, if sometimes rash, chūnin of Konoha. While guarding a village entrance with Ibiki Morino during the Chūnin Exams, he asked what sort of man Orochimaru was, and heard Ibiki say that even as a child Orochimaru had never seemed human — more like something wearing a human shape.'),
        at(138, 'When the invasion came, Shinobu and his comrades tried and failed to hold back Orochimaru\'s giant snakes, until Jiraiya arrived riding the sword-wielding toad Gamahiro and crushed one of them.', arc(138, 'Konoha Crush')),
      ],
    },
    gamahiro: {
      intro: [
        now('Gamahiro, or Hiro, is a giant toad of Mount Myōboku who fights with a pair of large swords. He made his entrance during the invasion of Konoha, summoned by Jiraiya right on top of one of Orochimaru\'s snakes and crushing it as he landed.'),
        at(434, 'Summoned with Gamabunta and Gamaken to fight Pain, he cut down the Animal Path\'s ox and held off the multiplying multi-headed dog, until a renewed Shinra Tensei hurled the three toads out of the village; he was last seen lying at the bottom of a lake.', wiki(434, 'Gamahiro', 'Gamahiro after Shinra Tensei.')),
        at(545, 'In the Fourth Shinobi World War Naruto summoned him to crush a mutated White Zetsu and left him on watch.', wiki(545, 'Gamahiro', 'Gamahiro in the war.')),
      ],
    },
    abiru: {
      intro: [
        now('Abiru is a boy from Gaara\'s childhood in Sunagakure, a new Academy pupil who loved playing ball with his friends Tsuchino, Kashike and Tomari. When his ball stuck on a roof, Gaara floated it down with his sand — and Abiru ran from him in terror. Gaara\'s sand lashed out at the fleeing children, and only Yashamaru\'s intervention saved them.'),
        animeOnly('In the anime he and his friends throw stones at Shira, a boy who could not enter the Academy for lack of ninjutsu.', anime('shippuden', 400, 'Abiru', 'Shira flashback.')),
      ],
    },
    kashike: {
      intro: [
        now('Kashike is one of the Sunagakure children who fled from the young Gaara during a ball game and were hurt when Gaara\'s sand lashed out at them.'),
        at(130, 'When Gaara later brought him ointment to apologise, Kashike refused it and called him a monster — one of the rejections that hardened Gaara as a child. He has remained a timid boy ever since.', wiki(130, 'Kashike', 'Kashike refuses the ointment.')),
      ],
    },
    tomari: {
      intro: [
        now('Tomari is one of the Sunagakure children who played ball with Abiru, Tsuchino and Kashike. When the young Gaara approached them they fled, and his sand caught them before Yashamaru stepped in. Slow-moving but quick to sense danger, Tomari is the one of the group who eventually lost his fear of Gaara as the years passed.'),
      ],
    },
    tsuchino: {
      intro: [
        now('Tsuchino was the leader of the group of Sunagakure children — with Abiru, Kashike and Tomari — who ran from the young Gaara when he tried to join their game. Gaara\'s sand grabbed at them as they fled, breaking Tsuchino\'s leg, and only Yashamaru\'s arrival kept the children from being crushed.'),
      ],
    },
    otora: {
      tagline: 'A drunkard of Sunagakure in Gaara\x27s childhood.',
      intro: [
        now('Ōtora was a drunkard of Sunagakure who wandered the streets with a bottle in hand. In Gaara\'s childhood memories he bumped into the boy and began to curse him, then realised who he was speaking to; seeing the fear in the man\'s eyes, Gaara killed him with his sand — one of the incidents that made the village dread him.'),
      ],
    },
    sajin: {
      intro: [
        now('Sajin was a Sunagakure shinobi, newly promoted to chūnin and with little mission experience, who took part in the invasion of Konoha. His squad ran into Shikaku Nara, who caught him with the Shadow Imitation Technique and killed him with the Shadow–Neck Binding Technique.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
