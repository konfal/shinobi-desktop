import type { ArchiveEntry } from '../types.ts';

import { at, databook, H, historyProvenance, novel, ref, review } from './kit.ts';

/** Events of the Second and Third Shinobi World Wars. */

const orphans = at(H.ameOrphans);
const war = at(H.kakashiGaiden);
const kannabi = at(H.kakashiGaiden);
const rin = at(H.rinDeath);
const yahiko = at(H.akatsukiFounding);

export const warEvents: ArchiveEntry[] = [
  /* ------------------------------------------------------------------ */
  {
    id: 'jiraiya-and-the-orphans', kind: 'event', name: 'Jiraiya and the Rain Orphans', nameJp: '自来也と雨隠れの孤児',
    tagline: 'A Sannin stays behind in a ruined country to teach three war orphans.',
    element: 'water', era: 'second-world-war', gate: H.ameOrphans, provenance: historyProvenance('https://naruto.fandom.com/wiki/Nagato'),
    chronology: { order: 510, certainty: 'established', dating: 'within-period', note: 'At the end of the Second Shinobi World War' },
    overview: [
      orphans.p('In the Second Shinobi World War, Konoha\'s Sannin fought Hanzō of the Salamander in Amegakure and were the only Konoha shinobi to survive him. Hanzō spared them and gave them the title they would carry for life: the Legendary Sannin.', [369, 372]),
      orphans.p('Afterwards three orphans approached them — Yahiko, Konan and Nagato — asking for food and to be taught. Orochimaru suggested killing them to spare them suffering. Jiraiya, ashamed of what the war had done to the country, stayed behind to look after them.', [372]),
      orphans.p('When Nagato used a strange power with ringed eyes to protect his friends, Jiraiya recognised the Rinnegan of the legendary Sage and began teaching all three to fight. He trained them for three years, then left believing they would change their country.', [373, 375]),
    ],
    facts: [orphans.g({ label: 'Where', value: 'Amegakure, the Village Hidden by Rain' })],
    related: [orphans.g(ref.c('jiraiya')), orphans.g(ref.c('nagato')), orphans.g(ref.c('yahiko')), orphans.g(ref.c('konan')), orphans.g(ref.o('sannin'))],
    history: {
      category: 'milestone', scale: 'major', canon: ['manga'],
      when: [orphans.p('Late in the Second Shinobi World War. Jiraiya was a young man; the orphans were small children.', [372])],
      context: [
        orphans.p('Amegakure was a small country between great ones, and their armies fought across it. Its people, not its leaders, paid the cost.', [372]),
        orphans.p('Nagato\'s parents had been killed by two Konoha shinobi who broke into their house looking for food. Grief woke his Rinnegan for the first time; the two shinobi died.', [436]),
      ],
      origins: [orphans.p('Yahiko and Konan, also orphans, found Nagato starving and took him in. Yahiko dreamed of ruling the country one day and ending its wars.', [445])],
      stages: [
        orphans.g({ title: 'The title', text: 'Hanzō names the three survivors the Sannin.', order: 'confirmed' }, [369]),
        orphans.g({ title: 'The orphans', text: 'Jiraiya decides to stay and care for Yahiko, Konan and Nagato.', order: 'confirmed' }, [372]),
        orphans.g({ title: 'The Rinnegan', text: 'Nagato kills an Iwa shinobi to protect his friends; Jiraiya begins teaching them ninjutsu.', order: 'confirmed' }, [373]),
        orphans.g({ title: 'Parting', text: 'After three years Jiraiya leaves them to make their own way.', order: 'confirmed' }, [375]),
      ],
      participants: [
        orphans.g({ ref: ref.c('jiraiya'), role: 'leader', note: 'Their teacher; came to believe Nagato might be a prophesied saviour.' }, [376]),
        orphans.g({ ref: ref.c('nagato'), role: 'participant', note: 'A war orphan; bearer of the Rinnegan.' }, [373]),
        orphans.g({ ref: ref.c('yahiko'), role: 'participant', note: 'The group\'s leader in spirit.' }, [372]),
        orphans.g({ ref: ref.c('konan'), role: 'participant', note: 'The third orphan.' }),
        orphans.g({ ref: ref.c('hanzo'), role: 'opponent', note: 'Amegakure\'s leader; named the Sannin.' }),
        orphans.g({ ref: ref.c('orochimaru'), role: 'witness', note: 'Offered to kill the orphans out of mercy.' }),
      ],
      causes: [
        orphans.g({ kind: 'circumstance', text: 'The war left Amegakure\'s children starving and alone.', basis: 'canon' }, [372]),
        orphans.g({ kind: 'personal', text: 'Jiraiya\'s guilt over his own part in the war.', basis: 'canon' }, [372]),
      ],
      consequences: [
        orphans.g({ kind: 'long-term', text: 'The three founded Akatsuki to bring peace to their country.', basis: 'canon' }, [446]),
        orphans.g({ kind: 'relationships', text: 'Jiraiya\'s two students in this era, Nagato and later Minato, end up on opposite sides of the story\'s central conflict.', basis: 'interpretation' }, [372, 440]),
      ],
      significance: [
        orphans.p('The great villages\' wars made Pain. The story is explicit that Nagato\'s hatred began with Konoha shinobi in his own home, and that Jiraiya\'s kindness was the other half of who he became.', [436, 446]),
      ],
      links: [
        orphans.g({ target: 'betrayal-of-yahiko', type: 'preceded', nature: 'chronological', explanation: 'The orphans Jiraiya trained founded Akatsuki; Yahiko\'s death came years later.', basis: 'canon' }, [446]),
        orphans.g({ target: 'jiraiya-last-mission', type: 'related', nature: 'personal', explanation: 'Jiraiya returns to Amegakure decades later and discovers that Pain is his former student.', basis: 'canon' }, [383]),
      ],
      explore: [
        orphans.g({ ref: ref.o('sannin'), reason: 'The title Hanzō gave.' }),
        orphans.g({ ref: ref.v('amegakure'), reason: 'The country the wars were fought across.' }),
        orphans.g({ ref: ref.o('ame-orphans'), reason: 'The three as a group.' }),
      ],
      keyIdeas: [
        orphans.p('Hanzō named Jiraiya, Tsunade and Orochimaru the Sannin.', [369]),
        orphans.p('Jiraiya trained three Ame war orphans, including Nagato.', [372]),
      ],
      checks: [
        orphans.g({ skill: 'causal', prompt: 'Why did Jiraiya stay in Amegakure?', options: ['He felt guilty about the war, and pitied the orphans', 'Hanzō ordered him to', 'He was searching for the Rinnegan', 'He had been wounded and could not travel'], answer: 0, explain: 'Jiraiya was ashamed of his part in a war that had left children like these starving. He only began teaching them to fight after seeing Nagato\'s eyes.' }, [372, 373]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'third-war', kind: 'event', name: 'Third Shinobi World War', nameJp: '第三次忍界大戦',
    tagline: 'A war that left a generation of children marked.',
    element: 'wind', era: 'third-world-war', gate: H.kakashiGaiden, provenance: historyProvenance('https://naruto.fandom.com/wiki/Third_Shinobi_World_War'),
    chronology: { order: 610, certainty: 'approximate', dating: 'approximate', note: 'Ended some years before Naruto was born' },
    overview: [
      war.p('A large-scale conflict between the great nations, fought years before the main story. Its battlefields shaped many shinobi who would later play central roles.'),
      war.p('Konoha\'s main front was against Iwagakure, fought across the small Land of Grass, which Iwa used as a route toward the Land of Fire\'s border. Young shinobi were sent to the front: Kakashi Hatake was a jōnin at an age when Naruto would still be in the Academy.', [239, 241]),
      war.p('It was the war of the "Yellow Flash", Minato Namikaze, whose speed made him a legend on the battlefield and later Fourth Hokage.', [239, 244]),
    ],
    facts: [war.g({ label: 'Chronology', value: 'Established · exact years uncertain' })],
    related: [war.g(ref.v('iwagakure')), war.g(ref.v('kusagakure')), war.g(ref.c('minato')), war.g(ref.o('team-minato'))],
    history: {
      category: 'war', scale: 'major', canon: ['manga', 'novel', 'databook'],
      when: [
        war.p('It ended some years before the Nine-Tails attack, so a little more than a decade before Part I. The story gives no start date or length.', [239]),
      ],
      context: [
        war.p('Hiruzen Sarutobi had led Konoha for decades. The village had the Sannin and a new generation of prodigies; it also had Danzō\'s Root working in the shadows.', [239, 481]),
        war.u('Supplementary material describes a slow collapse of the great nations\' authority, with border skirmishes spreading into all-out war. The manga itself shows the war, not its outbreak.', [databook('Second Fanbook: The Shinobi World War Secret Files', 'Background on the war\'s outbreak; not shown in the manga.')]),
      ],
      origins: [war.p('The manga does not explain how this war started, and this timeline does not invent an explanation. What it shows is the war already underway, through Team Minato\'s missions.', [239])],
      stages: [
        war.g({ title: 'Iwa front', text: 'Konoha and Iwagakure fight across the Land of Grass.', order: 'confirmed' }, [241]),
        war.g({ title: 'Kannabi Bridge', text: 'Team Minato destroys the bridge carrying Iwa\'s supplies; Obito is lost.', order: 'confirmed' }, [244]),
        war.g({ title: 'Rin\'s death', text: 'Kirigakure turns Rin into a weapon; she dies by Kakashi\'s hand.', order: 'inferred' }, [606, 629]),
        war.u({ title: 'Armistice', text: 'The war ends in an armistice between Konoha and Iwagakure.', order: 'inferred' as const }, [novel('Itachi Shinden: Book of Bright Light', 'The armistice and its terms are described in the novel, not the manga.')]),
      ],
      participants: [
        war.g({ ref: ref.v('konoha'), role: 'participant', note: 'Fought Iwagakure on its main front.' }),
        war.g({ ref: ref.v('iwagakure'), role: 'opponent', note: 'Konoha\'s main enemy on the Grass front.' }),
        war.g({ ref: ref.c('minato'), role: 'leader', note: 'The "Yellow Flash"; later Fourth Hokage.' }, [244]),
        war.g({ ref: ref.c('kakashi'), role: 'participant', note: 'A child jōnin.' }),
        war.g({ ref: ref.v('kirigakure'), role: 'opponent', note: 'Sealed the Three-Tails into Rin to strike at Konoha.' }, [629]),
      ],
      causes: [
        war.g({ kind: 'circumstance', text: 'The manga does not state the war\'s causes. Supplementary material attributes it to the great nations\' weakening authority and spreading border clashes.', basis: 'disputed' }, [239]),
      ],
      consequences: [
        war.g({ kind: 'leadership', text: 'Minato became Fourth Hokage after the war.', basis: 'canon' }, [440]),
        war.g({ kind: 'generations', text: 'Its child soldiers — Kakashi, Guy, Itachi as a small boy — carried it into Part I. Itachi\'s fear of war is a reason he chose peace at any cost later.', basis: 'canon' }, [401]),
        war.g({ kind: 'long-term', text: 'Obito\'s "death" and Rin\'s murder set him on the path to the Fourth War.', basis: 'canon' }, [606]),
        war.u({ kind: 'political' as const, text: 'Hiruzen ended the war without demanding reparations from Iwa, and stepped down; the decision angered the village\'s hawks.', basis: 'canon' as const }, [novel('Itachi Shinden: Book of Bright Light', 'Hiruzen\'s reconciliation policy and resignation.')]),
      ],
      significance: [
        war.p('This is the war that made the adults of Naruto\'s world. Kakashi\'s guilt, Obito\'s turn, Akatsuki\'s darkening and Itachi\'s horror of war all trace back to it.', [244, 446, 606]),
      ],
      links: [
        war.g({ target: 'nine-tails-attack', type: 'contributed-to', nature: 'causal', explanation: 'The war produced the man behind the Nine-Tails attack: Obito, saved by Madara and broken by Rin\'s death.', basis: 'canon' }, [606]),
        war.g({ target: 'uchiha-downfall', type: 'contributed-to', nature: 'personal', explanation: 'Itachi saw the war as a small child; his determination to avoid another drove his choice the night of the massacre.', basis: 'canon' }, [590]),
      ],
      explore: [
        war.g({ ref: ref.c('minato'), reason: 'How the war made him Hokage.' }, [244]),
        war.g({ ref: ref.v('iwagakure'), reason: 'Konoha\'s enemy on the main front.' }),
        war.g({ ref: ref.c('sakumo-hatake'), reason: 'Kakashi\'s father — whose disgrace shaped Kakashi\'s rule-following.' }, [241]),
      ],
      keyIdeas: [
        war.p('Konoha\'s main enemy in the Third War was Iwagakure.', [241]),
        war.p('Child soldiers fought it — and became Part I\'s adults.', [239]),
        war.p('Its hidden outcome was Obito\'s turn to Madara\'s plan.', [606]),
      ],
      checks: [
        war.g({ skill: 'interpretation', prompt: 'Why does this timeline not give a cause for the Third War?', options: ['The manga never explains how it started, and only supplementary material offers one', 'It was caused by the Nine-Tails attack', 'All sources agree it was caused by Kumogakure', 'The cause is hidden behind a spoiler gate'], answer: 0, explain: 'The manga shows the war already underway. Supplementary material describes border clashes escalating, but that account is labelled as supplementary here rather than presented as manga canon.' }, [239]),
        war.g({ skill: 'causal', prompt: 'Which later catastrophe has its roots in the Third War?', options: ['The Fourth Shinobi World War', 'The founding of Konoha', 'The First Kage Summit', 'The death of Tobirama'], answer: 0, explain: 'Obito, believed dead at Kannabi Bridge, was saved by Madara. Rin\'s death in the same war turned him toward the plan that became the Fourth War.' }, [606]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'kannabi-bridge', kind: 'event', name: 'The Kannabi Bridge Mission', nameJp: '神無毘橋の戦い',
    tagline: 'Team Minato\'s mission behind enemy lines.',
    element: 'wind', era: 'third-world-war', gate: H.kakashiGaiden, provenance: historyProvenance('https://naruto.fandom.com/wiki/Kakashi_Gaiden'),
    chronology: { order: 620, certainty: 'established', dating: 'within-period', note: 'During the Third Shinobi World War' },
    overview: [
      kannabi.p('Team Minato was sent to destroy the Kannabi Bridge, which Iwagakure used to supply its forces. Minato was called to the front line, leaving the newly promoted Kakashi in command of Obito and Rin.', [239, 240]),
      kannabi.p('When Iwa shinobi captured Rin, Kakashi wanted to finish the mission first. Obito refused — "those who abandon their friends are worse than trash" — and went after her alone. Kakashi followed him.', [241]),
      kannabi.p('Obito awakened his Sharingan in the rescue. As they escaped a collapsing cave, he pushed Kakashi out of the way of falling rock and was crushed. Dying, he had Rin transplant his left Sharingan into Kakashi\'s ruined eye. Minato arrived in time to save Kakashi and Rin; the bridge was destroyed.', [242, 243, 244]),
    ],
    facts: [kannabi.g({ label: 'Mission', value: 'Destroy the Kannabi Bridge behind Iwa lines' })],
    related: [kannabi.g(ref.o('team-minato')), kannabi.g(ref.c('kakashi')), kannabi.g(ref.c('obito-uchiha')), kannabi.g(ref.c('rin-nohara'))],
    history: {
      category: 'battle', scale: 'major', canon: ['manga', 'anime'],
      when: [kannabi.p('During the Third Shinobi World War, on the day Kakashi became a jōnin. The war turned in Konoha\'s favour after the bridge was destroyed.', [239, 244])],
      context: [
        kannabi.p('Kakashi lived by the rules because of his father. Sakumo Hatake, the "White Fang", had abandoned a mission to save his comrades; he was condemned for it, and took his own life. Kakashi drew the lesson that the mission comes first.', [241]),
        kannabi.p('Obito was the opposite: unpromising, late, loud, and devoted to his friends — and to Rin, whom he loved.', [239]),
      ],
      origins: [kannabi.p('The two boys\' argument about whether to save Rin is, underneath, an argument about Kakashi\'s father. Obito\'s answer — that Sakumo was a hero — is what changes Kakashi.', [241])],
      stages: [
        kannabi.g({ title: 'Split up', text: 'Minato leaves for the front; Kakashi leads.', order: 'confirmed' }, [240]),
        kannabi.g({ title: 'Rin taken', text: 'Iwa captures Rin; Obito goes after her alone.', order: 'confirmed' }, [241]),
        kannabi.g({ title: 'Kakashi returns', text: 'Kakashi saves Obito and loses his left eye; Obito\'s Sharingan awakens.', order: 'confirmed' }, [242]),
        kannabi.g({ title: 'The cave', text: 'Obito is crushed saving Kakashi and gives him his Sharingan.', order: 'confirmed' }, [243]),
        kannabi.g({ title: 'The bridge', text: 'Minato saves Kakashi and Rin; the bridge is destroyed.', order: 'confirmed' }, [244]),
      ],
      participants: [
        kannabi.g({ ref: ref.c('kakashi'), role: 'leader', note: 'Newly made jōnin; leads the squad and receives Obito\'s eye.' }, [243]),
        kannabi.g({ ref: ref.c('obito-uchiha'), role: 'participant', note: 'Insists on saving Rin; crushed in the collapsing cave.' }, [243]),
        kannabi.g({ ref: ref.c('rin-nohara'), role: 'victim', note: 'Captured by Iwa; performs the eye transplant.' }, [243]),
        kannabi.g({ ref: ref.c('minato'), role: 'leader', note: 'Their teacher; arrives at the end.' }),
      ],
      causes: [
        kannabi.g({ kind: 'direct', text: 'Rin\'s capture forced the team to choose between the mission and a comrade.', basis: 'canon' }, [241]),
        kannabi.g({ kind: 'personal', text: 'Kakashi\'s fear of repeating his father\'s disgrace; Obito\'s loyalty to Rin.', basis: 'canon' }, [241]),
      ],
      consequences: [
        kannabi.g({ kind: 'relationships', text: 'Kakashi adopted Obito\'s creed and later taught it to Team 7.', basis: 'canon' }, [244]),
        kannabi.g({ kind: 'military', text: 'Kakashi gained the Sharingan that made him famous as the "Copy Ninja".', basis: 'canon' }, [243]),
        kannabi.g({ kind: 'long-term', text: 'Obito survived, rescued by Madara — a fact no one in Konoha knew for decades.', basis: 'canon' }, [599]),
      ],
      significance: [
        kannabi.p('The line Kakashi repeats to Team 7 in their first test — that those who abandon their comrades are worse than trash — comes from here. The origin of Naruto\'s generation\'s values is a dead boy\'s words.', [244]),
      ],
      links: [
        kannabi.g({ target: 'third-war', type: 'during', nature: 'chronological', explanation: 'A mission behind Iwa lines during the Third War.', basis: 'canon' }, [239]),
        kannabi.g({ target: 'death-of-rin', type: 'preceded', nature: 'personal', explanation: 'Kakashi promised the dying Obito he would protect Rin — the promise that her death broke.', basis: 'canon' }, [244, 606]),
      ],
      explore: [
        kannabi.g({ ref: ref.c('sakumo-hatake'), reason: 'The father behind Kakashi\'s rule-following.' }, [241]),
        kannabi.g({ ref: ref.j('sharingan'), reason: 'The eye Kakashi carried from this day on.' }),
      ],
      keyIdeas: [
        kannabi.p('Obito chose to save Rin over the mission; Kakashi followed him.', [241]),
        kannabi.p('Obito gave Kakashi his Sharingan before he was believed to die.', [243]),
        kannabi.p('Kakashi\'s creed for Team 7 comes from Obito.', [244]),
      ],
      checks: [
        kannabi.g({ skill: 'causal', prompt: 'Why did Kakashi first refuse to rescue Rin?', options: ['His father had been disgraced for abandoning a mission to save comrades', 'Minato had ordered him to finish the bridge first', 'He did not think Rin was in danger', 'Obito had already gone to save her'], answer: 0, explain: 'Sakumo Hatake put his comrades before a mission and was condemned for it. Kakashi had decided rules mattered most — until Obito changed his mind.' }, [241]),
        kannabi.g({ skill: 'relationship', prompt: 'How is this mission connected to Team 7?', options: ['Kakashi teaches Team 7 the words Obito said to him here', 'Team 7 rebuilds the bridge in Part I', 'Rin later becomes Team 7\'s medic', 'Obito was Team 7\'s first teacher'], answer: 0, explain: 'Kakashi tells his genin that those who abandon their comrades are worse than trash — Obito\'s words at Kannabi.' }, [244]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'death-of-rin', kind: 'event', name: 'The Death of Rin Nohara', nameJp: 'のはらリンの死',
    tagline: 'The death Kakashi could not prevent, and the one that turned Obito.',
    element: 'sharingan', era: 'third-world-war', gate: H.rinDeath, provenance: historyProvenance('https://naruto.fandom.com/wiki/Rin_Nohara'),
    chronology: { order: 630, certainty: 'established', dating: 'within-period', note: 'During the Third War, after Kannabi Bridge' },
    overview: [
      rin.p('Not long after Kannabi Bridge, Kirigakure captured Rin and sealed the Three-Tails inside her, intending to release it once she was back in Konoha. Rin understood the plan. Rather than become a weapon against her village, she threw herself in front of Kakashi\'s Chidori.', [604, 605, 629]),
      rin.p('Obito arrived at that exact moment. He had survived the cave, been saved and rebuilt by the aged Madara Uchiha, and escaped to come back to his friends. He saw only Kakashi\'s hand through Rin\'s chest.', [603, 604]),
      rin.p('Both his Sharingan and the one he had given Kakashi awakened into the Mangekyō. Obito slaughtered the Kiri shinobi, then returned to Madara and accepted his plan for a world where no one needed to die.', [605, 606]),
    ],
    facts: [rin.g({ label: 'Revealed', value: 'Through Obito\'s memories, during the Fourth War' })],
    related: [rin.g(ref.c('rin-nohara')), rin.g(ref.c('obito-uchiha')), rin.g(ref.c('kakashi')), rin.g(ref.c('madara-uchiha'))],
    history: {
      category: 'turning-point', scale: 'major', canon: ['manga'],
      when: [rin.p('During the Third War, some time after the Kannabi Bridge mission, while Minato was away.', [604])],
      context: [
        rin.p('Kakashi had promised Obito he would protect Rin. Obito, rescued by Madara, had spent his recovery underground with Madara and the Zetsu, dismissing Madara\'s talk about the world\'s cruelty and determined to go home.', [244, 603]),
        rin.p('Madara needed Obito to carry out his plan, and later chapters make clear he arranged for Obito to see this.', [606]),
      ],
      origins: [
        rin.p('Madara had saved Obito from the rubble at Kannabi and rebuilt his crushed body with cells from Hashirama. While Obito recovered, Madara told him the world was a hell that could only be escaped through his plan; Obito did not listen and wanted only to go home.', [601, 603]),
        rin.p('Kirigakure, meanwhile, had taken Rin and made her the Three-Tails\' jinchūriki, meaning to release it inside Konoha. Kakashi rescued her, and was cornered by Kiri shinobi on the way back.', [604, 629]),
      ],
      stages: [
        rin.g({ title: 'Captured', text: 'Kirigakure seals the Three-Tails into Rin to unleash it in Konoha.', order: 'confirmed' }, [629]),
        rin.g({ title: 'The choice', text: 'Rin dies on Kakashi\'s Chidori rather than become the weapon.', order: 'confirmed' }, [604, 629]),
        rin.g({ title: 'Witness', text: 'Obito arrives as it happens; his Mangekyō awakens and he kills the Kiri ninja.', order: 'confirmed' }, [605, 606]),
        rin.g({ title: 'The pact', text: 'Obito returns to Madara and takes up the Eye of the Moon Plan.', order: 'confirmed' }, [606]),
      ],
      participants: [
        rin.g({ ref: ref.c('rin-nohara'), role: 'victim', note: 'Chose death over being used against Konoha.' }),
        rin.g({ ref: ref.c('kakashi'), role: 'participant', note: 'His attack killed her; he never forgave himself.' }),
        rin.g({ ref: ref.c('obito-uchiha'), role: 'witness', note: 'Saw her die and turned to Madara\'s plan.' }),
        rin.g({ ref: ref.c('madara-uchiha'), role: 'initiator', note: 'Saved Obito and, the story implies, steered him to this moment.' }),
        rin.g({ ref: ref.v('kirigakure'), role: 'opponent', note: 'Turned Rin into a jinchūriki to strike Konoha.' }),
      ],
      causes: [
        rin.g({ kind: 'direct', text: 'Kirigakure made Rin a jinchūriki to destroy Konoha from inside.', basis: 'canon' }, [629]),
        rin.g({ kind: 'personal', text: 'Rin\'s refusal to be used against her village.', basis: 'canon' }, [629]),
        rin.g({ kind: 'circumstance', text: 'Madara\'s plan needed Obito to despair of the world.', basis: 'inference' }, [606]),
      ],
      consequences: [
        rin.g({ kind: 'long-term', text: 'Obito became Madara\'s successor, acting under Madara\'s name. Everything Akatsuki did under the masked man follows from here.', basis: 'canon' }, [606, 607]),
        rin.g({ kind: 'relationships', text: 'Kakashi carried her death as a personal failure for the rest of his life.', basis: 'canon' }, [599]),
        rin.g({ kind: 'military', text: 'Both Obito\'s and Kakashi\'s eyes gained the Mangekyō — the source of Kamui.', basis: 'canon' }, [606]),
      ],
      significance: [
        rin.p('For the Fourth War, this is the decisive event. Obito\'s plan to erase reality in a dream begins with a single sight he could not bear — and with a man who arranged for him to see it.', [606]),
      ],
      links: [
        rin.g({ target: 'third-war', type: 'during', nature: 'chronological', explanation: 'A Kirigakure operation during the Third War.', basis: 'canon' }, [629]),
        rin.g({ target: 'nine-tails-attack', type: 'caused', nature: 'causal', explanation: 'Obito, now serving Madara\'s plan, unleashed the Nine-Tails on Konoha years later.', basis: 'canon' }, [606, 503]),
        rin.g({ target: 'fourth-shinobi-world-war', type: 'contributed-to', nature: 'causal', explanation: 'Obito\'s despair here is the root of the war he would declare.', basis: 'canon' }, [606]),
      ],
      explore: [
        rin.g({ ref: ref.j('kamui'), reason: 'The Mangekyō power both Obito and Kakashi gained that day.' }),
        rin.g({ ref: ref.c('obito-uchiha'), reason: 'What he became.' }),
      ],
      keyIdeas: [
        rin.p('Kiri made Rin a jinchūriki; she chose to die rather than be used.', [629]),
        rin.p('Obito saw Kakashi kill her and turned to Madara\'s plan.', [606]),
      ],
      checks: [
        rin.g({ skill: 'causal', prompt: 'Why did Rin step into Kakashi\'s attack?', options: ['Kirigakure had sealed the Three-Tails in her to destroy Konoha', 'She was under Madara\'s genjutsu', 'She was trying to save Obito', 'It was an accident during a training match'], answer: 0, explain: 'Kiri planned to unleash the Three-Tails inside Konoha. Rin chose to die before that could happen.' }, [629]),
        rin.g({ skill: 'interpretation', prompt: 'Why is Rin\'s death treated as the origin of the Fourth War?', options: ['It turned Obito, who later declared the war under Madara\'s name', 'It began the conflict with Kirigakure', 'It made Kakashi leave Konoha', 'It ended the Third War'], answer: 0, explain: 'Obito returned to Madara and took on his plan. As the masked man, he led Akatsuki and declared the Fourth War.' }, [606]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'betrayal-of-yahiko', kind: 'event', name: 'Yahiko\'s Death and the New Akatsuki', nameJp: '弥彦の死',
    tagline: 'A peace movement is betrayed — and becomes the organisation the world fears.',
    element: 'water', era: 'third-world-war', gate: H.akatsukiFounding, provenance: historyProvenance('https://naruto.fandom.com/wiki/Akatsuki'),
    chronology: { order: 640, certainty: 'approximate', dating: 'within-period', note: 'During the Third War' },
    overview: [
      yahiko.p('Yahiko, Nagato and Konan founded Akatsuki in Amegakure as a movement to end their country\'s wars through dialogue. It grew popular — popular enough that Hanzō, Amegakure\'s leader, saw it as a threat.', [446]),
      yahiko.p('Hanzō invited them to negotiate, then ambushed them with the help of Danzō Shimura of Konoha. Holding Konan hostage, he ordered Nagato to kill Yahiko. Yahiko threw himself onto Nagato\'s kunai instead, telling Nagato with his last words that he would be the one to change the world.', [446]),
      yahiko.p('Nagato summoned the Demonic Statue of the Outer Path and slaughtered the attackers; Hanzō escaped. Nagato took the name "Pain" and remade Akatsuki into an organisation that would bring peace by making the world feel pain.', [447, 448]),
    ],
    facts: [yahiko.g({ label: 'Where', value: 'Amegakure' })],
    related: [yahiko.g(ref.o('akatsuki')), yahiko.g(ref.c('yahiko')), yahiko.g(ref.c('nagato')), yahiko.g(ref.c('hanzo')), yahiko.g(ref.c('danzo-shimura'))],
    history: {
      category: 'organization', scale: 'major', canon: ['manga', 'anime'],
      when: [yahiko.p('During the Third Shinobi World War, years after Jiraiya left the orphans.', [446])],
      context: [
        yahiko.p('Amegakure was still a battleground for the great nations. Akatsuki began as a peaceful group calling for an end to it, and attracted many followers.', [446]),
        yahiko.p('Danzō, still hungry to become Hokage, had struck a deal with Hanzō: Root\'s help against Akatsuki in exchange for support for his ambitions.', [446, 447]),
      ],
      origins: [
        yahiko.p('A masked man claiming to be Madara Uchiha had already approached the group, offering to help Nagato master his Rinnegan. Yahiko refused, distrusting him.', [607]),
        yahiko.p('Hanzō\'s offer of negotiation seemed to be the opening Akatsuki had worked for.', [446]),
      ],
      stages: [
        yahiko.g({ title: 'Invitation', text: 'Hanzō offers to negotiate peace with Akatsuki.', order: 'confirmed' }, [446]),
        yahiko.g({ title: 'Ambush', text: 'Hanzō and Root take Konan hostage; Hanzō orders Nagato to kill Yahiko.', order: 'confirmed' }, [446]),
        yahiko.g({ title: 'Sacrifice', text: 'Yahiko impales himself on Nagato\'s kunai.', order: 'confirmed' }, [446]),
        yahiko.g({ title: 'The Statue', text: 'Nagato summons the Demonic Statue and kills the ambushers; he is crippled in the process.', order: 'confirmed' }, [447]),
        yahiko.g({ title: 'Pain', text: 'Nagato becomes Pain and turns Akatsuki toward the tailed beasts.', order: 'inferred' }, [448]),
      ],
      participants: [
        yahiko.g({ ref: ref.c('yahiko'), role: 'victim', note: 'Akatsuki\'s founder and leader.' }),
        yahiko.g({ ref: ref.c('nagato'), role: 'participant', note: 'Forced to choose between his friends; became Pain.' }),
        yahiko.g({ ref: ref.c('konan'), role: 'victim', note: 'Taken hostage.' }),
        yahiko.g({ ref: ref.c('hanzo'), role: 'initiator', note: 'Amegakure\'s leader; set the trap.' }),
        yahiko.g({ ref: ref.c('danzo-shimura'), role: 'supporter', note: 'Lent Root to Hanzō\'s ambush.' }),
      ],
      causes: [
        yahiko.g({ kind: 'political', text: 'Hanzō feared Akatsuki\'s popularity threatened his rule.', basis: 'canon' }, [446]),
        yahiko.g({ kind: 'political', text: 'Danzō wanted Hanzō\'s support in his bid to become Hokage.', basis: 'canon' }, [446]),
      ],
      consequences: [
        yahiko.g({ kind: 'long-term', text: 'Akatsuki became an organisation of S-rank criminals working toward the tailed beasts, led by Pain and quietly allied with the masked man.', basis: 'canon' }, [448, 509]),
        yahiko.g({ kind: 'political', text: 'Pain later overthrew Hanzō and ruled Amegakure in secret.', basis: 'canon' }, [review(369)]),
        yahiko.g({ kind: 'relationships', text: 'Nagato\'s conviction that peace through dialogue was naïve — the belief Naruto would challenge years later.', basis: 'canon' }, [448]),
      ],
      significance: [
        yahiko.p('Akatsuki was not founded as a villainous organisation. Konoha\'s own leadership, through Danzō, helped destroy its peaceful form — the clearest case in the story of a great village creating its enemy.', [446]),
        yahiko.p('Pain\'s philosophy is a direct answer to this moment: if those in power will betray peace, then peace must be imposed through fear of something worse.', [448]),
      ],
      links: [
        yahiko.g({ target: 'third-war', type: 'during', nature: 'chronological', explanation: 'Akatsuki\'s early years and Yahiko\'s death fall during the Third War.', basis: 'canon' }, [509]),
        yahiko.g({ target: 'pain-assault', type: 'caused', nature: 'causal', explanation: 'The man Nagato became here is the one who destroys Konoha.', basis: 'canon' }, [448]),
        yahiko.g({ target: 'death-of-tobirama', type: 'related', nature: 'personal', explanation: 'Danzō\'s ambition, born in the First War, reaches all the way to Amegakure.', basis: 'interpretation' }, [481]),
      ],
      explore: [
        yahiko.g({ ref: ref.o('akatsuki'), reason: 'What the organisation became.' }),
        yahiko.g({ ref: ref.o('root'), reason: 'Danzō\'s forces in the ambush.' }),
        yahiko.g({ ref: ref.j('outer-path'), reason: 'The Demonic Statue Nagato summoned.' }),
      ],
      keyIdeas: [
        yahiko.p('Akatsuki began as a peaceful movement in Amegakure.', [446]),
        yahiko.p('Hanzō, helped by Danzō, betrayed it; Yahiko died.', [446]),
        yahiko.p('Nagato became Pain and remade Akatsuki.', [448]),
      ],
      checks: [
        yahiko.g({ skill: 'relationship', prompt: 'Which Konoha figure helped Hanzō ambush Akatsuki?', options: ['Danzō Shimura', 'Hiruzen Sarutobi', 'Jiraiya', 'Minato Namikaze'], answer: 0, explain: 'Danzō lent Root to the ambush in return for Hanzō\'s support in becoming Hokage.' }, [446]),
        yahiko.g({ skill: 'comparison', prompt: 'How did Akatsuki change after Yahiko\'s death?', options: ['From a peace movement into an organisation seeking peace through fear and the tailed beasts', 'From a Konoha unit into a rogue organisation', 'From a mercenary band into a peace movement', 'It did not change; Nagato simply took over'], answer: 0, explain: 'Under Yahiko it called for dialogue. Under Pain it recruited criminals and pursued the tailed beasts to make the world feel pain.' }, [448]),
      ],
    },
  },
];
