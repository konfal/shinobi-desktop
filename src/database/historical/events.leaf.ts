import type { ArchiveEntry } from '../types.ts';

import { G } from '../content/gates.ts';
import { at, H, historyProvenance, ref, review } from './kit.ts';

/** Events of the Fragile Peace and Part I. */

const nine = at(H.start);
const hyuga = at(H.hyugaAffair);
const uchiha = at(G.massacre);
const exams = at(G.chuninExams);
const crush = at(H.konohaCrush);
const departure = at(G.sasukeLeaves);

export const leafEvents: ArchiveEntry[] = [
  /* ------------------------------------------------------------------ */
  {
    id: 'nine-tails-attack', kind: 'event', name: 'Nine-Tails Attack', nameJp: '九尾襲来',
    tagline: 'The night the Fourth Hokage gave his life for the village.',
    element: 'fire', era: 'fragile-peace', gate: H.start, provenance: historyProvenance('https://naruto.fandom.com/wiki/Nine-Tails_Attack'),
    chronology: { order: 710, certainty: 'established', dating: 'exact', note: '12 years before Part I · the day of Naruto\'s birth' },
    overview: [
      nine.p('The Nine-Tailed Fox attacked Konoha, causing devastation. The Fourth Hokage stopped it by sealing the beast away, at the cost of his own life.', [1]),
      nine.p('The fox was sealed inside a newborn — Naruto Uzumaki.', [1]),
      nine.p('For most of the story that is all the village knows. The full account comes much later: the Nine-Tails had been sealed inside Naruto\'s mother, Kushina Uzumaki; a masked man broke the seal during childbirth, took control of the fox with his Sharingan, and turned it on the village. Minato — Naruto\'s father — and Kushina both died sealing it into their son.', [440, 498, 503]),
    ],
    facts: [nine.g({ label: 'Chronology', value: 'Established · same day as Naruto\'s birth' })],
    related: [nine.g(ref.v('konoha')), nine.g(ref.c('kurama')), nine.g(ref.c('minato'), [239]), nine.g(ref.c('kushina-uzumaki'), [498])],
    history: {
      category: 'incident', scale: 'major', canon: ['manga'],
      when: [nine.p('Twelve years before Part I, on the night Naruto was born.', [1])],
      context: [
        nine.p('Konoha kept its Nine-Tails sealed in a living host. After Mito Uzumaki, that host was Kushina Uzumaki, who had married the young Fourth Hokage. The seal weakened during childbirth, so the birth was kept secret and guarded.', [498, 500]),
        nine.p('The village had recently come through the Third War. The new Hokage was its hero.', [440]),
      ],
      origins: [
        nine.p('The masked man had overheard Kakashi at Rin\'s grave mentioning the coming birth. He broke in moments after Naruto was born, killed the guards and midwives, and used the baby as a hostage to draw Minato away from Kushina.', [501, 607]),
        nine.p('He extracted the Nine-Tails, placed it under his Sharingan\'s control, and summoned it into the middle of the village.', [501, 502]),
      ],
      stages: [
        nine.g({ title: 'The birth', text: 'The masked man breaks the seal as Kushina gives birth.', order: 'confirmed' }, [501]),
        nine.g({ title: 'The attack', text: 'The Nine-Tails rampages through Konoha; Hiruzen leads the defence.', order: 'confirmed' }, [502]),
        nine.g({ title: 'Minato against the masked man', text: 'Minato breaks the masked man\'s control over the fox and drives him off.', order: 'confirmed' }, [503]),
        nine.g({ title: 'The sealing', text: 'Minato and Kushina seal the Nine-Tails into Naruto, at the cost of their lives.', order: 'confirmed' }, [503, review(504)]),
      ],
      participants: [
        nine.g({ ref: ref.c('minato'), role: 'leader', note: 'The Fourth Hokage; died sealing the fox.' }, [239]),
        nine.g({ ref: ref.c('kushina-uzumaki'), role: 'victim', note: 'The Nine-Tails\' host; died protecting her son.' }, [498]),
        nine.g({ ref: ref.c('kurama'), role: 'participant', note: 'The Nine-Tailed Fox.' }),
        nine.g({ ref: ref.c('obito-uchiha'), role: 'initiator', note: 'The masked man who unleashed the fox.' }, [599]),
        nine.g({ ref: ref.c('hiruzen-sarutobi'), role: 'participant', note: 'The Third Hokage; took office again after the Fourth died.' }, [2]),
        nine.g({ ref: ref.c('naruto'), role: 'victim', note: 'Born that night; became the Nine-Tails\' host.' }),
      ],
      causes: [
        nine.g({ kind: 'direct', text: 'The masked man broke Kushina\'s seal during childbirth and controlled the Nine-Tails with his Sharingan.', basis: 'canon' }, [501, 502]),
        nine.g({ kind: 'long-term', text: 'The masked man was pursuing the Eye of the Moon Plan, which needed the tailed beasts.', basis: 'inference' }, [503]),
      ],
      consequences: [
        nine.g({ kind: 'leadership', text: 'The Fourth Hokage died; the Third returned to office.', basis: 'canon' }, [2]),
        nine.g({ kind: 'social', text: 'Naruto grew up shunned by villagers who saw the fox, not the boy. Hiruzen forbade any mention of it, which only made Naruto\'s isolation more mysterious to him.', basis: 'canon' }, [2]),
        nine.g({ kind: 'political', text: 'Because the fox had been controlled by a Sharingan, Konoha\'s leaders suspected the Uchiha — a suspicion that pushed the clan toward a coup.', basis: 'canon' }, [401]),
      ],
      significance: [
        nine.p('This single night creates the series\' premise: a boy with a monster inside him, raised alone by a village that fears him.', [1]),
        nine.p('Its hidden half makes it the link between the Third War and the Uchiha massacre. A masked Uchiha unleashed the fox; the village blamed the Uchiha who lived inside its walls.', [401, 503]),
      ],
      links: [
        nine.g({ target: 'uchiha-downfall', type: 'contributed-to', nature: 'political', explanation: 'Suspicion that an Uchiha controlled the fox led the village to isolate the clan, and the clan to plan a coup.', basis: 'canon' }, [401]),
      ],
      explore: [
        nine.g({ ref: ref.c('kurama'), reason: 'The Nine-Tails itself.' }),
        nine.g({ ref: ref.c('kushina-uzumaki'), reason: 'Naruto\'s mother, and the fox\'s host.' }, [498]),
        nine.g({ ref: ref.clan('uzumaki'), reason: 'The clan whose chakra could hold the fox.' }, [498]),
      ],
      keyIdeas: [
        nine.p('The Nine-Tails attacked Konoha the night Naruto was born, and was sealed into him.', [1]),
        nine.p('A masked man with a Sharingan caused the attack.', [503]),
        nine.p('Suspicion of the Uchiha followed.', [401]),
      ],
      checks: [
        nine.g({ skill: 'causal', prompt: 'Why was the night of Naruto\'s birth the moment the Nine-Tails escaped?', options: ['A jinchūriki\'s seal weakens in childbirth, and the masked man exploited it', 'Minato released it to test the village', 'The fox broke free on its own at the full moon', 'Kushina was killed in battle earlier that day'], answer: 0, explain: 'Kushina was the fox\'s host. Her seal weakened during the birth, and the masked man struck exactly then.' }, [500, 501]),
        nine.g({ skill: 'causal', prompt: 'How did the attack contribute to the Uchiha massacre?', options: ['The fox had been controlled by a Sharingan, so the village suspected the Uchiha', 'Fugaku was killed by the fox', 'The Uchiha refused to help defend the village', 'The Third Hokage blamed Itachi'], answer: 0, explain: 'Konoha\'s leadership suspected the clan, moved it to the edge of the village and watched it — and the clan began planning a coup.' }, [401]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'hyuga-affair', kind: 'event', name: 'The Hyūga Affair', nameJp: '日向事件',
    tagline: 'An attempted kidnapping, a demand for a body, and a twin who died in his brother\'s place.',
    element: 'lightning', era: 'fragile-peace', gate: H.hyugaAffair, provenance: historyProvenance('https://naruto.fandom.com/wiki/Hy%C5%ABga_Affair'),
    chronology: { order: 720, certainty: 'established', dating: 'approximate', note: 'When Hinata was three years old' },
    overview: [
      hyuga.p('While Kumogakure\'s envoy was in Konoha to sign a peace treaty, he tried to kidnap the young heir of the Hyūga clan, Hinata, to steal the secrets of the Byakugan. Her father, Hiashi, killed him.', [101, 102]),
      hyuga.p('Kumo denied the plot and demanded Hiashi\'s body in return. To avoid war, Konoha sent the body of Hiashi\'s twin, Hizashi — a member of the clan\'s branch house, whose seal would destroy the Byakugan on death.', [102]),
      hyuga.p('Hizashi\'s son, Neji, grew up believing his father had been sacrificed by the main house. The truth — that Hizashi chose to die in his brother\'s place — reached him only after his fight with Naruto.', [review(104)]),
    ],
    facts: [hyuga.g({ label: 'Told by', value: 'Neji, during the Chūnin Exams' })],
    related: [hyuga.g(ref.clan('hyuga')), hyuga.g(ref.c('hizashi-hyuga')), hyuga.g(ref.c('hiashi-hyuga')), hyuga.g(ref.c('neji')), hyuga.g(ref.v('kumogakure'))],
    history: {
      category: 'incident', scale: 'minor', canon: ['manga'],
      when: [hyuga.p('Between the Nine-Tails attack and Part I, when Hinata was a small child.', [102])],
      context: [hyuga.p('The Hyūga were split into a main house and a branch house. Branch members wore a cursed seal that kept the Byakugan from ever falling into enemy hands — and that the main house could use to punish them.', [102])],
      stages: [
        hyuga.g({ title: 'The kidnapping', text: 'Kumo\'s head ninja tries to abduct Hinata; Hiashi kills him.', order: 'confirmed' }, [102]),
        hyuga.g({ title: 'The demand', text: 'Kumo demands Hiashi\'s body; Hizashi\'s is sent instead.', order: 'confirmed' }, [102]),
      ],
      participants: [
        hyuga.g({ ref: ref.c('hiashi-hyuga'), role: 'participant', note: 'Head of the clan; killed the kidnapper.' }),
        hyuga.g({ ref: ref.c('hizashi-hyuga'), role: 'victim', note: 'His twin; died in his place.' }),
        hyuga.g({ ref: ref.c('hinata'), role: 'victim', note: 'The child Kumo tried to take.' }),
        hyuga.g({ ref: ref.c('head-ninja-of-kumogakure'), role: 'opponent', note: 'Kumo\'s envoy and would-be kidnapper.' }),
      ],
      causes: [hyuga.g({ kind: 'political', text: 'Kumogakure coveted the Byakugan.', basis: 'canon' }, [102])],
      consequences: [
        hyuga.g({ kind: 'relationships', text: 'Neji\'s hatred of the main house, and his belief that destiny cannot be changed.', basis: 'canon' }, [102]),
      ],
      significance: [hyuga.p('A small incident with long consequences for one boy — and an early sign of how the great villages\' treaties were fought in secret.', [102])],
      links: [hyuga.g({ target: 'chunin-exams', type: 'related', nature: 'personal', explanation: 'Neji\'s anger over his father drives his brutal match with Hinata and his fight with Naruto.', basis: 'canon' }, [102])],
      keyIdeas: [hyuga.p('Hizashi died in his twin brother\'s place to prevent war with Kumogakure.', [102])],
      checks: [
        hyuga.g({ skill: 'causal', prompt: 'Why was Hizashi\'s body sent to Kumogakure?', options: ['Kumo demanded Hiashi\'s body, and Konoha wanted to avoid war', 'Hizashi was the kidnapper', 'Hizashi had killed the Raikage', 'The branch house had rebelled'], answer: 0, explain: 'Hiashi killed Kumo\'s envoy. Kumo demanded his body; his twin\'s was sent, sealed so the Byakugan could not be taken.' }, [102]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'uchiha-downfall', kind: 'event', name: 'Downfall of the Uchiha', nameJp: 'うちは一族滅亡',
    tagline: 'One night that ended a founding clan.',
    element: 'sharingan', era: 'fragile-peace', gate: G.massacre, provenance: historyProvenance('https://naruto.fandom.com/wiki/Uchiha_Clan_Downfall'),
    chronology: { order: 730, certainty: 'established', dating: 'approximate', note: 'Several years before Part I' },
    overview: [
      uchiha.p('The Uchiha clan was almost completely destroyed in a single night. Itachi Uchiha was held responsible; his younger brother Sasuke was the only other survivor.'),
      uchiha.p('Itachi told Sasuke he had done it to test his own abilities, and left him alive to grow strong enough to take revenge.', [146, 147]),
      uchiha.p('The full account — that the act was sanctioned by members of Konoha\'s leadership to stop a planned coup — emerged only much later.', [401]),
    ],
    facts: [uchiha.g({ label: 'Location', value: 'Uchiha District, Konoha' })],
    related: [uchiha.g(ref.clan('uchiha')), uchiha.g(ref.l('uchiha-district')), uchiha.g(ref.c('itachi')), uchiha.g(ref.c('sasuke'))],
    history: {
      category: 'assassination', scale: 'major', canon: ['manga', 'novel'],
      when: [uchiha.p('Several years before Part I, when Sasuke was a young child and Itachi already an Anbu captain in his early teens.', [146, 401])],
      context: [
        uchiha.p('After the Nine-Tails attack, Konoha\'s leaders suspected that an Uchiha had controlled the fox. The clan was moved to the edge of the village and watched; resentment grew into a plan to seize power.', [401]),
        uchiha.p('Itachi, a prodigy and an Anbu member, was the clan\'s spy inside Konoha\'s leadership — and the village\'s spy inside the clan. He had seen the Third War as a child and feared another war more than anything.', [401, 590]),
      ],
      origins: [
        uchiha.p('Itachi\'s closest friend, Shisui Uchiha, had tried to stop the coup with a powerful genjutsu. Danzō took one of his eyes; Shisui gave the other to Itachi and took his own life.', [550, 590]),
        uchiha.p('With negotiations stalled, Danzō ordered Itachi to wipe out the clan — without the Third Hokage\'s knowledge. Itachi accepted on one condition: that Sasuke be spared.', [590]),
      ],
      stages: [
        uchiha.g({ title: 'Suspicion', text: 'The village isolates the clan after the Nine-Tails attack.', order: 'confirmed' }, [401]),
        uchiha.g({ title: 'The coup', text: 'The clan plans to seize power; Itachi reports on it to the village.', order: 'confirmed' }, [401]),
        uchiha.g({ title: 'Shisui', text: 'Shisui\'s attempt to stop the coup fails; he dies.', order: 'confirmed' }, [550]),
        uchiha.g({ title: 'The order', text: 'Danzō orders Itachi to eliminate the clan.', order: 'confirmed' }, [590]),
        uchiha.g({ title: 'The night', text: 'Itachi, aided by the masked man, kills the clan and spares Sasuke.', order: 'confirmed' }, [146, 401]),
      ],
      participants: [
        uchiha.g({ ref: ref.c('itachi'), role: 'initiator', note: 'Killed his clan in a single night, sparing only his brother.' }),
        uchiha.g({ ref: ref.c('sasuke'), role: 'victim', note: 'The surviving brother.' }),
        uchiha.g({ ref: ref.c('danzo-shimura'), role: 'leader', note: 'Gave the order.' }, [590]),
        uchiha.g({ ref: ref.c('fugaku'), role: 'victim', note: 'Clan head; led the coup plan.' }, [401]),
        uchiha.g({ ref: ref.c('shisui'), role: 'victim', note: 'Tried to stop the coup peacefully.' }, [550]),
        uchiha.g({ ref: ref.c('obito-uchiha'), role: 'supporter', note: 'As the masked man, helped Itachi in exchange for sparing Konoha.' }, [401, 599]),
        uchiha.g({ ref: ref.c('hiruzen-sarutobi'), role: 'witness', note: 'Sought a peaceful solution; learned of the order only afterwards.' }, [590]),
      ],
      causes: [
        uchiha.g({ kind: 'long-term', text: 'The Uchiha\'s uneasy place in a village led by the Senju line, dating back to the founding.', basis: 'interpretation' }, [401, 619]),
        uchiha.g({ kind: 'political', text: 'Suspicion after the Nine-Tails attack, and the clan\'s planned coup.', basis: 'canon' }, [401]),
        uchiha.g({ kind: 'direct', text: 'Danzō\'s order to Itachi.', basis: 'canon' }, [590]),
        uchiha.g({ kind: 'personal', text: 'Itachi\'s fear that a coup would start another war.', basis: 'canon' }, [590]),
      ],
      consequences: [
        uchiha.g({ kind: 'social', text: 'A founding clan of Konoha ceased to exist.', basis: 'canon' }, [146]),
        uchiha.g({ kind: 'relationships', text: 'Sasuke dedicated his life to killing Itachi — the drive behind his defection.', basis: 'canon' }, [146, 181]),
        uchiha.g({ kind: 'long-term', text: 'Itachi joined Akatsuki to watch it from inside, a criminal in Konoha\'s eyes until his death.', basis: 'canon' }, [401]),
      ],
      significance: [
        uchiha.p('The massacre is the story\'s darkest judgment on the village system. The peace Konoha protected was bought with an entire clan, and the boy who did it was hated for it.', [401]),
        uchiha.p('The account changes three times: first Itachi\'s cruelty, then the village\'s guilt, and finally Itachi\'s own telling of his choices. Each layer is a reminder that history depends on who is telling it.', [147, 401, 590]),
      ],
      links: [
        uchiha.g({ target: 'sasuke-departure', type: 'caused', nature: 'personal', explanation: 'Sasuke left Konoha to gain the power to kill Itachi.', basis: 'canon' }, [181]),
        uchiha.g({ target: 'brothers-battle', type: 'caused', nature: 'personal', explanation: 'The brothers\' final fight is the massacre\'s reckoning.', basis: 'canon' }, [385]),
      ],
      explore: [
        uchiha.g({ ref: ref.c('itachi'), reason: 'The man behind it, and his reasons.' }),
        uchiha.g({ ref: ref.c('shisui'), reason: 'The friend who tried another way.' }, [550]),
        uchiha.g({ ref: ref.o('konoha-military-police-force'), reason: 'The Uchiha\'s role in the village.' }),
      ],
      keyIdeas: [
        uchiha.p('Itachi killed the Uchiha clan and spared only Sasuke.', [146]),
        uchiha.p('He did it on secret orders to stop a coup.', [401]),
        uchiha.p('Suspicion after the Nine-Tails attack drove the clan toward that coup.', [401]),
      ],
      checks: [
        uchiha.g({ skill: 'causal', prompt: 'What was the Uchiha clan planning before the massacre?', options: ['A coup to seize power in Konoha', 'To leave Konoha and found their own village', 'To capture the Nine-Tails', 'To assassinate the Fire Daimyō'], answer: 0, explain: 'Isolated and suspected after the Nine-Tails attack, the clan planned to take control of the village. Itachi was ordered to stop it.' }, [401]),
        uchiha.g({ skill: 'interpretation', prompt: 'Why does the story tell the massacre three times?', options: ['Each telling reveals a different layer — Itachi\'s cover story, the village\'s guilt, and Itachi\'s own choices', 'Because the chapters were redrawn', 'Because each Hokage gave a different order', 'To set up a time-travel twist'], answer: 0, explain: 'Itachi\'s cover story, Tobi\'s revelation of the village\'s orders, and Itachi\'s own account each change how the reader understands the same night.' }, [590]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'chunin-exams', kind: 'event', name: 'Chunin Exams', nameJp: '中忍試験',
    tagline: 'A joint promotion exam with hidden agendas.',
    element: 'neutral', era: 'part-one', gate: G.chuninExams, provenance: historyProvenance('https://naruto.fandom.com/wiki/Ch%C5%ABnin_Exams'),
    chronology: { order: 810, certainty: 'established', dating: 'relative' },
    overview: [
      exams.p('A multi-stage exam held in Konoha for genin from several villages: a written test, a survival trial in the Forest of Death, and one-on-one bouts watched by the public.'),
      exams.p('Hidden behind it, Orochimaru — disguised as a Grass genin — placed a cursed seal on Sasuke and prepared an invasion with Sunagakure, timed for the finals.', [49, 116]),
    ],
    facts: [exams.g({ label: 'Host', value: 'Konohagakure' })],
    related: [exams.g(ref.v('konoha')), exams.g(ref.v('sunagakure')), exams.g(ref.o('team-7'))],
    history: {
      category: 'milestone', scale: 'minor', canon: ['manga', 'anime'],
      when: [exams.p('Part I, a few months after Team 7\'s mission to the Land of Waves.', [35])],
      context: [exams.p('The Chūnin Exams were one of the Second Hokage\'s institutions — a joint exam between allied villages, described in the story as a substitute for war.', [619])],
      stages: [
        exams.g({ title: 'Written test', text: 'A test of information-gathering under pressure.', order: 'confirmed' }, [40]),
        exams.g({ title: 'Forest of Death', text: 'Orochimaru attacks Team 7 and marks Sasuke.', order: 'confirmed' }, [49]),
        exams.g({ title: 'Preliminaries and finals', text: 'One-on-one bouts, including Naruto against Neji.', order: 'confirmed' }, [101]),
        exams.g({ title: 'Invasion', text: 'The finals become the signal for Konoha Crush.', order: 'confirmed' }, [116]),
      ],
      participants: [
        exams.g({ ref: ref.o('team-7'), role: 'participant', note: 'Naruto, Sasuke and Sakura take part.' }),
        exams.g({ ref: ref.c('orochimaru'), role: 'opponent', note: 'Infiltrated the exam.' }),
        exams.g({ ref: ref.c('gaara'), role: 'participant', note: 'Suna\'s jinchūriki, sent as part of the invasion.' }, [116]),
      ],
      consequences: [exams.g({ kind: 'military', text: 'The exam became the opening of Konoha Crush.', basis: 'canon' }, [116])],
      significance: [exams.p('The exams introduce Naruto\'s whole generation — and show that the village system\'s rituals of peace could be turned into weapons.', [116])],
      links: [exams.g({ target: 'konoha-crush', type: 'triggered', nature: 'causal', explanation: 'The invasion was timed to begin during the finals.', basis: 'canon' }, [116])],
      keyIdeas: [exams.p('Orochimaru used the Chūnin Exams as cover for an invasion.', [116])],
      checks: [
        exams.g({ skill: 'relationship', prompt: 'What hidden purpose did Orochimaru have at the exams?', options: ['To mark Sasuke and launch an invasion of Konoha', 'To recruit Naruto', 'To become a chūnin', 'To steal the Scroll of Seals'], answer: 0, explain: 'He gave Sasuke a cursed seal in the Forest of Death and used the finals as the signal for Konoha Crush.' }, [116]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'konoha-crush', kind: 'event', name: 'Konoha Crush', nameJp: '木ノ葉崩し',
    tagline: 'Orochimaru turns the Chūnin Exam finals into an invasion.',
    element: 'fire', era: 'part-one', gate: H.konohaCrush, provenance: historyProvenance('https://naruto.fandom.com/wiki/Konoha_Crush'),
    chronology: { order: 820, certainty: 'established', dating: 'relative' },
    overview: [
      crush.p('During the Chūnin Exam finals, Otogakure and Sunagakure attacked Konoha. The plan was Orochimaru\'s: he had secretly killed the Fourth Kazekage and taken his place, leading Suna into the invasion.', [116, 118]),
      crush.p('On the stadium roof, Orochimaru fought his old teacher, the Third Hokage, inside a barrier. Orochimaru summoned the dead First and Second Hokage against him. Hiruzen sealed their souls — and Orochimaru\'s arms — with the Reaper Death Seal, at the cost of his own life.', [118, 122, 137]),
      crush.p('Elsewhere, Naruto stopped Gaara, the jinchūriki at the centre of Suna\'s attack. The invasion failed, Suna learned it had been deceived, and the two villages made peace.', [137, 138]),
    ],
    facts: [crush.g({ label: 'Attackers', value: 'Otogakure and Sunagakure' })],
    related: [crush.g(ref.v('otogakure')), crush.g(ref.v('sunagakure')), crush.g(ref.c('orochimaru')), crush.g(ref.c('hiruzen-sarutobi')), crush.g(ref.c('gaara'))],
    history: {
      category: 'war', scale: 'major', canon: ['manga'],
      when: [crush.p('Part I, during the Chūnin Exam finals.', [116])],
      context: [
        crush.p('Orochimaru had once wanted to be Hokage. Passed over in favour of the Fourth Hokage, he was later discovered experimenting on Konoha\'s own shinobi and fled the village. Hiruzen, his teacher, had let him go.', [116, 121, 122]),
        crush.p('Sunagakure was struggling; its budget had been cut, and it was willing to gamble on an alliance with the Village Hidden in Sound.', [review(118)]),
      ],
      origins: [crush.p('Orochimaru\'s cursed seal on Sasuke, placed during the exams, was part of a longer plan — Sasuke\'s body was the prize. The invasion itself was meant to destroy the village that had rejected him.', [49, 121])],
      stages: [
        crush.g({ title: 'The signal', text: 'Genjutsu falls over the stadium; Sound and Sand attack.', order: 'confirmed' }, [116]),
        crush.g({ title: 'Teacher and student', text: 'Hiruzen fights Orochimaru inside a barrier.', order: 'confirmed' }, [118]),
        crush.g({ title: 'The reanimated', text: 'Orochimaru summons the First and Second Hokage.', order: 'confirmed' }, [119]),
        crush.g({ title: 'The seal', text: 'Hiruzen uses the Reaper Death Seal and dies.', order: 'confirmed' }, [122, 137]),
        crush.g({ title: 'Naruto and Gaara', text: 'Naruto defeats Gaara; Suna withdraws.', order: 'confirmed' }, [137, 138]),
      ],
      participants: [
        crush.g({ ref: ref.c('orochimaru'), role: 'initiator', note: 'Planned the invasion.' }),
        crush.g({ ref: ref.c('hiruzen-sarutobi'), role: 'leader', note: 'Third Hokage; gave his life to stop Orochimaru.' }, [137]),
        crush.g({ ref: ref.c('gaara'), role: 'opponent', note: 'Suna\'s jinchūriki, unleashed in the village.' }),
        crush.g({ ref: ref.c('naruto'), role: 'participant', note: 'Stopped Gaara.' }, [138]),
        crush.g({ ref: ref.c('hashirama-senju'), role: 'opponent', note: 'Reanimated against his old student.' }, [119]),
        crush.g({ ref: ref.c('tobirama-senju'), role: 'opponent', note: 'Reanimated alongside his brother.' }, [119]),
      ],
      causes: [
        crush.g({ kind: 'personal', text: 'Orochimaru\'s resentment of Konoha, which had denied him the Hokage\'s seat.', basis: 'canon' }, [116]),
        crush.g({ kind: 'political', text: 'Sunagakure\'s weakness and Orochimaru\'s deception of it.', basis: 'canon' }, [138]),
      ],
      consequences: [
        crush.g({ kind: 'leadership', text: 'The Third Hokage died; Tsunade became the Fifth.', basis: 'canon' }, [138, review(171)]),
        crush.g({ kind: 'political', text: 'Konoha and Suna, deceived into war, became allies.', basis: 'canon' }, [138]),
        crush.g({ kind: 'relationships', text: 'Gaara, beaten by someone who understood his loneliness, began to change.', basis: 'canon' }, [138]),
      ],
      significance: [
        crush.p('The invasion is Part I\'s great reckoning with the founding generation: Hashirama\'s and Tobirama\'s bodies used as weapons against the student they trained, and the last of their students dying to defend the village they built.', [119, 137]),
      ],
      links: [
        crush.g({ target: 'sasuke-departure', type: 'contributed-to', nature: 'causal', explanation: 'Orochimaru\'s mark and his promise of power drew Sasuke to him.', basis: 'canon' }, [181]),
      ],
      explore: [
        crush.g({ ref: ref.v('otogakure'), reason: 'Orochimaru\'s village.' }),
        crush.g({ ref: ref.j('summoning-impure-world-reincarnation'), reason: 'The technique that raised the First and Second Hokage.' }),
      ],
      keyIdeas: [
        crush.p('Orochimaru invaded Konoha with Suna during the Chūnin Exam finals.', [116]),
        crush.p('The Third Hokage died sealing Orochimaru\'s arms.', [137]),
      ],
      checks: [
        crush.g({ skill: 'causal', prompt: 'Why did Sunagakure join the invasion?', options: ['Orochimaru had killed the Kazekage and led Suna while disguised as him', 'Suna wanted revenge for the Third War', 'Gaara ordered it', 'Konoha had broken a treaty'], answer: 0, explain: 'Orochimaru murdered the Fourth Kazekage and took his place. When Suna learned the truth, it made peace with Konoha.' }, [138]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'sasuke-departure', kind: 'event', name: 'Sasuke Leaves the Village', nameJp: 'サスケ里抜け',
    tagline: 'A rookie squad races to bring a comrade home.',
    element: 'lightning', era: 'part-one', gate: G.sasukeLeaves, provenance: historyProvenance('https://naruto.fandom.com/wiki/Sasuke_Recovery_Mission'),
    chronology: { order: 830, certainty: 'established', dating: 'relative' },
    overview: [
      departure.p('Sasuke abandons Konoha in search of the power to face his brother. A hastily assembled team of genin, led by Shikamaru Nara, sets out to retrieve him.'),
      departure.p('Naruto catches him at the Valley of the End. They fight beneath the statues of Hashirama and Madara; Sasuke wins, leaves Naruto unconscious, and goes to Orochimaru.', [218]),
    ],
    facts: [departure.g({ label: 'Outcome', value: 'Ends at the Valley of the End' }, [218])],
    related: [departure.g(ref.l('valley-of-the-end'), [218]), departure.g(ref.v('konoha')), departure.g(ref.o('sasuke-recovery-team'))],
    history: {
      category: 'turning-point', scale: 'minor', canon: ['manga', 'anime'],
      when: [departure.p('The end of Part I.', [181])],
      context: [departure.p('Itachi\'s reappearance, and a crushing defeat at his hands, convinced Sasuke that Konoha could not make him strong enough.', [147, 181])],
      stages: [
        departure.g({ title: 'The invitation', text: 'The Sound Four come for Sasuke.', order: 'confirmed' }, [181]),
        departure.g({ title: 'The pursuit', text: 'Shikamaru\'s team chases them; each member stays behind to fight one opponent.', order: 'confirmed' }, [review(184)]),
        departure.g({ title: 'The valley', text: 'Naruto and Sasuke fight at the Valley of the End.', order: 'confirmed' }, [218]),
      ],
      participants: [
        departure.g({ ref: ref.c('sasuke'), role: 'initiator', note: 'Left to seek power for revenge.' }),
        departure.g({ ref: ref.c('naruto'), role: 'opponent', note: 'Tried to bring him back.' }),
        departure.g({ ref: ref.c('shikamaru-nara'), role: 'leader', note: 'Led the recovery team on his first mission as chūnin.' }),
      ],
      consequences: [departure.g({ kind: 'relationships', text: 'Naruto promised Sakura to bring Sasuke back — the promise that drives Part II.', basis: 'canon' }, [review(183)])],
      significance: [departure.p('A deliberate echo of Hashirama and Madara: two friends, two paths, one valley.', [218])],
      links: [departure.g({ target: 'final-valley', type: 'preceded', nature: 'thematic', explanation: 'Naruto and Sasuke fight at the same valley again at the end of the story.', basis: 'canon' }, [693])],
      keyIdeas: [departure.p('Sasuke left Konoha for Orochimaru, seeking power to kill Itachi.', [181])],
      checks: [
        departure.g({ skill: 'relationship', prompt: 'Whose statues stand over Naruto and Sasuke\'s fight?', options: ['Hashirama Senju and Madara Uchiha', 'The Second and Third Hokage', 'Jiraiya and Orochimaru', 'Jiraiya and Tsunade'], answer: 0, explain: 'The valley was formed by their battle, and their statues face each other across it.' }, [218, 399]),
      ],
    },
  },
];
