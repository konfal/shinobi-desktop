import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, wiki } from './enrichmentKit.ts';

/**
 * Batch 22 — biography audit (Dec 2026): Kazekage Rescue Mission (Suna's medics,
 * council and searchers), the Tenchi Bridge arc, the Fire Temple attack, and the
 * prisoners and bounty-station staff Team Hebi met. Method as in batch 19.
 */
export const batch22: Enrichment = {
  characters: {
    ryokan: {
      intro: [
        now('Ryōkan is a medical ninja of Sunagakure and the pupil of Sekka. When Kankurō was brought back from the desert poisoned by Sasori, Ryōkan and his teacher tried everything to save him without success — a failure he took hard — until Sakura arrived, extracted the poison and made an antidote, with the two Suna medics assisting her.'),
      ],
    },
    sekka: {
      intro: [
        now('Sekka is a veteran medical ninja of Sunagakure credited with saving many lives. With his pupil Ryōkan he fought to save Kankurō from Sasori\'s poison but could not neutralise it; it took Sakura\'s skill to draw out the poison and make an antidote, with Sekka helping her treat the patient.'),
      ],
    },
    ebizo: {
      intro: [
        now('Ebizō is a revered elder of Sunagakure — "Honoured Grandfather Ebizō" — and the younger brother of Chiyo, with whom he is known as the Honoured Siblings. Calm, analytical and far less impulsive than his sister, he served the village through the past shinobi wars. Retired from village affairs, the siblings at first refused to get involved when Akatsuki abducted Gaara, until they learned that Chiyo\'s grandson Sasori was among the kidnappers.'),
        at(254, 'Seeing the poisoned Kankurō, he lamented how weak the village had become; but when Sakura cured him, Ebizō reminded his pessimistic sister that times had changed since their youth.', wiki(253, 'Ebizō', 'Ebizō and Kankurō\'s poisoning.')),
        at(281, 'He went out with the Suna team sent to support the rescue, urging them to stay calm by recalling how panic after the Third Kazekage vanished had left the village exposed. When Chiyo gave her life to revive Gaara, Ebizō mourned her, half hoping it was another of her jokes, yet smiling at how peaceful she looked.', arc(281, 'Kazekage Rescue Mission')),
      ],
    },
    yakku: {
      intro: [
        now('Yakku is a genin of Sunagakure who met Temari and Team Kakashi when they arrived in the village after Gaara\'s abduction. He briefed them on the latest news as he led them to Kankurō\'s hospital room.'),
      ],
    },
    goza: {
      intro: [
        now('Gōza is a senior of Sunagakure\'s council, described as rational, level-headed and calm. When Akatsuki abducted Gaara, his first concern was the village\'s dignity: he feared Suna\'s stability would suffer and that it would be disgraced if other nations learned their Kazekage had been taken by Suna\'s own missing-nin, Sasori.'),
      ],
    },
    joseki: {
      intro: [
        now('Jōseki is a senior of Sunagakure\'s council whose chief concern is the village\'s peace and stability. He never accepted Gaara, seeing him as nothing more than a failed and dangerous vessel for Shukaku; when Akatsuki abducted the Kazekage he mused that it might be for the best and pressed for a new Kazekage to be chosen, enraging Kankurō.'),
        at(547, 'Years earlier, when the village judged Gaara a failure, he had argued that Suna must rely on the Fourth Kazekage\'s gold dust and new techniques to keep its economy alive — and that Gaara himself would have to be dealt with.', wiki(547, 'Jōseki', 'Jōseki in Gaara\'s past.')),
        animeOnly('In an anime-only Part I story he even schemes to lead Gaara into the hands of enemies invading Suna, hoping to be rid of him.', anime('naruto', 0, 'Jōseki', 'Sunagakure Support Mission (filler).')),
      ],
    },
    maki: {
      intro: [
        now('Maki is a calm, determined kunoichi of Sunagakure who fights with cloth: her Cloth Binding Technique can immobilise an enemy completely, and seals placed on the cloth keep the captive from being summoned away. She was one of the Suna shinobi sent out to support the mission to rescue the abducted Gaara.'),
        at(559, 'In the Fourth Shinobi World War she served in Kakashi\'s division. Once Ensui Nara had pinned the reanimated Zabuza and Haku through Kakashi\'s shadow, Maki bound them both in cloth and sealed them so they could not be summoned again — clearing the mist that covered the battlefield.', arc(559, 'Fourth Shinobi World War: Confrontation')),
        animeOnly('The anime makes her the devoted pupil of the renowned Suna kunoichi Pakura, whose death she mourned, and says she long held a grudge against Kirigakure for her father\'s death.', anime('shippuden', 285, 'Maki', 'Maki and Pakura.')),
      ],
    },
    ittetsu: {
      intro: [
        now('Ittetsu is a genin of Sunagakure who admires Gaara above anyone. He bravely joined the Suna squad that went to rescue the Kazekage, and on hearing that Gaara was safe he burst into tears of relief, confessing he had feared Gaara was dead — for which Matsuri punched him, insisting someone like Gaara could never die like that.'),
      ],
    },
    matsuri: {
      intro: [
        now('Matsuri is a young kunoichi of Sunagakure and a devoted admirer of Gaara; supplementary material says she has no interest in any other man. She was among the Suna shinobi who went out to help rescue the Kazekage from Akatsuki, and when Ittetsu tearfully admitted he had feared Gaara was dead, she punched him for even thinking it.'),
        animeOnly('The anime gives her a much larger story. Having seen her parents murdered, she was afraid of weapons when she enrolled in Suna\'s new Academy, and was the only pupil to choose Gaara as her teacher. He trained her with the jōhyō — a rope dart — and taught her that weapons can protect as well as harm; she understood the lesson when, after being kidnapped by enemies seeking Gaara\'s tailed beast, she used it to save Naruto. Two years later she entered the joint Chūnin Exams with her teammates Yukata and Mikoshi.', anime('naruto', 0, 'Matsuri', 'Sunagakure Support Mission and Chūnin Exam filler.'), anime('shippuden', 413, 'Matsuri', 'Matsuri\'s jōhyō.')),
      ],
    },
    reki: {
      intro: [
        now('Reki is a veteran jōnin of Sunagakure who cares deeply for his comrades. He was among the Suna shinobi who set out to find the abducted Gaara, and despite the countless battles behind him he was openly grieved when Chiyo gave her life to bring the Kazekage back.'),
      ],
    },
    hyo: {
      intro: [
        now('Hyō is a member of Root, Danzō\'s secret faction within Konoha\'s ANBU, trusted to carry Danzō\'s confidential orders. He slipped into Sai\'s home unseen, tantō drawn, handed Sai a letter setting out his real mission, and reminded him of Root\'s purpose; sensing someone outside, he threw a kunai — and flushed out a frightened cat.'),
      ],
    },
    emiru: {
      intro: [
        now('Emiru is a young girl from the Land of Fire who loves hot springs and travelling. She was soaking at the same hot spring as the new Team Kakashi, hoping to cure her dry skin, and laughed when she overheard Naruto quarrelling with Sai.'),
      ],
    },
    nae: {
      intro: [
        now('Nae is a tourist from Sunagakure who was staying at the hot spring the new Team Kakashi visited on the way to the Tenchi Bridge, and who laughed on overhearing Naruto\'s argument with Sai.'),
      ],
    },
    'sumire-citizen': {
      intro: [
        now('Sumire is a wife and mother of two who came to the hot spring visited by the new Team Kakashi to recover from the exhaustion of raising her children. Like the other bathers, she laughed when she overheard Naruto and Sai arguing.'),
      ],
    },
    yui: {
      intro: [
        now('Yui is a woman from the Land of Fire who visited the hot spring used by the new Team Kakashi to ease the stiffness in her shoulders and back. She laughed on overhearing Naruto\'s quarrel with Sai.'),
      ],
    },
    'kage-anbu': {
      intro: [
        now('Kage is an ANBU of Konoha assigned directly to the Fifth Hokage, Tsunade — a reliable operative famed for closing on his targets under cover of darkness like a shadow, which may be where his codename comes from. His file was the first in the stack of ANBU information that Sai handed to Orochimaru as Danzō\'s show of good faith.'),
      ],
    },
    'unmo-samidare': {
      intro: [
        now('Unmo Samidare was a jōnin of Kirigakure known for his hostility towards Konoha. Root judged him a threat and sent Sai to assassinate him; Yamato, reviewing Sai\'s record, noted that Unmo was not a man easily beaten.'),
      ],
    },
    ichigen: {
      intro: [
        now('Ichigen was a young monk-in-training at the Fire Temple who looked up to Chiriku and hoped to become like him. He ran to warn Chiriku when the Akatsuki members Hidan and Kakuzu broke into the temple. He is not among the three monks known to have survived the attack and is presumed dead.'),
      ],
    },
    sentoki: {
      intro: [
        now('Sentoki is a young monk-in-training of the Fire Temple who was away when Hidan and Kakuzu attacked it. Returning to find the temple in ruins and the two Akatsuki members leaving with Chiriku\'s body, he hurried to Konoha to report the attack and ask for help, and told Asuma Sarutobi what had become of Chiriku. He is one of only three monks known to have survived, with Bansai and Zenza.'),
      ],
    },
    bansai: {
      intro: [
        now('Bansai is an elderly, retired ninja monk and the head monk of the Fire Temple. He was away when Akatsuki attacked and returned on hearing the news. When Asuma\'s team came to investigate, the kindly old monk asked to offer a prayer for their safety before they set out after the killers.'),
      ],
    },
    zenza: {
      intro: [
        now('Zenza is a young ninja monk-in-training of the Fire Temple who was on patrol at the temple\'s outskirts when Hidan and Kakuzu attacked. Learning that Chiriku and his fellow monks had been killed came as a terrible shock. He is one of only three known survivors, with Bansai and Sentoki.'),
      ],
    },
    inomatsu: {
      intro: [
        now('Inomatsu is a genin of Konoha who once studied under Asuma Sarutobi. Like Asuma\'s own team, he was deeply grieved by his former teacher\'s death, and was among the mourners at the funeral.'),
      ],
    },
    rikumaru: {
      tagline: 'A deer of the Nara clan\'s forest.',
      intro: [
        now('Rikumaru is one of the deer the Nara clan keeps in its forest. Unafraid of people, he stayed close to Shikamaru through the end of the fight with Hidan, standing beside him as Shikamaru swore that his clan would keep Hidan buried there forever, and followed him to the forest\'s edge.'),
      ],
    },
    bakuto: {
      intro: [
        now('Bakuto was the longest-held prisoner at Orochimaru\'s southern hideout, close to his fellow inmates and quick to hush them for fear of being killed. When Suigetsu came through after Orochimaru\'s defeat by Sasuke, he set Bakuto free on one condition — that he spread the news of Orochimaru\'s fall — which Bakuto gladly accepted.'),
      ],
    },
    tetsuru: {
      intro: [
        now('Tetsuru was a prisoner at Orochimaru\'s southern hideout, so terrified of Orochimaru that he had given up any hope of escape. When Suigetsu confirmed the rumour that Sasuke had killed Orochimaru, Tetsuru could barely believe he was being set free, and eagerly agreed to Suigetsu\'s condition of spreading word of Orochimaru\'s defeat.'),
      ],
    },
    'guren-prisoner': {
      intro: [
        now('Guren was a prisoner at Orochimaru\'s northern hideout who had been given a cursed seal in Orochimaru\'s experiments — a violent, cruel man with an uncontrollable lust for battle. When the inmates rioted at rumours of Orochimaru\'s death, he broke out and slaughtered the guards with only the cursed seal\'s first state, then escaped outside, where he ran into Sasuke and was quickly cut down.'),
      ],
    },
    ahiko: {
      intro: [
        now('Ahiko was a hot-tempered prisoner of Orochimaru\'s northern hideout who could enter the second state of the cursed seal. He was among the transformed inmates waiting at the entrance when Sasuke, Suigetsu and Karin arrived, and posed no challenge to them.'),
      ],
    },
    tsukushi: {
      intro: [
        now('Tsukushi was a prisoner of Orochimaru\'s northern hideout, a bold man so sure of his own strength — he could enter the cursed seal\'s second state — that he would take on anyone. After word of Orochimaru\'s death he joined the inmates ready to fight for freedom and revenge, but Sasuke and Suigetsu proved far too strong, and his seal receded as he passed out.'),
      ],
    },
    takishi: {
      intro: [
        now('Takishi was an arrogant prisoner of Orochimaru\'s northern hideout who hated to lose. Defeated by Sasuke\'s group, he kept mocking them even as he lay dying, warning Suigetsu of the disaster that releasing Jūgo would bring until Suigetsu killed him.'),
      ],
    },
    funari: {
      intro: [
        now('Funari is a sword-carrying guard in Kakuzu\'s service, posted at the bounty exchange where Kakuzu\'s banker Ginji and accountant Kyōya worked. When Team Hebi came looking for information about Akatsuki, Suigetsu attacked him at the door, apparently killing him.'),
        animeOnly('In the anime he is only beaten unconscious.', anime('shippuden', 122, 'Funari', 'Funari survives in the anime.')),
      ],
    },
    ginji: {
      intro: [
        now('Ginji is the banker who managed the fortune Kakuzu of Akatsuki amassed by collecting bounties on ninja. After Kakuzu\'s death, Team Hebi came to his exchange looking for Akatsuki; when Suigetsu subdued his guard and his assistant Kyōya with the great sword Kubikiribōchō, Ginji begged for his life and promised to tell them whatever they wanted.'),
      ],
    },
    kyoya: {
      intro: [
        now('Kyōya is the obedient accountant who worked for Kakuzu of Akatsuki alongside the banker Ginji, even lighting his superior\'s cigars. When Team Hebi arrived at the exchange, Ginji sent him to check the disturbance at the door, and Suigetsu knocked him out.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
