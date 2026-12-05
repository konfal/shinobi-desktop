import type { Enrichment } from '../enrich.ts';

import { at, epilogue, now, read, sequel } from './enrichmentKit.ts';

/**
 * Batch 38 — biography audit (Dec 2026), "Needs improvement" group: the next
 * generation, all introduced in the final chapter. Each entry gives the epilogue
 * and the opening of the sequel era (the Seventh Hokage side-story and the start of
 * the sequel series); later sequel plot (Kawaki, Boruto's defection, the Nine-Tails
 * reborn in Himawari) is left out, as it lies far beyond the original manga.
 */
const nextGen = (text: string, note: string) => at(700, text, epilogue, sequel(note));

export const batch38: Enrichment = {
  characters: {
    'boruto-uzumaki': {
      intro: [
        at(700, 'Naruto and Hinata\'s son, born after the war. A prankster who paints the Hokage Rock and ignores his Academy teacher, he resents how little he sees his father now that Naruto is Hokage.', read(700, 'Fifteen years later.')),
        nextGen('Born four years after the Fourth Shinobi World War, he is two years older than his sister Himawari — whose Byakugan, awakened in a quarrel over a toy, once knocked out their father and left Boruto vowing never to anger her again. Growing up among the children of his parents\' old friends, he became especially close to Shikadai Nara. In the sequel series he becomes a genin of Team 7 under Konohamaru, with Sarada Uchiha and Mitsuki, and comes to look up to Sasuke as his teacher.', 'Boruto\'s childhood and Team 7.'),
      ],
    },
    'sarada-uchiha': {
      intro: [
        at(700, 'The daughter of Sasuke and Sakura, growing up in Konoha while her father travels the world. She sees that Boruto feels about his father much as she does about hers.', read(700, 'Fathers and children.')),
        nextGen('The first Uchiha born since the clan\'s massacre, she was born while Sakura was travelling with Sasuke, delivered by Karin in one of Orochimaru\'s hideouts, so there is no record of her birth at Konoha\'s hospital. Raised by her mother and barely knowing her father, she struggled to understand who she was. After meeting Sasuke with Naruto\'s help, she came to believe that she is defined by her bonds with others, and resolved to become Hokage so that she can connect with as many people as possible. She joins Team 7 under Konohamaru with Boruto and Mitsuki.', 'Sarada\'s birth and her dream.'),
      ],
    },
    mitsuki: {
      intro: [
        now('A boy of the generation after the war, linked to Orochimaru and the Hidden Sound. His story belongs to the sequel era rather than the original manga.'),
        nextGen('Mitsuki is a synthetic human created as a modified clone of Orochimaru and raised in a test tube; Orochimaru, his "parent", wanted him to find his own way in life. Learning of Boruto Uzumaki, Mitsuki came to Konoha to discover whether Boruto was the "sun" that would show him who he is. The Seventh Hokage accepted him without prejudice and kept his origins secret from most of the village, and he became a genin of Team 7 under Konohamaru, with Boruto and Sarada — a calm, polite boy, curious about the world and rarely flustered.', 'Mitsuki\'s origins and Team 7.'),
      ],
    },
    'himawari-uzumaki': {
      intro: [
        at(700, 'Naruto and Hinata\'s young daughter, Boruto\'s little sister. She visits Neji\'s grave with her mother.', read(700, 'Fifteen years later.')),
        nextGen('Born six years after the war, she is a cheerful girl who loves drawing her family, cooking and playing, and is close to her parents\' friends, calling Sakura "auntie". On the day Naruto was inaugurated as the Seventh Hokage, Boruto tore the head off her panda toy in a tug-of-war; she awakened her Byakugan in anger, and when Naruto shielded Boruto, her strike knocked their father out — after which Boruto vowed never to anger her again.', 'Himawari and the panda toy.'),
      ],
    },
    'chocho-akimichi': {
      intro: [
        at(700, 'The daughter of Chōji and Karui of Kumogakure, one of the next generation\'s Ino–Shika–Chō.', read(700, 'Fifteen years later.')),
        nextGen('The only child of Chōji and Karui, she forms the seventeenth Ino–Shika–Chō with Inojin Yamanaka and Shikadai Nara, her friends since early childhood sleepovers, and is close to Sarada Uchiha. Like her father she never refuses an invitation to eat — once skipping clan training to go out with her teacher Anko — but unlike him she happily shrugs off being called fat. For all her eccentricity she is caring and kind, devoted to her best friend Sarada, and fights with her clan\'s technique of enlarging parts of her body.', 'Chōchō\'s personality.'),
      ],
    },
    'inojin-yamanaka': {
      intro: [
        at(700, 'The son of Ino and Sai, one of the next generation\'s Ino–Shika–Chō.', read(700, 'Fifteen years later.')),
        nextGen('The only child of Ino and Sai, he forms the seventeenth Ino–Shika–Chō with Shikadai Nara and Chōchō Akimichi. The most dutiful of the three — insisting on training when his teammates would rather not — he is observant, level-headed and adaptable, but can be bluntly, even condescendingly, indifferent to others\' feelings. He practises both his parents\' techniques, chiefly his father\'s ink drawings, always looking for a more stylish way to use them.', 'Inojin\'s personality.'),
      ],
    },
    'shikadai-nara': {
      intro: [
        at(700, 'The son of Shikamaru and Temari, and nephew of the Kazekage Gaara; one of the next generation\'s Ino–Shika–Chō.', read(700, 'Fifteen years later.')),
        nextGen('The only child of Shikamaru and Temari and heir to the Nara clan, he forms the seventeenth Ino–Shika–Chō with Inojin and Chōchō and is a close friend of Boruto Uzumaki. He takes after his father — relaxed, unenthusiastic, finding most things tiresome, and sharp-witted when it counts — and greets even his uncle, the Kazekage, without ceremony. Mirai Sarutobi, who trained under his father, is like an older sister to him.', 'Shikadai\'s personality.'),
      ],
    },
    'metal-lee': {
      intro: [
        at(700, 'Rock Lee\'s son, training under his father as Lee once trained under Guy.', read(700, 'Fifteen years later.')),
        nextGen('A respectful, honourable boy who speaks formally like his father, he is as hot-blooded and dedicated as Lee and Guy, keeping up with his father\'s gruelling daily training. A taijutsu specialist considered a genius even in his taijutsu-loving family, he suffers from stage fright, freezing when too many people watch him. In the sequel series he becomes a genin of Team 5 under Udon.', 'Metal Lee\'s personality and team.'),
      ],
    },
    'mirai-sarutobi': {
      intro: [
        now('The daughter of Asuma Sarutobi and Kurenai Yūhi, born after her father\'s death.'),
        at(700, 'Fifteen years after the war she is a young kunoichi, who visits her father\'s grave before meeting Kakashi and Guy. Shikamaru, keeping his last promise to Asuma, watched over her as she grew up and trained her as a shinobi — she calls him "big brother", and often loses to him at shogi — and she reveres the father she never knew, paying her respects to his photograph before each mission. A capable kunoichi, she is often requested as a bodyguard for high-profile figures such as the Sixth and Seventh Hokage.', read(700, 'Fifteen years later.'), sequel('Mirai and Shikamaru.')),
      ],
    },
    'shin-uchiha': {
      intro: [
        now('A figure of the generation after the war, linked to the Hidden Sound; his story belongs to the sequel era rather than the original manga.'),
        nextGen('Shin Uchiha was one of Orochimaru\'s test subjects, whose unique genes let Orochimaru unlock many secrets of genetics, including growing permanent clones. Obsessed with the Uchiha, and above all with Itachi, he took their name and covered his body with implanted Sharingan; his Sharingan-studded right arm was the one Orochimaru grafted onto Danzō. Believing that peace stunts human evolution and that conflict is needed to drive it, he left Orochimaru with most of his clones and set out to revive Akatsuki — until Sasuke, Sakura and Naruto stopped him in the side-story The Seventh Hokage and the Scarlet Spring.', 'Shin Uchiha in the Seventh Hokage side-story.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
