import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, now, wiki } from './enrichmentKit.ts';

/**
 * Batch 21 — biography audit (Dec 2026): background characters from the Search
 * for Tsunade, the Sasuke Recovery Mission, Kakashi Gaiden and the opening of
 * the Kazekage Rescue Mission (Tanzaku's gamblers, Konoha's medics, Suna's
 * council and guards, the aviary and code-breakers). Method as in batch 19.
 */
export const batch21: Enrichment = {
  characters: {
    kohada: {
      intro: [
        now('Kohada is a hard-working young woman of Konoha who helps run her father\'s sushi shop, where she is popular with the regulars. Shortly after the Third Hokage\'s funeral she was among the women bathing at the public bathhouse when Jiraiya was caught spying on them.'),
      ],
    },
    otokaze: {
      intro: [
        now('Otokaze is a jōnin of Sunagakure. After the failed invasion of Konoha, Suna\'s shinobi combed the Land of Wind for their missing Fourth Kazekage; Otokaze was the first to find his body, and summoned the other searchers with his whistle — the discovery that proved Orochimaru had murdered the Kazekage and taken his place.'),
      ],
    },
    satetsu: {
      intro: [
        now('Satetsu is a jōnin of Sunagakure who joined the search across the Land of Wind for the missing Fourth Kazekage. Stunned when the body was found, he bitterly resented Orochimaru for having deceived Suna into attacking Konoha.'),
      ],
    },
    buna: {
      intro: [
        now('Buna is a young apprentice gardener in the Land of Fire who took up the trade after being captivated by his master Shimeji\'s work, and dreams of becoming the best gardener in the world. While Sasuke was hunting for Naruto, an innkeeper\'s description of a "foolish-looking blond boy" fitted Buna, sending Sasuke bursting into the wrong room.'),
      ],
    },
    shimeji: {
      intro: [
        now('Shimeji is a gifted gardener who works in the towns around the Tanzaku Quarters, said to be able to raise a garden even from barren ground. He was in his inn room with his apprentice Buna when Sasuke, searching for Naruto and Jiraiya, burst in by mistake.'),
      ],
    },
    chohan: {
      intro: [
        now('Chōhan is a gambler in the Land of Fire who loves a wager so much that he will stake information against money.'),
        at(156, 'When Jiraiya bet with him for news of Tsunade, Chōhan was on the verge of winning a thousand ryō — until Naruto\'s Rasengan practice disrupted the game and let Jiraiya have the information for free.', wiki(156, 'Chōhan', 'The bet with Jiraiya.')),
      ],
    },
    janto: {
      intro: [
        now('Jantō is a seasoned, calculating gambler of the Tanzaku Quarters who only plays games with good odds. When Jiraiya and Naruto asked him about Tsunade he could not help, being so behind the times that he had never heard of her notorious losing streak.'),
      ],
    },
    sozu: {
      intro: [
        now('Sōzu runs one of the gambling dens of the Tanzaku Quarters and made a small fortune off Tsunade, whose bad luck earned her the name "the Legendary Sucker"; he spends his winnings freely around town.'),
        at(153, 'He overheard Jiraiya asking after her and, once Jiraiya had bought him a round of drinks, told him where she had gone.', wiki(153, 'Sōzu', 'Sōzu tells Jiraiya.')),
        animeOnly('The anime shows him and his cronies barely able to contain their glee whenever Tsunade walked into the den.', anime('shippuden', 286, 'Sōzu', 'Tsunade at the gambling den.')),
      ],
    },
    choseki: {
      intro: [
        now('Chōseki is a former shinobi who abandoned the profession for an easier, more luxurious life and settled in the Tanzaku Quarters with his fellow dropout Gantetsu. A bully who picks fights and relies on his partner to protect him, he tried to shake Naruto down after Naruto dirtied Gantetsu\'s clothes — and the pair were flattened by Jiraiya\'s Rasengan.'),
        animeOnly('In the anime he has become a yakuza.', anime('naruto', 0, 'Chōseki', 'Search for Tsunade (anime).')),
      ],
    },
    'momiji-tanzaku': {
      intro: [
        now('Momiji is a hostess in the Tanzaku Quarters, the more fashion-conscious of a pair with her colleague Susuki. She talked Jiraiya into letting the two of them keep him company while he spent the money he had taken from Naruto.'),
      ],
    },
    susuki: {
      intro: [
        now('Susuki is a hostess in the Tanzaku Quarters who works alongside Momiji and considers herself the prettier of the two. Together they kept Jiraiya company while he squandered Naruto\'s savings on a night out.'),
      ],
    },
    shu: {
      intro: [
        now('Shū is a small boy Naruto saw at the inn where he and Jiraiya stayed during their search for Tsunade. Watching him play with a water balloon gave Naruto the idea of using both hands to create the spinning motion he needed for the Rasengan.'),
      ],
    },
    goshiki: {
      intro: [
        now('Goshiki is a tour guide at Tanzaku Castle. When Orochimaru reduced the castle to rubble during his meeting with Tsunade, Goshiki fled the scene and warned Naruto and Jiraiya of what had happened.'),
      ],
    },
    'kunugi-mokume': {
      intro: [
        now('Kunugi Mokume is a jōnin of Konoha who served in the Second Shinobi World War on a squad with Tsunade and Dan Katō. When Dan was mortally wounded, Kunugi saw that his injuries were beyond saving; he told Tsunade to stop when Dan had already died, and held her back as she broke down.'),
      ],
    },
    shinta: {
      intro: [
        now('Shinta is a boy from Chōji Akimichi\'s childhood who would not let Chōji join a game of ninja, calling him useless even though it left the teams uneven — one of the rejections Chōji remembered in his fight against Jirōbō.'),
      ],
    },
    migaki: {
      intro: [
        now('Migaki is a sincere medical ninja of Konoha Hospital responsible for rounds and post-surgery patients. Just after Tsunade told Might Guy that Rock Lee\'s operation had succeeded, Migaki burst in to report that Lee had disappeared from the hospital — he had gone after Naruto\'s team.'),
      ],
    },
    ugai: {
      intro: [
        now('Ugai is a serious, methodical young medical ninja of Konoha Hospital, still inexperienced but knowledgeable. He helped Might Guy find Tsunade in the hospital, and was there when Migaki ran in with the news that Rock Lee had left after his surgery.'),
      ],
    },
    'daikoku-funeno': {
      intro: [
        now('Daikoku Funeno is a jovial chūnin who teaches at Konoha\'s Academy. When Sasuke enrolled, Daikoku remarked that his elder brother Itachi had been the most gifted pupil he had ever taught, and expected great things of the younger Uchiha too.'),
      ],
    },
    kota: {
      intro: [
        now('Kōta is a nosy, curious boy who was at the Academy with Sasuke. On their first day he pointed Sasuke out to a friend in admiration as a member of the Uchiha clan; after the clan was wiped out, he was the one who told his friend that Sasuke was its only survivor.'),
      ],
    },
    hosho: {
      intro: [
        now('Hōshō is a kind-hearted medical ninja of Konoha who wants nothing more than peace for his village. He was in one of the two medical units sent to back up the team chasing Sasuke; disappointed to learn the mission had failed, he told Kakashi how the rest of the team was faring as they carried Naruto home.'),
      ],
    },
    kito: {
      intro: [
        now('Kitō is a capable medical ninja of Konoha. When Neji was carried back near death after his fight with Kidōmaru, Kitō spent three hours assisting in the delicate technique used to revive him before handing over to Mogusa from exhaustion.'),
        animeOnly('In the anime he also stabilises Mizuki, who was suffering from the side effects of a cursed seal.', anime('naruto', 0, 'Kitō', 'Mizuki Tracking Mission (filler).')),
      ],
    },
    kusushi: {
      intro: [
        now('Kusushi is a medical ninja of Konoha sent with a medical team to support the squad pursuing Sasuke. Meeting Kakashi as he carried Naruto back toward the village, he reported on the condition of the other team members.'),
        animeOnly('In the anime he can use the Mystical Palm Technique and joins the medics treating Asuma, Kurenai and others after Mizuki\'s attack.', anime('naruto', 143, 'Kusushi', 'Mystical Palm Technique.')),
      ],
    },
    mogusa: {
      intro: [
        now('Mogusa is a calm, unflappable medical ninja of Konoha. When Kitō tired after hours of work on the critically wounded Neji, Mogusa took over the high-level resuscitation technique, and with the other medics brought Neji through his devastating injuries.'),
        animeOnly('In the anime he also uses the Mystical Palm Technique and treats those hurt by Mizuki.', anime('naruto', 143, 'Mogusa', 'Mystical Palm Technique.')),
      ],
    },
    'hamaki-mimura': {
      intro: [
        now('Hamaki Mimura is a sword-carrying jōnin of Konoha who fought in the Third Shinobi World War. By the time Minato Namikaze reached his unit, Iwagakure\'s forces had cut it down to four men. Hamaki briefed Minato, and he and the other survivors helped as Minato used his Flying Thunder God kunai to wipe out some fifty enemy shinobi.'),
      ],
    },
    ryusa: {
      intro: [
        now('Ryūsa is a long-serving senior of Sunagakure\'s advisory council, known for prudent speech and calm, deliberate judgement. When Akatsuki abducted Gaara, he took part in the council\'s debate and opposed the idea of simply electing a new Kazekage.'),
      ],
    },
    sajo: {
      intro: [
        now('Sajō is a senior of Sunagakure\'s council who has devoted his life to the village. He had been looking forward to the joint Chūnin Exams when Akatsuki abducted the Fifth Kazekage; remembering the disappearance of the Third Kazekage, he urged the council to put the village first.'),
      ],
    },
    'tomaru-minakura': {
      intro: [
        now('Tomaru Minakura is a Konoha Academy pupil who admires ninja and hopes to become Hokage one day. He appears only in passing, walking by Naruto, Sakura, Temari and Shikamaru in the street at the start of Part II.'),
      ],
    },
    tsubusa: {
      intro: [
        now('Tsubusa was a chūnin of Sunagakure famed for eyesight that could pick out enemies miles away, which is why he was posted at the village gate. He was the first to spot Sasori and Deidara of Akatsuki approaching — but the jōnin Yūra, secretly Sasori\'s sleeper agent, killed him and the other guards before they could raise the alarm.'),
      ],
    },
    suname: {
      intro: [
        now('Suname was a chūnin scout of Sunagakure who kept watch over the skies above the village. He was killed on duty by one of Deidara\'s exploding clay spiders as Akatsuki moved against Gaara.'),
      ],
    },
    isago: {
      intro: [
        now('Isago is a jōnin of Sunagakure who serves as right-hand man to Baki. After Gaara\'s abduction, Baki ordered him to put together a pursuit unit to go after Kankurō, who had chased the kidnappers alone.'),
      ],
    },
    natori: {
      intro: [
        now('Natori is a chūnin who works at the Konoha Aviary, noted for his exceptional speed and accuracy. When Suna\'s fastest messenger hawk Takamaru arrived, Natori realised at once that something serious had happened and called the code-breaker Yurika to decode the message.'),
      ],
    },
    takamaru: {
      intro: [
        now('Takamaru is Sunagakure\'s fastest messenger hawk, rivalled only by his son Tobimaru. He carried the urgent message to Konoha that Gaara had been abducted by Akatsuki, and was seen circling the village again when Team Kakashi returned from rescuing him.'),
      ],
    },
    yurika: {
      intro: [
        now('Yurika is a kunoichi of Konoha\'s cryptanalysis team, said to be the best code-breaker in the village. Summoned to the aviary by Natori, she decoded Sunagakure\'s message and reported to Tsunade that Gaara had been taken by Akatsuki.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
