import type { ArchiveEntry } from '../types.ts';

import { G } from '../content/gates.ts';
import { at, H, historyProvenance, ref, review } from './kit.ts';

/** Events of Part II, the Fourth War and the epilogue. */

const jiraiya = at(H.jiraiyaDies);
const brothers = at(G.brothers);
const pain = at(H.painAssault);
const summit = at(H.kageSummit);
const war = at(H.warDeclared);
const hokage = at(H.hokageRevived);
const kaguya = at(H.kaguyaReturns);
const valley = at(H.finalValley);
const epilogue = at(H.epilogue);

export const shippudenEvents: ArchiveEntry[] = [
  /* ------------------------------------------------------------------ */
  {
    id: 'jiraiya-last-mission', kind: 'event', name: 'Jiraiya\'s Last Mission', nameJp: '自来也の最期',
    tagline: 'A teacher infiltrates the Village Hidden by Rain and meets his former student.',
    element: 'water', era: 'akatsuki-hunt', gate: H.jiraiyaDies, provenance: historyProvenance('https://naruto.fandom.com/wiki/Jiraiya'),
    chronology: { order: 910, certainty: 'established', dating: 'relative' },
    overview: [
      jiraiya.p('Jiraiya went alone into Amegakure to find Akatsuki\'s leader. He found Pain — and recognised in him the Rinnegan of Nagato, the orphan he had trained decades before.', [369, 381]),
      jiraiya.p('Pain\'s six bodies overwhelmed him. Dying, Jiraiya realised that Pain\'s bodies were controlled from elsewhere, and used his last strength to carve a coded message onto the back of the toad Fukasaku: the real Pain was not among them.', [382, 383]),
    ],
    facts: [jiraiya.g({ label: 'Where', value: 'Amegakure' })],
    related: [jiraiya.g(ref.c('jiraiya')), jiraiya.g(ref.c('nagato')), jiraiya.g(ref.c('konan')), jiraiya.g(ref.v('amegakure'))],
    history: {
      category: 'battle', scale: 'minor', canon: ['manga'],
      when: [jiraiya.p('Part II, shortly before Sasuke\'s battle with Itachi.', [369])],
      context: [jiraiya.p('Akatsuki was capturing jinchūriki. Jiraiya, who had spent years watching Orochimaru and gathering intelligence, went to strike at its head.', [369])],
      stages: [
        jiraiya.g({ title: 'Infiltration', text: 'Jiraiya enters Amegakure and meets Konan, his former student.', order: 'confirmed' }, [370, 371]),
        jiraiya.g({ title: 'Recognition', text: 'He learns Pain is connected to Nagato.', order: 'confirmed' }, [381]),
        jiraiya.g({ title: 'The code', text: 'Dying, he leaves the message that unlocks Pain\'s secret.', order: 'confirmed' }, [383]),
      ],
      participants: [
        jiraiya.g({ ref: ref.c('jiraiya'), role: 'participant', note: 'The Toad Sage; killed by Pain.' }),
        jiraiya.g({ ref: ref.c('nagato'), role: 'opponent', note: 'As Pain.' }),
        jiraiya.g({ ref: ref.c('fukasaku'), role: 'witness', note: 'Carried Jiraiya\'s message back to Konoha.' }, [375]),
      ],
      consequences: [
        jiraiya.g({ kind: 'military', text: 'Konoha learned the key to Pain\'s abilities.', basis: 'canon' }, [383]),
        jiraiya.g({ kind: 'relationships', text: 'Naruto lost his teacher, and inherited his question: whether peace can come from understanding.', basis: 'canon' }, [review(406)]),
      ],
      significance: [jiraiya.p('Two of Jiraiya\'s students meet as enemies. Whether Naruto can answer Nagato is the test of everything Jiraiya taught.', [446])],
      links: [
        jiraiya.g({ target: 'pain-assault', type: 'preceded', nature: 'causal', explanation: 'Jiraiya\'s message is how Naruto later finds Nagato\'s real body.', basis: 'canon' }, [445]),
      ],
      keyIdeas: [jiraiya.p('Jiraiya died discovering that Pain was his former student Nagato.', [381, 383])],
      checks: [
        jiraiya.g({ skill: 'recall', prompt: 'What did Jiraiya\'s final coded message reveal?', options: ['That the real Pain was not among the six bodies', 'Where Itachi was hiding', 'That Konan was a traitor', 'How to undo the Infinite Tsukuyomi'], answer: 0, explain: 'He realised Pain\'s six bodies were all controlled from elsewhere.' }, [383]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'brothers-battle', kind: 'event', name: 'The Uchiha Brothers\' Battle', nameJp: 'うちは兄弟の戦い',
    tagline: 'Sasuke finally confronts Itachi.',
    element: 'sharingan', era: 'akatsuki-hunt', gate: G.brothers, provenance: historyProvenance('https://naruto.fandom.com/wiki/Itachi_Uchiha'),
    chronology: { order: 920, certainty: 'established', dating: 'relative' },
    overview: [
      brothers.p('The long-awaited confrontation between Sasuke and Itachi at an Uchiha hideout.'),
      brothers.p('Itachi, already gravely ill, pushed Sasuke to his limit, then used his last strength to seal away Orochimaru\'s influence inside Sasuke. He died touching his brother\'s forehead.', [392, 393]),
      brothers.p('Afterwards the masked man told Sasuke the truth about the massacre. Sasuke turned his hatred from his brother to the village that had given the order.', [401]),
    ],
    facts: [],
    related: [brothers.g(ref.clan('uchiha')), brothers.g(ref.c('itachi')), brothers.g(ref.c('sasuke'))],
    history: {
      category: 'battle', scale: 'minor', canon: ['manga', 'anime'],
      when: [brothers.p('Part II, after Sasuke killed Orochimaru and formed his own team.', [385])],
      context: [brothers.p('Sasuke had trained under Orochimaru for years for this fight.', [385])],
      stages: [
        brothers.g({ title: 'The fight', text: 'The brothers fight at the Uchiha hideout.', order: 'confirmed' }, [385]),
        brothers.g({ title: 'Itachi\'s death', text: 'Itachi dies after sealing Orochimaru inside Susanoo.', order: 'confirmed' }, [393]),
        brothers.g({ title: 'The truth', text: 'The masked man reveals the village\'s orders.', order: 'confirmed' }, [401]),
      ],
      participants: [
        brothers.g({ ref: ref.c('sasuke'), role: 'initiator', note: 'Sought revenge for the massacre.' }),
        brothers.g({ ref: ref.c('itachi'), role: 'opponent', note: 'Planned to die at Sasuke\'s hands.' }),
        brothers.g({ ref: ref.c('obito-uchiha'), role: 'witness', note: 'As the masked man, told Sasuke the truth.' }, [599]),
      ],
      consequences: [brothers.g({ kind: 'relationships', text: 'Sasuke turned on Konoha itself.', basis: 'canon' }, [402])],
      significance: [brothers.p('The fight closes the massacre\'s first account and opens its second.', [401])],
      links: [brothers.g({ target: 'five-kage-summit', type: 'preceded', nature: 'personal', explanation: 'Sasuke\'s new hatred of Konoha\'s elders leads him to attack the summit to kill Danzō.', basis: 'canon' }, [459])],
      keyIdeas: [brothers.p('Itachi died and Sasuke learned why the clan was killed.', [401])],
      checks: [
        brothers.g({ skill: 'causal', prompt: 'Why did Sasuke turn against Konoha after Itachi\'s death?', options: ['He learned the massacre had been ordered by Konoha\'s leadership', 'Konoha had hired Itachi to kill him', 'Naruto had betrayed him', 'Orochimaru convinced him from inside'], answer: 0, explain: 'The masked man told him Itachi had acted on the village\'s orders.' }, [401]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'pain-assault', kind: 'event', name: 'Pain\'s Assault on Konoha', nameJp: 'ペイン襲来',
    tagline: 'Akatsuki\'s leader comes to Konoha for the Nine-Tails.',
    element: 'water', era: 'akatsuki-hunt', gate: H.painAssault, provenance: historyProvenance('https://naruto.fandom.com/wiki/Pain%27s_Assault'),
    chronology: { order: 930, certainty: 'established', dating: 'relative' },
    overview: [
      pain.p('Pain came to Konoha to capture Naruto, the Nine-Tails\' jinchūriki. While Naruto was away training in sage arts, Pain\'s six bodies tore through the village, killing Kakashi among many others, and finally flattened it with a single technique.', [413, 422, 424]),
      pain.p('Naruto returned in Sage Mode and defeated the six bodies. Then, using Jiraiya\'s message, he went alone to the real Nagato — not to kill him, but to talk.', [430, 445]),
      pain.p('Nagato told Naruto his story: his parents killed by Konoha shinobi, Yahiko killed in Hanzō\'s ambush. Naruto answered with Jiraiya\'s hope. Nagato chose to trust it, and used the last of his life to bring back everyone he had killed in Konoha.', [445, 446, 449]),
    ],
    facts: [pain.g({ label: 'Outcome', value: 'Konoha destroyed and its dead revived' }, [449])],
    related: [pain.g(ref.c('nagato')), pain.g(ref.c('naruto')), pain.g(ref.v('konoha')), pain.g(ref.c('konan'))],
    history: {
      category: 'war', scale: 'major', canon: ['manga'],
      when: [pain.p('Part II, after Jiraiya\'s death and Itachi\'s.', [413])],
      context: [
        pain.p('Akatsuki had captured most of the jinchūriki. Konoha had learned the secret of Pain\'s bodies from Jiraiya\'s code, but not where the real Nagato was.', [413]),
        pain.p('Naruto was on Mount Myōboku, learning sage arts from the toads who had taught Jiraiya.', [413]),
      ],
      origins: [pain.p('Pain\'s attack was the culmination of what began with Yahiko\'s death: the belief that the world needed to feel pain before it would choose peace.', [448])],
      stages: [
        pain.g({ title: 'Infiltration', text: 'Pain\'s bodies enter Konoha searching for Naruto.', order: 'confirmed' }, [413]),
        pain.g({ title: 'Kakashi falls', text: 'Kakashi dies fighting Pain.', order: 'confirmed' }, [424]),
        pain.g({ title: 'Shinra Tensei', text: 'Pain flattens the village.', order: 'confirmed' }, [review(426)]),
        pain.g({ title: 'Naruto returns', text: 'Naruto defeats the six bodies in Sage Mode.', order: 'confirmed' }, [430, review(442)]),
        pain.g({ title: 'The conversation', text: 'Naruto finds Nagato and hears his story.', order: 'confirmed' }, [445, 446]),
        pain.g({ title: 'Revival', text: 'Nagato revives Konoha\'s dead and dies.', order: 'confirmed' }, [449]),
      ],
      participants: [
        pain.g({ ref: ref.c('nagato'), role: 'initiator', note: 'Leader of Akatsuki, through the Six Paths of Pain.' }),
        pain.g({ ref: ref.c('naruto'), role: 'opponent', note: 'Defeated Pain and chose to talk to Nagato.' }),
        pain.g({ ref: ref.c('kakashi'), role: 'victim', note: 'Killed, then revived.' }),
        pain.g({ ref: ref.c('hinata'), role: 'participant', note: 'Stood between Pain and Naruto.' }, [437]),
        pain.g({ ref: ref.c('tsunade'), role: 'leader', note: 'Fifth Hokage; protected the villagers and fell into a coma.' }),
        pain.g({ ref: ref.c('konan'), role: 'supporter', note: 'Nagato\'s companion.' }),
      ],
      causes: [
        pain.g({ kind: 'direct', text: 'Akatsuki needed the Nine-Tails.', basis: 'canon' }, [413]),
        pain.g({ kind: 'ideological', text: 'Nagato believed a world that knows pain will choose peace.', basis: 'canon' }, [436]),
      ],
      consequences: [
        pain.g({ kind: 'social', text: 'Naruto, once shunned, was welcomed home as the village\'s hero.', basis: 'canon' }, [450]),
        pain.g({ kind: 'leadership', text: 'With Tsunade in a coma, Danzō was named Hokage-in-waiting.', basis: 'canon' }, [review(451)]),
        pain.g({ kind: 'long-term', text: 'Nagato\'s Rinnegan, left behind, became part of the masked man\'s plan.', basis: 'canon' }, [review(450)]),
      ],
      significance: [
        pain.p('The first time in the story that Naruto ends a war by understanding his enemy — the answer Jiraiya hoped for, and the answer Asura gave Hagoromo.', [449, 670]),
      ],
      links: [
        pain.g({ target: 'five-kage-summit', type: 'contributed-to', nature: 'political', explanation: 'Konoha\'s devastation and Danzō\'s rise shaped the summit that followed.', basis: 'canon' }, [454]),
      ],
      explore: [
        pain.g({ ref: ref.j('sage-mode'), reason: 'The power Naruto brought back from Mount Myōboku.' }),
        pain.g({ ref: ref.v('mount-myoboku'), reason: 'Where Naruto trained.' }),
      ],
      keyIdeas: [
        pain.p('Pain destroyed Konoha looking for Naruto.', [413]),
        pain.p('Naruto defeated Pain and then persuaded Nagato.', [449]),
        pain.p('Nagato revived the people he had killed.', [449]),
      ],
      checks: [
        pain.g({ skill: 'interpretation', prompt: 'How did Naruto truly end Pain\'s assault?', options: ['By convincing Nagato that peace through understanding was possible', 'By destroying Nagato\'s body', 'By sealing the Six Paths', 'By calling the other Kage for help'], answer: 0, explain: 'He defeated the six bodies, but chose to talk to Nagato. Nagato, moved, revived the dead.' }, [449]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'five-kage-summit', kind: 'event', name: 'The Five Kage Summit', nameJp: '五影会談',
    tagline: 'The leaders of the five great villages meet in the Land of Iron.',
    element: 'wind', era: 'akatsuki-hunt', gate: H.kageSummit, provenance: historyProvenance('https://naruto.fandom.com/wiki/Five_Kage_Summit'),
    chronology: { order: 940, certainty: 'established', dating: 'relative' },
    overview: [
      summit.p('After Pain\'s attack, the Kage of the five great villages met in the neutral Land of Iron to discuss Akatsuki. Danzō represented Konoha.', [454, 455]),
      summit.p('Sasuke attacked the summit to kill Danzō. At its end the masked man appeared, explained his plan to gather the tailed beasts and cast the Infinite Tsukuyomi — and when the Kage refused, declared the Fourth Shinobi World War.', [459, 467]),
    ],
    facts: [summit.g({ label: 'Where', value: 'The Land of Iron' })],
    related: [summit.g(ref.l('land-of-iron')), summit.g(ref.c('danzo-shimura')), summit.g(ref.c('gaara')), summit.g(ref.c('mifune'))],
    history: {
      category: 'political', scale: 'minor', canon: ['manga'],
      when: [summit.p('Directly after Pain\'s assault.', [453])],
      context: [summit.p('The Kage distrusted each other; several had hired Akatsuki themselves in the past.', [455])],
      stages: [
        summit.g({ title: 'The summit', text: 'The Kage meet under the samurai\'s protection.', order: 'confirmed' }, [455]),
        summit.g({ title: 'Sasuke', text: 'Sasuke attacks to reach Danzō.', order: 'confirmed' }, [459]),
        summit.g({ title: 'Declaration', text: 'The masked man declares war.', order: 'confirmed' }, [467]),
      ],
      participants: [
        summit.g({ ref: ref.c('danzo-shimura'), role: 'participant', note: 'Konoha\'s acting Hokage.' }),
        summit.g({ ref: ref.c('gaara'), role: 'participant', note: 'The Kazekage.' }),
        summit.g({ ref: ref.c('obito-uchiha'), role: 'initiator', note: 'As the masked man, declared war.' }, [599]),
      ],
      consequences: [summit.g({ kind: 'political', text: 'The five villages formed the Allied Shinobi Forces.', basis: 'canon' }, [467])],
      significance: [summit.p('The Kage arrive as rivals and leave as allies — because an enemy forces them to.', [467])],
      links: [summit.g({ target: 'fourth-shinobi-world-war', type: 'triggered', nature: 'political', explanation: 'The masked man declared the war at the summit\'s end.', basis: 'canon' }, [467])],
      keyIdeas: [summit.p('The Fourth War was declared at the Five Kage Summit.', [467])],
      checks: [
        summit.g({ skill: 'recall', prompt: 'Who declared the Fourth Shinobi World War?', options: ['The masked man calling himself Madara', 'Danzō Shimura', 'The Raikage', 'Sasuke Uchiha'], answer: 0, explain: 'After the Kage refused his plan, the masked man declared war.' }, [467]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'fourth-shinobi-world-war', kind: 'event', name: 'The Fourth Shinobi World War', nameJp: '第四次忍界大戦',
    tagline: 'The five villages fight together against the Eye of the Moon Plan.',
    element: 'sage', era: 'fourth-world-war', gate: H.warDeclared, provenance: historyProvenance('https://naruto.fandom.com/wiki/Fourth_Shinobi_World_War'),
    chronology: { order: 1010, certainty: 'established', dating: 'relative' },
    overview: [
      war.p('The war the masked man declared to complete the Eye of the Moon Plan: gather the last tailed beasts, revive the Ten-Tails, and cast an eternal genjutsu over the world from the moon.', [467]),
      war.p('For the first time, the five great villages fought under one command, the Allied Shinobi Forces. They faced an army of White Zetsu and of the dead, raised by Kabuto with the Impure World Reincarnation.', [516, review(520)]),
      war.p('The war\'s revelations reach back through every era: the masked man is Obito; the real Madara returns; the First Hokage tells the true story of the founding; and the Sage of Six Paths himself appears to Naruto and Sasuke.', [599, 620, 670]),
    ],
    facts: [war.g({ label: 'Sides', value: 'Allied Shinobi Forces against Akatsuki' }, [516])],
    related: [war.g(ref.o('allied-shinobi-forces'), [516]), war.g(ref.o('akatsuki')), war.g(ref.c('obito-uchiha'), [599]), war.g(ref.c('madara-uchiha'))],
    history: {
      category: 'war', scale: 'major', canon: ['manga', 'anime'],
      when: [war.p('Part II\'s final arc. The fighting lasts a few days.', [516])],
      context: [
        war.p('Akatsuki held seven tailed beasts. Konoha had Naruto; Kumogakure had Killer B.', [467]),
        war.p('The great villages had fought three world wars against each other. Many of their soldiers had been enemies within living memory.', [516]),
      ],
      origins: [
        war.p('The plan was Madara\'s. Obito carried it out under his name after Rin\'s death; Black Zetsu, unknown to both, steered it toward Kaguya\'s return.', [606, 681]),
      ],
      stages: [
        war.g({ title: 'Alliance', text: 'Gaara\'s speech unites the Allied Forces.', order: 'confirmed' }, [516]),
        war.g({ title: 'The dead', text: 'Kabuto\'s reanimated army; the real Madara is revived.', order: 'confirmed' }, [560]),
        war.g({ title: 'Unmasked', text: 'The masked man is revealed as Obito.', order: 'confirmed' }, [599]),
        war.g({ title: 'The Hokage', text: 'The first four Hokage are revived and join the fight.', order: 'confirmed' }, [620, review(631)]),
        war.g({ title: 'Infinite Tsukuyomi', text: 'Madara casts the genjutsu over the world.', order: 'confirmed' }, [677]),
        war.g({ title: 'Kaguya', text: 'Kaguya returns and is sealed by Team 7.', order: 'confirmed' }, [679, 691]),
      ],
      participants: [
        war.g({ ref: ref.o('allied-shinobi-forces'), role: 'participant', note: 'The five villages\' combined army.' }, [516]),
        war.g({ ref: ref.c('obito-uchiha'), role: 'initiator', note: 'The masked man; led the war.' }, [599]),
        war.g({ ref: ref.c('madara-uchiha'), role: 'initiator', note: 'Author of the plan; revived mid-war.' }),
        war.g({ ref: ref.c('naruto'), role: 'participant', note: 'The Nine-Tails\' jinchūriki at the war\'s centre.' }),
        war.g({ ref: ref.c('gaara'), role: 'leader', note: 'Commanded the Allied Forces\' Fourth Division and spoke for the alliance.' }, [516]),
        war.g({ ref: ref.c('kabuto-yakushi'), role: 'supporter', note: 'Raised the dead for Akatsuki.' }),
      ],
      causes: [
        war.g({ kind: 'direct', text: 'The Kage refused to hand over Naruto and Killer B.', basis: 'canon' }, [467]),
        war.g({ kind: 'long-term', text: 'Madara\'s plan, begun after the Valley of the End.', basis: 'canon' }, [606]),
        war.g({ kind: 'personal', text: 'Obito\'s despair after Rin\'s death.', basis: 'canon' }, [606]),
        war.g({ kind: 'circumstance', text: 'Black Zetsu\'s centuries-long manipulation.', basis: 'canon' }, [681]),
      ],
      consequences: [
        war.g({ kind: 'political', text: 'The five villages ended the war as allies, not as rival victors.', basis: 'canon' }, [699]),
        war.g({ kind: 'long-term', text: 'The tailed beasts were freed from Akatsuki.', basis: 'canon' }, [review(691)]),
        war.g({ kind: 'relationships', text: 'Obito, persuaded by Naruto, turned against Madara before dying.', basis: 'canon' }, [review(653)]),
      ],
      significance: [
        war.p('The war answers the oldest question in the story — whether villages can ever truly unite — and does so by having every era\'s dead return to account for themselves.', [516, 648]),
      ],
      links: [
        war.g({ target: 'kaguya-sealed', type: 'contributed-to', nature: 'causal', explanation: 'Madara\'s Infinite Tsukuyomi let Black Zetsu bring Kaguya back.', basis: 'canon' }, [681]),
      ],
      explore: [
        war.g({ ref: ref.o('allied-shinobi-forces'), reason: 'The first army of all five villages.' }, [516]),
        war.g({ ref: ref.j('infinite-tsukuyomi'), reason: 'The genjutsu the plan aimed for.' }),
        war.g({ ref: ref.j('summoning-impure-world-reincarnation'), reason: 'How the dead returned.' }),
      ],
      keyIdeas: [
        war.p('The five villages fought together as the Allied Shinobi Forces.', [516]),
        war.p('The masked man was Obito, carrying out Madara\'s plan.', [599]),
      ],
      checks: [
        war.g({ skill: 'comparison', prompt: 'What made the Fourth War different from the three before it?', options: ['The five great villages fought on the same side', 'It was fought only in Konoha', 'No Kage took part', 'It was fought over a border dispute'], answer: 0, explain: 'The first three wars set the villages against each other. In the fourth they formed one army.' }, [516]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'revival-of-the-hokage', kind: 'event', name: 'The Hokage Return', nameJp: '歴代火影の口寄せ',
    tagline: 'Orochimaru revives the first four Hokage — and Hashirama tells his story.',
    element: 'earth', era: 'fourth-world-war', gate: H.hokageRevived, provenance: historyProvenance('https://naruto.fandom.com/wiki/Hashirama_Senju'),
    chronology: { order: 1020, certainty: 'established', dating: 'relative' },
    overview: [
      hokage.p('During the war, Sasuke wanted to know what the village and the shinobi world really were before deciding what to do with his hatred. Orochimaru revived the first four Hokage with the Impure World Reincarnation so Sasuke could ask them.', [619, 620]),
      hokage.p('Hashirama answered with the story of his friendship with Madara and the founding of Konoha. Sasuke decided to protect the village — for now — and the Hokage joined the war.', [621, 627]),
    ],
    facts: [hokage.g({ label: 'Where', value: 'Konoha' })],
    related: [hokage.g(ref.c('hashirama-senju')), hokage.g(ref.c('tobirama-senju')), hokage.g(ref.c('hiruzen-sarutobi')), hokage.g(ref.c('minato')), hokage.g(ref.c('sasuke'))],
    history: {
      category: 'milestone', scale: 'minor', canon: ['manga'],
      when: [hokage.p('During the Fourth War, in Konoha.', [620])],
      context: [hokage.p('Sasuke had learned the truth about Itachi and questioned everything.', [619])],
      stages: [
        hokage.g({ title: 'Revival', text: 'Orochimaru revives the four Hokage.', order: 'confirmed' }, [620]),
        hokage.g({ title: 'The story', text: 'Hashirama tells of Madara and the founding.', order: 'confirmed' }, [621, 626]),
        hokage.g({ title: 'The answer', text: 'Sasuke chooses to protect Konoha.', order: 'confirmed' }, [627]),
      ],
      participants: [
        hokage.g({ ref: ref.c('orochimaru'), role: 'initiator', note: 'Performed the revival.' }),
        hokage.g({ ref: ref.c('hashirama-senju'), role: 'participant', note: 'Told the founding story.' }),
        hokage.g({ ref: ref.c('sasuke'), role: 'participant', note: 'Asked what the village was.' }),
      ],
      consequences: [hokage.g({ kind: 'relationships', text: 'Sasuke returned to the battlefield on the Allied side.', basis: 'canon' }, [627])],
      significance: [hokage.p('This is where most of the founding era\'s history reaches the reader: the Warring States, the truce and the Valley of the End are all told here.', [621, 626])],
      links: [
        hokage.g({ target: 'riverbank-friendship', type: 'related', nature: 'personal', explanation: 'Hashirama\'s account here is the source for the river story.', basis: 'canon' }, [621]),
        hokage.g({ target: 'fourth-shinobi-world-war', type: 'during', nature: 'chronological', explanation: 'Takes place during the war.', basis: 'canon' }, [620]),
      ],
      keyIdeas: [hokage.p('Hashirama told Sasuke the founding story during the Fourth War.', [621])],
      checks: [
        hokage.g({ skill: 'relationship', prompt: 'Why did Orochimaru revive the Hokage?', options: ['So Sasuke could ask them what the village really was', 'To attack Konoha again', 'To seal the Ten-Tails', 'To find Madara\'s body'], answer: 0, explain: 'Sasuke wanted answers before deciding his path.' }, [620]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'kaguya-sealed', kind: 'event', name: 'Kaguya\'s Return and Sealing', nameJp: 'カグヤ封印',
    tagline: 'The first being with chakra returns.',
    element: 'sage', era: 'fourth-world-war', gate: H.kaguyaReturns, provenance: historyProvenance('https://naruto.fandom.com/wiki/Kaguya_%C5%8Ctsutsuki'),
    chronology: { order: 1030, certainty: 'established', dating: 'relative' },
    overview: [
      kaguya.p('Madara cast the Infinite Tsukuyomi, trapping almost everyone in the world in a dream. Then Black Zetsu betrayed him: Madara\'s body became the vessel through which Kaguya Ōtsutsuki returned.', [677, 679]),
      kaguya.p('Black Zetsu revealed that it was Kaguya\'s will, and that Indra\'s and Asura\'s descendants had been manipulated for centuries to bring her back. Naruto and Sasuke, given the Sage\'s power, sealed her with Team 7\'s help.', [681, 691]),
    ],
    facts: [],
    related: [kaguya.g(ref.c('kaguya-otsutsuki'), [679]), kaguya.g(ref.c('black-zetsu')), kaguya.g(ref.o('team-7'))],
    history: {
      category: 'battle', scale: 'major', canon: ['manga'],
      when: [kaguya.p('The final hours of the Fourth War.', [677])],
      context: [
        kaguya.p('Madara had become the Ten-Tails\' jinchūriki and cast the genjutsu. Only those who had been protected — including Team 7 and Kakashi — remained awake.', [677]),
        kaguya.p('Hagoromo had given Naruto and Sasuke the yin and yang halves of his power, so that together they could seal what threatened the world.', [671]),
      ],
      origins: [kaguya.p('Black Zetsu had altered Hagoromo\'s tablet, steered Madara, and through him Obito, toward exactly this moment.', [681])],
      stages: [
        kaguya.g({ title: 'The dream', text: 'Madara casts the Infinite Tsukuyomi.', order: 'confirmed' }, [677]),
        kaguya.g({ title: 'Betrayal', text: 'Black Zetsu uses Madara to revive Kaguya.', order: 'confirmed' }, [679]),
        kaguya.g({ title: 'The truth', text: 'Black Zetsu explains its centuries of manipulation.', order: 'confirmed' }, [681]),
        kaguya.g({ title: 'The sealing', text: 'Naruto and Sasuke seal Kaguya with the Six Paths — Chibaku Tensei.', order: 'confirmed' }, [691]),
      ],
      participants: [
        kaguya.g({ ref: ref.c('kaguya-otsutsuki'), role: 'opponent', note: 'Returned through Madara.' }, [679]),
        kaguya.g({ ref: ref.c('naruto'), role: 'participant', note: 'Carried Asura\'s chakra and the Sage\'s yang power.' }),
        kaguya.g({ ref: ref.c('sasuke'), role: 'participant', note: 'Carried Indra\'s chakra and the Sage\'s yin power.' }),
        kaguya.g({ ref: ref.c('sakura'), role: 'participant', note: 'Fought alongside them.' }),
        kaguya.g({ ref: ref.c('kakashi'), role: 'participant', note: 'Fought alongside them.' }),
        kaguya.g({ ref: ref.c('black-zetsu'), role: 'initiator', note: 'Kaguya\'s will; engineered her return.' }, [681]),
      ],
      causes: [kaguya.g({ kind: 'long-term', text: 'Black Zetsu\'s manipulation since the age of the Sage.', basis: 'canon' }, [681])],
      consequences: [
        kaguya.g({ kind: 'long-term', text: 'Kaguya was sealed again; the tailed beasts were freed.', basis: 'canon' }, [691]),
        kaguya.g({ kind: 'relationships', text: 'With the common enemy gone, Sasuke revealed his own plan: to kill the Kage and rule as the shinobi world\'s single villain.', basis: 'canon' }, [692]),
      ],
      significance: [kaguya.p('The story closes its oldest loop: the mother whose war began the shinobi world is sealed again by the reincarnations of her grandsons.', [691])],
      links: [
        kaguya.g({ target: 'final-valley', type: 'preceded', nature: 'chronological', explanation: 'With Kaguya sealed, Naruto and Sasuke fight each other.', basis: 'canon' }, [692, 693]),
      ],
      explore: [kaguya.g({ ref: ref.c('black-zetsu'), reason: 'The will behind centuries of history.' }, [681])],
      keyIdeas: [
        kaguya.p('Black Zetsu used Madara to revive Kaguya.', [679]),
        kaguya.p('Naruto and Sasuke sealed her with Team 7.', [691]),
      ],
      checks: [
        kaguya.g({ skill: 'causal', prompt: 'Who brought Kaguya back?', options: ['Black Zetsu, using Madara as her vessel', 'Obito, using the Rinnegan', 'Kabuto, with the Impure World Reincarnation', 'Hagoromo\'s chakra'], answer: 0, explain: 'Black Zetsu was Kaguya\'s will. It betrayed Madara the moment the Infinite Tsukuyomi was cast.' }, [679]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'final-valley', kind: 'event', name: 'The Final Battle at the Valley of the End', nameJp: '終末の谷の決闘',
    tagline: 'Naruto and Sasuke meet at the valley one last time.',
    element: 'lightning', era: 'fourth-world-war', gate: H.finalValley, provenance: historyProvenance('https://naruto.fandom.com/wiki/Valley_of_the_End'),
    chronology: { order: 1040, certainty: 'established', dating: 'relative' },
    overview: [
      valley.p('After Kaguya\'s sealing, Sasuke told Naruto his plan: kill the Kage and become the target of the world\'s hatred, uniting it against him. Naruto refused to let him.', [692, 693]),
      valley.p('They fought at the Valley of the End until neither could stand; each lost an arm. Sasuke admitted defeat. Together they released the Infinite Tsukuyomi.', [698, 699]),
    ],
    facts: [],
    related: [valley.g(ref.c('naruto')), valley.g(ref.c('sasuke')), valley.g(ref.l('valley-of-the-end'))],
    history: {
      category: 'turning-point', scale: 'major', canon: ['manga'],
      when: [valley.p('Immediately after Kaguya\'s sealing, before the Infinite Tsukuyomi was released.', [693])],
      context: [valley.p('Naruto carried Asura\'s chakra and Sasuke Indra\'s. Every pair before them had ended this fight with one side defeated and unreconciled.', [670])],
      origins: [
        valley.p('Sasuke had come back to fight in the war after hearing the Hokage\'s story, but his conclusion was his own: the system of villages would only hold if one person took all of the world\'s hatred on himself. He would kill the five Kage and become that person.', [627, 692]),
        valley.p('Naruto\'s answer, built over the whole story, was that the burden should be shared. He had promised to bring Sasuke back, and he would not let him go a second time.', [693]),
      ],
      stages: [
        valley.g({ title: 'Sasuke\'s plan', text: 'Sasuke reveals he will kill the Kage.', order: 'confirmed' }, [692]),
        valley.g({ title: 'The fight', text: 'The two fight at the valley.', order: 'confirmed' }, [693, 697]),
        valley.g({ title: 'Reconciliation', text: 'Sasuke admits defeat; they release the genjutsu.', order: 'confirmed' }, [699]),
      ],
      participants: [
        valley.g({ ref: ref.c('naruto'), role: 'participant', note: 'Refused to let Sasuke carry the world\'s hatred alone.' }),
        valley.g({ ref: ref.c('sasuke'), role: 'opponent', note: 'Wanted to unite the world against himself.' }),
      ],
      causes: [valley.g({ kind: 'ideological', text: 'Sasuke\'s belief that peace needs a single figure everyone hates, against Naruto\'s belief in shared burden.', basis: 'canon' }, [692])],
      consequences: [
        valley.g({ kind: 'relationships', text: 'The Indra–Asura cycle ended in reconciliation for the first time.', basis: 'interpretation' }, [699]),
        valley.g({ kind: 'long-term', text: 'The Infinite Tsukuyomi was released and the war ended.', basis: 'canon' }, [699]),
      ],
      significance: [valley.p('The story\'s ending is a reconciliation at the place built by its first great broken friendship.', [699])],
      links: [
        valley.g({ target: 'seventh-hokage', type: 'preceded', nature: 'chronological', explanation: 'The epilogue follows years later.', basis: 'canon' }, [700]),
      ],
      keyIdeas: [valley.p('Naruto and Sasuke ended Indra and Asura\'s cycle with reconciliation.', [699])],
      checks: [
        valley.g({ skill: 'comparison', prompt: 'How does this battle differ from Hashirama and Madara\'s?', options: ['It ends in reconciliation rather than one side\'s defeat and betrayal', 'It was fought somewhere else', 'The Nine-Tails fought against Naruto', 'Neither side was hurt'], answer: 0, explain: 'Hashirama killed Madara (or so it seemed). Naruto and Sasuke end their fight as friends.' }, [699]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'seventh-hokage', kind: 'event', name: 'The Seventh Hokage', nameJp: '七代目火影',
    tagline: 'Years later, Naruto leads Konoha.',
    element: 'neutral', era: 'after-the-war', gate: H.epilogue, provenance: historyProvenance(),
    chronology: { order: 1110, certainty: 'established', dating: 'approximate', note: 'Some years after the war' },
    overview: [
      epilogue.p('The final chapter jumps forward. Naruto is Konoha\'s Seventh Hokage, his face carved on the monument; the children of Naruto\'s generation are entering the Academy.', [700]),
    ],
    facts: [],
    related: [epilogue.g(ref.c('naruto')), epilogue.g(ref.v('konoha'))],
    history: {
      category: 'milestone', scale: 'minor', canon: ['manga'],
      when: [epilogue.p('Some years after the war; the manga does not give an exact gap.', [700])],
      participants: [epilogue.g({ ref: ref.c('naruto'), role: 'leader', note: 'Seventh Hokage.' })],
      consequences: [epilogue.g({ kind: 'leadership', text: 'A generation that grew up in war now leads in peace.', basis: 'interpretation' }, [700])],
      significance: [epilogue.p('Naruto\'s childhood dream — to be Hokage so that the village would acknowledge him — becomes the end of the story.', [1, 700])],
      keyIdeas: [epilogue.p('Naruto became the Seventh Hokage.', [700])],
    },
  },
];
