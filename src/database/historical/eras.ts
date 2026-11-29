import type { ArchiveEntry } from '../types.ts';

import { at, H, historyProvenance, ref, review } from './kit.ts';

/**
 * The Living Timeline's eras. These are EDITORIAL groupings: the story
 * names some periods (the Warring States Period, the four Shinobi World
 * Wars) but gives few firm boundaries, so each era says how firm its edges
 * are. Each era's own gate is the chapter where a reader first learns the
 * period existed; paragraphs that rest on later chapters carry later gates.
 */

const sage = at(H.warDeclared);
const warring = at(H.foundingStory);
const founding = at(H.foundingStory);
const first = at(H.firstWar);
const second = at(H.sannin);
const third = at(H.kakashiGaiden);
const peace = at(H.start);
const partOne = at(H.start);
const hunt = at(H.partTwo);
const fourth = at(H.warDeclared);
const after = at(H.epilogue);

export const eras: ArchiveEntry[] = [
  {
    id: 'age-of-the-sage', kind: 'era', name: 'The Age of the Sage', nameJp: '六道仙人の時代',
    tagline: 'Before villages, before clans — the origin of chakra and of the rivalry that shaped everything after.',
    element: 'sage', gate: H.warDeclared, provenance: historyProvenance('https://naruto.fandom.com/wiki/Sage_of_the_Six_Paths'),
    period: { order: 10, span: 'Ancient past · ends with the death of the Sage of Six Paths', boundaries: 'editorial', kanji: '神', scene: 'divine-tree' },
    overview: [
      sage.p('This is the shinobi world\'s deep past, known only through legend for most of the story. Long before any hidden village, a single figure — the Sage of Six Paths — is said to have defeated a monstrous creature called the Ten-Tails, taken its power into himself, and used it to shape the world that followed.', [467]),
      sage.p('According to the legend told at the Five Kage Summit, the Sage became the Ten-Tails\' first jinchūriki. Before he died he divided its chakra into the nine tailed beasts and sealed its empty body inside a great orb of earth he lifted into the sky: the moon.', [467]),
      sage.p('Much later the story reveals what lay behind the legend. The Sage, Hagoromo Ōtsutsuki, was the son of Kaguya, who had eaten the fruit of the God Tree and become the first being with chakra. Hagoromo and his twin brother Hamura were the first people born with it. The war that ended with the Ten-Tails sealed was, at its heart, a war between two sons and their mother.', [670, 671]),
      sage.p('Hagoromo spent the rest of his life spreading chakra to others and teaching ninshū — a creed meant to connect people\'s spirits. His succession, which passed over his gifted elder son Indra for the younger Asura, began a rivalry that the story traces through Indra\'s descendants (the Uchiha) and Asura\'s (the Senju) down to Sasuke and Naruto.', [670, 671]),
    ],
    facts: [sage.g({ label: 'Dating', value: 'No year is given; the story treats it as the distant past' })],
    related: [sage.g(ref.c('hagoromo-otsutsuki'), [671]), sage.g(ref.clan('otsutsuki'), [671]), sage.g(ref.c('ten-tails'))],
    history: {
      canon: ['manga', 'databook'],
      when: [sage.p('Undated. The story treats it as the world\'s ancient origin. It is placed first because every later account — the tailed beasts, the Uchiha and Senju lineages, the moon — traces back to it.')],
      context: [
        sage.p('There are no hidden villages and no shinobi as later generations understand them. Chakra itself is not yet part of human life: in the fuller account, Kaguya is the first being to possess it, and her sons the first to be born with it.', [670]),
        sage.p('The account the reader first receives comes from a biased narrator — the masked man calling himself Madara, addressing the Kage. Much of it is later confirmed, but its framing serves his argument for the Eye of the Moon Plan.', [467]),
      ],
      developments: [
        sage.p('Chakra spreads from one being to many, first through Kaguya\'s sons and then through Hagoromo\'s teaching.', [670]),
        sage.p('The Ten-Tails is defeated and divided: its body sealed in the moon, its chakra split into nine tailed beasts.', [467]),
        sage.p('Hagoromo\'s succession sets Indra against Asura, a conflict the story says is reborn generation after generation.', [670]),
      ],
      significance: [
        sage.p('Almost every great struggle of the series has roots here: the tailed beasts and their jinchūriki, the Sharingan and the Rinnegan, the long enmity between the Uchiha and Senju lines, and the plan to cast the Infinite Tsukuyomi from the moon.', [670]),
        sage.p('It also frames the story\'s central question about peace: power imposed from above (Kaguya, Indra) against understanding built between people (Asura, and ninshū as Hagoromo meant it).', [670]),
      ],
      explore: [
        sage.g({ ref: ref.c('hagoromo-otsutsuki'), reason: 'The Sage himself — his teaching and his choice of heir.' }, [671]),
        sage.g({ ref: ref.c('ten-tails'), reason: 'The creature whose division created the tailed beasts.' }),
        sage.g({ ref: ref.clan('otsutsuki'), reason: 'The clan Kaguya and her sons belonged to.' }, [671]),
      ],
    },
  },

  {
    id: 'warring-states', kind: 'era', name: 'The Warring States Period', nameJp: '戦国時代',
    tagline: 'Clans hired out as mercenaries, and children died on battlefields.',
    element: 'fire', gate: H.foundingStory, provenance: historyProvenance('https://naruto.fandom.com/wiki/Warring_States_Period'),
    period: { order: 20, span: 'Ends with the founding of the hidden villages', boundaries: 'approximate', kanji: '戦', scene: 'warring-fields' },
    overview: [
      warring.p('Before the hidden villages, shinobi were organised into independent clans. Countries and lords hired them to fight; the clans fought each other, and a clan\'s enemies on one contract could be its employers on the next. Loyalty ran to blood, not to a land.', [399]),
      warring.p('The strongest of these clans were the Senju and the Uchiha, enemies for as long as either could remember. Their rivalry is the backbone of the period: almost everything the story shows of it comes through the two clans and, above all, through two of their sons.', [399, 621]),
      warring.p('Children were sent to fight and die. Hashirama Senju lost two younger brothers; Madara Uchiha lost several of his. Both boys, meeting in secret at a river, imagined a place where children would not have to go to war — the idea that would become Konoha.', [621, 622, 623]),
    ],
    facts: [warring.g({ label: 'Ends', value: 'With the Senju–Uchiha alliance and the founding of Konoha' })],
    related: [warring.g(ref.clan('senju')), warring.g(ref.clan('uchiha')), warring.g(ref.c('hashirama-senju')), warring.g(ref.c('madara-uchiha'))],
    history: {
      canon: ['manga'],
      when: [warring.p('The period\'s start is never given. It ends, in the story\'s own words, when other countries followed Konoha in founding villages. Its last years fall within the lifetimes of Hashirama and Madara, the generation before the First Hokage.', [625])],
      context: [
        warring.p('The Sage\'s teaching had long since given way to its use as a weapon. The story presents the clans\' wars as the result: chakra used for conflict rather than connection, and families locked into feuds they inherited.', [670]),
        warring.p('Clan leaders were fathers who expected their sons to kill rival children. Hashirama\'s father Butsuma and Madara\'s father Tajima are shown preparing an ambush around their own sons\' friendship.', [623]),
      ],
      developments: [
        warring.p('The Senju gain the upper hand under Hashirama\'s leadership, and individual Uchiha begin to defect.', [624]),
        warring.p('A ceasefire becomes an alliance; the alliance becomes a village; other countries copy the model.', [625]),
      ],
      significance: [
        warring.p('The Warring States Period is the problem the village system was invented to solve. Every later Hokage measures themselves against it, and the fear of slipping back into it explains much of what villages are willing to do to survive.', [625]),
      ],
      explore: [
        warring.g({ ref: ref.c('hashirama-senju'), reason: 'His vision and his losses define the period\'s end.' }),
        warring.g({ ref: ref.c('madara-uchiha'), reason: 'The other half of the founding friendship — and its first casualty.' }),
        warring.g({ ref: ref.c('izuna-uchiha'), reason: 'Madara\'s last brother; his death hardened Madara against peace.' }, [624]),
        warring.g({ ref: ref.c('tobirama-senju'), reason: 'Hashirama\'s brother and the period\'s realist.' }),
      ],
    },
  },

  {
    id: 'founding-era', kind: 'era', name: 'The Founding of the Villages', nameJp: '里の創設',
    tagline: 'Clans become villages, and the founders fall out.',
    element: 'earth', gate: H.foundingStory, provenance: historyProvenance('https://naruto.fandom.com/wiki/Konohagakure'),
    period: { order: 30, span: 'From the founding of Konoha through the First Hokage\'s time', boundaries: 'approximate', kanji: '創', scene: 'konoha' },
    overview: [
      founding.p('The village system begins with a single alliance. The Senju and the Uchiha, with their affiliated clans, founded Konohagakure in the Land of Fire; Hashirama Senju became its first Hokage. Other countries soon followed, each pairing a land with a hidden village and a Kage.', [399, 625]),
      founding.p('A village was a new kind of loyalty. Shinobi now served a place and its leader rather than only their bloodline — an idea the next Hokage, Tobirama, would build into institutions.', [619]),
      founding.p('The founding friendship did not survive it. Madara, convinced the Senju would come to dominate the Uchiha and the village, left Konoha and later returned with the Nine-Tails to fight Hashirama at what became the Valley of the End.', [399, 626]),
      founding.p('To balance power among the new villages, Hashirama shared out the tailed beasts Konoha held. Even at that first gathering of Kage, he feared any agreement would be temporary.', [648]),
    ],
    facts: [founding.g({ label: 'Leaders', value: 'First Hokage: Hashirama Senju' })],
    related: [founding.g(ref.v('konoha')), founding.g(ref.l('valley-of-the-end')), founding.g(ref.c('hashirama-senju')), founding.g(ref.c('tobirama-senju'))],
    history: {
      canon: ['manga'],
      when: [founding.p('Begins with Konoha\'s founding and runs through Hashirama\'s tenure. No years are given; the period is placed between the Warring States and the First Shinobi World War, during which Tobirama, the Second Hokage, died.', [481])],
      context: [founding.p('Decades of clan war had exhausted both the Senju and the Uchiha. Many Uchiha wanted peace by the end, even while their leader refused it — the founding happened because enough people were ready for it.', [624])],
      developments: [
        founding.p('Konoha is founded; the Hokage is chosen by vote rather than appointed, a change Tobirama insisted on.', [625]),
        founding.p('Madara leaves the village and is defeated at the Valley of the End; Konoha gains the Nine-Tails, sealed into Hashirama\'s wife, Mito Uzumaki.', [500, 626]),
        founding.p('Tailed beasts are distributed among the villages at the first Kage Summit.', [648]),
      ],
      significance: [
        founding.p('The founding created the world of the series: five great villages, each with a Kage, each holding tailed beasts as a measure of military power. It also created two of the story\'s longest-running fractures — the Uchiha\'s uneasy place inside Konoha, and the tailed beasts\' treatment as weapons.', [619, 648]),
      ],
      explore: [
        founding.g({ ref: ref.v('konoha'), reason: 'The village this era created.' }),
        founding.g({ ref: ref.c('mito-uzumaki'), reason: 'The first host of the Nine-Tails in Konoha.' }, [500]),
        founding.g({ ref: ref.clan('uzumaki'), reason: 'The Senju\'s close allies, whose sealing arts held the Nine-Tails.' }, [500]),
      ],
    },
  },

  {
    id: 'first-world-war', kind: 'era', name: 'The First Shinobi World War', nameJp: '第一次忍界大戦',
    tagline: 'The village system\'s first great war — and a Hokage\'s sacrifice.',
    element: 'lightning', gate: H.firstWar, provenance: historyProvenance('https://naruto.fandom.com/wiki/First_Shinobi_World_War'),
    period: { order: 40, span: 'After Hashirama\'s tenure · Tobirama dies in it', boundaries: 'approximate', kanji: '壱', scene: 'kumogakure' },
    overview: [
      first.p('The peace Hashirama built did not hold. Conflicts broke out between the new villages and grew into the first war fought across the whole shinobi world.', [481]),
      first.p('The manga shows very little of this war directly. What it does show is decisive for Konoha: during a mission, the Second Hokage, Tobirama, and a team of young shinobi were cornered by Kumogakure\'s Kinkaku Force. Tobirama stayed behind as a decoy so the others could escape, and named Hiruzen Sarutobi the Third Hokage before he went.', [481]),
      first.p('That one scene shapes the next half-century. Hiruzen inherits the village; Danzō Shimura, who hesitated when the team needed a volunteer, carries that moment — and his rivalry with Hiruzen — for the rest of his life.', [481]),
    ],
    facts: [first.g({ label: 'Sources', value: 'Sparse in the manga — mainly one flashback' })],
    related: [first.g(ref.c('tobirama-senju')), first.g(ref.c('hiruzen-sarutobi')), first.g(ref.c('danzo-shimura')), first.g(ref.v('kumogakure'))],
    history: {
      canon: ['manga'],
      when: [first.p('Undated. It follows Hashirama\'s death (he passed the title to Tobirama before he died) and includes Tobirama\'s. Its causes, length and ending are not described in the manga, and this timeline does not fill the gap.', [481, 619])],
      context: [first.p('Konoha\'s Second Hokage had begun turning a union of clans into an institution, with the Academy, the Anbu and the Chūnin Exams; the other villages adopted similar systems.', [619])],
      developments: [first.p('Tobirama dies; Hiruzen becomes the Third Hokage; Danzō begins the resentment that leads him to build his own power inside the village.', [481])],
      significance: [first.p('The war shows the first failure of the village system to keep peace — and decides Konoha\'s leadership for decades.', [481])],
      explore: [
        first.g({ ref: ref.o('escort-unit'), reason: 'The team trapped with Tobirama.' }),
        first.g({ ref: ref.c('kinkaku'), reason: 'Leader of the force that cornered Tobirama.' }, [525]),
      ],
    },
  },

  {
    id: 'second-world-war', kind: 'era', name: 'The Second Shinobi World War', nameJp: '第二次忍界大戦',
    tagline: 'Small countries become battlefields; three Konoha shinobi earn a title.',
    element: 'water', gate: H.sannin, provenance: historyProvenance('https://naruto.fandom.com/wiki/Second_Shinobi_World_War'),
    period: { order: 50, span: 'Under the Third Hokage', boundaries: 'approximate', kanji: '弐', scene: 'amegakure' },
    overview: [
      second.p('The second world war is remembered mostly through what it did to the small country of Rain. Amegakure lay between the great nations, and their armies fought across it.', [369, 372]),
      second.p('Jiraiya, Tsunade and Orochimaru — students of the Third Hokage — fought there against Hanzō of the Salamander, Amegakure\'s leader. They were the only Konoha shinobi to survive him, and he named them the Legendary Sannin.', [369]),
      second.p('The war\'s cost fell on civilians. Nagato\'s parents were killed by Konoha shinobi searching their house for food; orphaned, he joined two other war orphans, Yahiko and Konan. Jiraiya, ashamed of his part in the war, stayed to look after them.', [372, 436]),
    ],
    facts: [second.g({ label: 'Hokage', value: 'Hiruzen Sarutobi (Third)' })],
    related: [second.g(ref.v('amegakure')), second.g(ref.o('sannin')), second.g(ref.c('hanzo')), second.g(ref.o('ame-orphans'))],
    history: {
      canon: ['manga'],
      when: [second.p('Undated; placed between the first and third wars. The Sannin were adults and the Ame orphans young children at the time.', [372])],
      context: [second.p('The great villages had become military powers. Smaller countries like Rain had little say in wars fought on their soil.', [372])],
      developments: [
        second.p('The Sannin are named — a title that will follow all three for the rest of their lives.', [369]),
        second.p('Jiraiya trains Nagato, Yahiko and Konan, and comes to believe Nagato may be a "child of prophecy".', [373, 375]),
      ],
      significance: [second.p('Most of what follows in Amegakure — Akatsuki, Pain, Konan — begins with children orphaned by this war. The story uses it to show how the great villages\' wars create the enemies of the next generation.', [372, 446])],
      explore: [
        second.g({ ref: ref.c('jiraiya'), reason: 'His time with the orphans returns to haunt him decades later.' }, [372]),
        second.g({ ref: ref.c('nagato'), reason: 'The war took his parents and woke his Rinnegan.' }, [436]),
      ],
    },
  },

  {
    id: 'third-world-war', kind: 'era', name: 'The Third Shinobi World War', nameJp: '第三次忍界大戦',
    tagline: 'A war of attrition fought by children.',
    element: 'wind', gate: H.kakashiGaiden, provenance: historyProvenance('https://naruto.fandom.com/wiki/Third_Shinobi_World_War'),
    period: { order: 60, span: 'Roughly a generation before Part I', boundaries: 'approximate', kanji: '参', scene: 'kannabi' },
    overview: [
      third.p('The third war was fought on several fronts at once. Konoha fought Iwagakure across the small Land of Grass, and young shinobi — some barely out of the Academy — were sent to the front.', [239, 241]),
      third.p('Later chapters widen the picture: Konoha\'s shinobi also clashed with Kumogakure, and Kirigakure turned one of Konoha\'s own into a weapon against it.', [543, 629]),
      third.p('This is the war of Minato Namikaze, Konoha\'s "Yellow Flash", and of his team: Kakashi Hatake, Obito Uchiha and Rin Nohara. The mission to destroy the Kannabi Bridge cost Obito and gave Kakashi his Sharingan.', [239, 244]),
      third.p('Hidden from the village, the war also made Obito into the man who would start the fourth. Rescued by the aged Madara Uchiha, he returned to find Rin dying at Kakashi\'s hand, and broke.', [599, 606]),
    ],
    facts: [third.g({ label: 'Main front', value: 'Konoha against Iwagakure, across the Land of Grass' }, [241])],
    related: [third.g(ref.o('team-minato')), third.g(ref.c('minato')), third.g(ref.v('iwagakure')), third.g(ref.v('kusagakure'))],
    history: {
      canon: ['manga', 'novel', 'databook'],
      when: [third.p('It ends some years before the Nine-Tails attack, which took place twelve years before Part I. Several of Part I\'s adults — Kakashi, Guy, Asuma, Kurenai — fought in it as children or teenagers.', [239])],
      context: [third.p('Konoha was still led by Hiruzen Sarutobi. Its Sannin were famous; Minato, Jiraiya\'s student, was the rising star.', [239])],
      developments: [
        third.p('The Kannabi Bridge is destroyed; Obito is lost in a collapsing cave.', [244]),
        third.p('Rin is turned into a weapon by Kirigakure and dies; Obito, witnessing it, turns to Madara\'s plan.', [606, 629]),
        third.p('In Amegakure, Yahiko is killed in a trap set by Hanzō with Danzō\'s help; Nagato takes Akatsuki in a darker direction.', [446, 447]),
      ],
      significance: [third.p('More of Part I and Part II grows out of this war than out of any other: Kakashi\'s guilt and his Sharingan, Obito\'s turn, Akatsuki\'s change of course, and the generation of adults who taught Naruto\'s.', [244, 606])],
      explore: [
        third.g({ ref: ref.c('kakashi'), reason: 'The war shaped everything about him.' }),
        third.g({ ref: ref.c('obito-uchiha'), reason: 'The war\'s most consequential casualty.' }, [599]),
        third.g({ ref: ref.c('rin-nohara'), reason: 'Her death is the hinge of the fourth war.' }, [606]),
      ],
    },
  },

  {
    id: 'fragile-peace', kind: 'era', name: 'The Fragile Peace', nameJp: '仮初の平和',
    tagline: 'A new Hokage, and a night of disaster.',
    element: 'sharingan', gate: H.start, provenance: historyProvenance('https://naruto.fandom.com/wiki/Konohagakure'),
    period: { order: 70, span: 'From the Fourth Hokage\'s time to the start of Part I', boundaries: 'approximate', kanji: '夜', scene: 'red-night' },
    overview: [
      peace.p('The years before Naruto\'s Academy days look like peace from outside. Inside Konoha they were anything but.'),
      peace.p('Twelve years before the story opens, the Nine-Tailed Fox attacked the village. The Fourth Hokage stopped it at the cost of his life, sealing the beast into a newborn: Naruto Uzumaki.', [1]),
      peace.p('Some years later, the Uchiha clan was almost wiped out in a single night. Only Sasuke Uchiha and the brother responsible, Itachi, were left.', [146]),
      peace.p('Much later the story reveals how the two are linked: the Nine-Tails attack was engineered by a masked Uchiha, Konoha\'s leadership came to suspect the clan, and that suspicion fed the coup plot that ended in the massacre.', [401, 503]),
    ],
    facts: [peace.g({ label: 'Hokage', value: 'Fourth (Minato), then the Third again' }, [440])],
    related: [peace.g(ref.v('konoha')), peace.g(ref.clan('uchiha')), peace.g(ref.c('itachi'), [146]), peace.g(ref.c('kurama'))],
    history: {
      canon: ['manga'],
      when: [peace.p('The Nine-Tails attack is the only firmly dated event: the day of Naruto\'s birth, twelve years before Part I. The massacre happened "several years" before Part I, when Sasuke was a young child.', [1, 146])],
      context: [peace.p('Konoha had come out of the Third War exhausted but victorious. Leadership passed from Hiruzen to Minato; Kushina Uzumaki, Minato\'s wife, was the Nine-Tails\' secret host.', [440, 498])],
      developments: [
        peace.p('The Nine-Tails attack kills the Fourth Hokage; Hiruzen returns to office and forbids talk of the Nine-Tails to protect Naruto.', [2]),
        peace.p('The Uchiha are moved to the edge of the village and watched; the clan plans a coup; Itachi destroys it.', [401]),
      ],
      significance: [peace.p('This is the era that makes Naruto and Sasuke who they are at the start of the series: one a village outcast hosting the beast that killed his parents, the other the last of his clan, living for revenge.', [1, 146])],
      explore: [
        peace.g({ ref: ref.c('kushina-uzumaki'), reason: 'The Nine-Tails\' host and Naruto\'s mother.' }, [498]),
        peace.g({ ref: ref.l('uchiha-district'), reason: 'Where the clan lived — and died.' }, [146]),
        peace.g({ ref: ref.c('hiruzen-sarutobi'), reason: 'Hokage again after the Fourth\'s death.' }, [2]),
      ],
    },
  },

  {
    id: 'part-one', kind: 'era', name: 'A New Generation', nameJp: '新世代',
    tagline: 'Naruto\'s generation becomes shinobi — and the old wounds reopen.',
    element: 'neutral', gate: H.start, provenance: historyProvenance(),
    period: { order: 80, span: 'Part I of the story', boundaries: 'defined', kanji: '新', scene: 'konoha' },
    overview: [
      partOne.p('The story\'s present begins here. Naruto Uzumaki, Sasuke Uchiha and Sakura Haruno graduate into Team 7 under Kakashi Hatake, and a new generation of Konoha shinobi takes its first missions.', [3]),
      partOne.p('The history of earlier eras returns quickly. Orochimaru, the Sannin who left Konoha, uses the Chūnin Exams to launch an invasion that kills the Third Hokage. Itachi resurfaces with a new organisation, Akatsuki. Sasuke, desperate for the power to kill his brother, leaves the village for Orochimaru.', [116, 138, 142, 181]),
    ],
    facts: [partOne.g({ label: 'Hokage', value: 'Third, then Fifth (Tsunade)' }, [review(171)])],
    related: [partOne.g(ref.o('team-7')), partOne.g(ref.v('konoha')), partOne.g(ref.c('naruto')), partOne.g(ref.c('sasuke'))],
    history: {
      canon: ['manga', 'anime'],
      when: [partOne.p('Part I covers roughly a year in Naruto\'s life, from age twelve. Its order is the order of the chapters.')],
      context: [partOne.p('A long peace has softened Konoha. The village\'s leaders are old; its secrets — the Nine-Tails, the Uchiha massacre — are hidden from the young.', [2])],
      developments: [
        partOne.p('The Third Hokage dies stopping Orochimaru; Tsunade becomes the Fifth.', [138, review(171)]),
        partOne.p('Sasuke defects; Naruto fails to bring him back at the Valley of the End.', [181, 218]),
      ],
      significance: [partOne.p('Part I restates the founding story in miniature: two friends, one Senju-like in his openness, one Uchiha-like in his isolation, ending in a fight at the same valley.', [218])],
      explore: [
        partOne.g({ ref: ref.o('team-7'), reason: 'The team at the centre of the story.' }),
        partOne.g({ ref: ref.c('orochimaru'), reason: 'The Sannin whose ambitions drive Part I\'s crises.' }),
      ],
    },
  },

  {
    id: 'akatsuki-hunt', kind: 'era', name: 'The Hunt for the Tailed Beasts', nameJp: '暁の尾獣狩り',
    tagline: 'Akatsuki moves in the open, and Konoha learns what the last war created.',
    element: 'water', gate: H.partTwo, provenance: historyProvenance('https://naruto.fandom.com/wiki/Akatsuki'),
    period: { order: 90, span: 'Part II, until the Fourth War is declared', boundaries: 'defined', kanji: '暁', scene: 'akatsuki' },
    overview: [
      hunt.p('Two and a half years after Part I, Akatsuki begins capturing jinchūriki one by one.', [245]),
      hunt.p('The first capture the reader sees is Gaara\'s — now Kazekage of Sunagakure. He dies when his tailed beast is extracted and is revived by Chiyo, who gives her life to do it.', [review(280)]),
      hunt.p('The organisation\'s past catches up with Konoha. Jiraiya dies discovering who Pain is; Sasuke kills Itachi and learns the truth about the Uchiha; Pain destroys Konoha looking for Naruto, and Naruto meets Nagato — Jiraiya\'s old student — face to face.', [383, 393, 401, 449]),
      hunt.p('The era ends at a Kage Summit, when the masked man behind Akatsuki declares war on the whole shinobi world.', [467]),
    ],
    facts: [hunt.g({ label: 'Part', value: 'Part II (Shippūden)' })],
    related: [hunt.g(ref.o('akatsuki')), hunt.g(ref.c('nagato'), [372]), hunt.g(ref.c('itachi')), hunt.g(ref.v('amegakure'))],
    history: {
      canon: ['manga', 'anime'],
      when: [hunt.p('Part II\'s first half. Order is the order of the chapters.')],
      context: [hunt.p('The tailed beasts, shared out by Hashirama to balance the villages, have become the target: whoever gathers them all can recreate the Ten-Tails.', [467])],
      developments: [
        hunt.p('Most jinchūriki are captured.', [467]),
        hunt.p('Konoha is levelled and rebuilt; Naruto becomes the village\'s hero.', [450]),
      ],
      significance: [hunt.p('Every major revelation of this era turns an enemy into a product of history: Itachi of Konoha\'s order, Pain of Konoha\'s war, the masked man of Madara\'s plan.', [401, 446])],
      explore: [
        hunt.g({ ref: ref.o('akatsuki'), reason: 'The organisation hunting the tailed beasts.' }),
        hunt.g({ ref: ref.c('konan'), reason: 'The Ame orphan who stayed at Nagato\'s side.' }, [363]),
      ],
    },
  },

  {
    id: 'fourth-world-war', kind: 'era', name: 'The Fourth Shinobi World War', nameJp: '第四次忍界大戦',
    tagline: 'Every village fights together for the first time.',
    element: 'sage', gate: H.warDeclared, provenance: historyProvenance('https://naruto.fandom.com/wiki/Fourth_Shinobi_World_War'),
    period: { order: 100, span: 'From the declaration of war to its end', boundaries: 'defined', kanji: '四', scene: 'ten-tails-moon' },
    overview: [
      fourth.p('Declared by the masked man at the Five Kage Summit, the fourth war is unlike the three before it. The five great villages form a single Allied Shinobi Force to fight one enemy: Akatsuki\'s army of White Zetsu and reanimated dead, and the plan to cast the Infinite Tsukuyomi.', [467, 516]),
      fourth.p('The war becomes a tour of the shinobi world\'s past. Dead Kage, Akatsuki members and legends are brought back to fight; the masked man is unmasked as Obito; Madara returns; the first four Hokage are revived and Hashirama tells the true story of the founding.', [599, 620, 627]),
      fourth.p('At its end the story reaches its deepest past: the Infinite Tsukuyomi is cast, Kaguya returns, and Naruto and Sasuke — reincarnations of Asura and Indra — seal her with Team 7. Then the two fight one last time at the Valley of the End.', [677, 691, 699]),
    ],
    facts: [fourth.g({ label: 'Sides', value: 'Allied Shinobi Forces against Akatsuki' }, [516])],
    related: [fourth.g(ref.o('allied-shinobi-forces'), [516]), fourth.g(ref.c('obito-uchiha'), [599]), fourth.g(ref.c('madara-uchiha')), fourth.g(ref.c('ten-tails'))],
    history: {
      canon: ['manga', 'anime'],
      when: [fourth.p('Part II\'s second half. The fighting itself lasts a few days.', [516])],
      context: [fourth.p('Akatsuki holds nearly every tailed beast. The Kage have just met for the first time in years, and their mutual distrust is the thing the enemy is counting on.', [467])],
      developments: [
        fourth.p('The villages unite under one command.', [516]),
        fourth.p('The Ten-Tails is revived; Obito, then Madara, become its jinchūriki.', [review(640), review(663)]),
        fourth.p('Kaguya returns through Madara and is sealed again.', [681, 691]),
      ],
      significance: [fourth.p('The war answers the founding era\'s question. Hashirama feared any agreement between villages would be temporary; the fourth war is the first time they truly act as one.', [648, 691])],
      explore: [
        fourth.g({ ref: ref.o('allied-shinobi-forces'), reason: 'The first army of all five villages.' }, [516]),
        fourth.g({ ref: ref.c('kaguya-otsutsuki'), reason: 'The story\'s final enemy — and its first.' }),
      ],
    },
  },

  {
    id: 'after-the-war', kind: 'era', name: 'After the War', nameJp: '戦後',
    tagline: 'The villages keep their alliance, and a new generation takes office.',
    element: 'neutral', gate: H.epilogue, provenance: historyProvenance(),
    period: { order: 110, span: 'From the end of the war to the manga\'s epilogue', boundaries: 'defined', kanji: '和', scene: 'hokage-dawn' },
    overview: [
      after.p('The manga ends with peace holding. Kakashi Hatake becomes the Sixth Hokage, Sasuke leaves to travel and atone, and the final chapter jumps ahead years to show Naruto as the Seventh Hokage and the children of the war\'s generation entering the Academy.', [review(699), 700]),
      after.p('This timeline stops at the end of the original manga. Later stories (the Boruto series and the novels) continue the history but are outside its scope.'),
    ],
    facts: [after.g({ label: 'Scope', value: 'Ends with the original manga (chapter 700)' })],
    related: [after.g(ref.c('kakashi')), after.g(ref.c('naruto')), after.g(ref.v('konoha'))],
    history: {
      canon: ['manga'],
      when: [after.p('From the days after the war to the final chapter, which takes place some years later.', [700])],
      context: [after.p('For the first time since the founding, the great villages leave a war as allies rather than as rival victors.', [699])],
      developments: [after.p('The alliance between villages holds; leadership passes to the generation that fought the war.', [700])],
      significance: [after.p('The epilogue completes the arc the founding era began: a Hokage chosen for what he understands about others, leading a village that no longer needs war to define itself.', [700])],
      explore: [after.g({ ref: ref.c('naruto'), reason: 'The Seventh Hokage.' }, [700])],
    },
  },
];
