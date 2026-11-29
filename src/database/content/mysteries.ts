/**
 * Mystery Archives — investigative lore files.
 *
 * Every line is written in our own words and sorted into one of three kinds,
 * which the UI keeps visually distinct:
 *   - established: stated in the story (canon);
 *   - open: questions the original series leaves unanswered or only sketches;
 *   - theory: fan theories and interpretations, never presented as fact.
 *
 * Spoiler rules. A line is shown only when every entity in its `basis` is
 * revealed to the reader, so it inherits their cited reveal points. A line
 * that reveals something LATER than its basis carries its own gate; when we
 * have no verified chapter for it, it is marked `gateStatus: 'unverified'`
 * with no gate and is shown only with protection off. No chapter number is
 * invented here.
 */
import type { ElementKey } from '../../design-system/tokens.ts';
import type { Citation, EntityRef, GateStatus, SpoilerGate } from '../types.ts';

export type ClaimKind = 'established' | 'open' | 'theory';

export interface Claim {
  text: string;
  /** Entities the line depends on; all must be revealed for the line to show. */
  basis: EntityRef[];
  gate?: SpoilerGate;
  gateStatus?: GateStatus;
  cites?: Citation[];
}

export interface Mystery {
  id: string;
  title: string;
  kanji: string;
  element: ElementKey;
  /** The file itself appears once all of these are revealed. */
  anchor: EntityRef[];
  context: Claim[];
  established: Claim[];
  open: Claim[];
  theories: Claim[];
  related: EntityRef[];
}

const c = (id: string): EntityRef => ({ kind: 'character', id });
const j = (id: string): EntityRef => ({ kind: 'jutsu', id });
const clan = (id: string): EntityRef => ({ kind: 'clan', id });
const village = (id: string): EntityRef => ({ kind: 'village', id });
const org = (id: string): EntityRef => ({ kind: 'organization', id });
const ev = (id: string): EntityRef => ({ kind: 'event', id });
/** Revealed later than its basis, reveal chapter not yet verified: protection-off only. */
const LATER = { gateStatus: 'unverified' as const };

const OBITO_REVEAL: Pick<Claim, 'gate' | 'gateStatus' | 'cites'> = {
  gate: { manga: 599 },
  gateStatus: 'cited',
  cites: [{ canon: 'manga', chapter: 599, chapterTitle: 'Obito Uchiha', verification: 'cross-checked', confidence: 'high', note: 'Same reveal point as the knowledge base identity floor for Obito Uchiha.' }],
};

export const MYSTERIES: Mystery[] = [
  {
    id: 'akatsuki',
    title: 'Akatsuki',
    kanji: '暁',
    element: 'fire',
    anchor: [org('akatsuki')],
    context: [
      { text: 'A small group of rogue shinobi in cloaks marked with red clouds, usually operating in pairs and drawing members from many villages.', basis: [org('akatsuki')] },
    ],
    established: [
      { text: 'The group began in Amegakure with three war orphans — Yahiko, Nagato and Konan — whose original aim was to end the fighting in their country without violence.', basis: [org('akatsuki'), c('yahiko'), c('nagato'), c('konan')] },
      { text: 'Under Pain, the organisation hunted jinchūriki in order to gather the tailed beasts.', basis: [org('akatsuki'), c('nagato')] },
      { text: 'The masked man who steered the organisation from the shadows was Obito Uchiha.', basis: [org('akatsuki'), c('obito-uchiha')], ...OBITO_REVEAL },
    ],
    open: [
      { text: 'Several members join with only a sketch of their past; the series never tells every recruitment story in full.', basis: [org('akatsuki')] },
    ],
    theories: [
      { text: 'A common reading among fans: the founders’ ideals were sound and the group failed because of who later took control, not because of what it first wanted.', basis: [org('akatsuki'), c('yahiko')] },
    ],
    related: [org('akatsuki'), c('nagato'), c('konan'), c('yahiko'), c('obito-uchiha')],
  },
  {
    id: 'uchiha-history',
    title: 'Uchiha history',
    kanji: '写',
    element: 'sharingan',
    anchor: [clan('uchiha')],
    context: [
      { text: 'One of the most powerful clans of the shinobi world, known for the Sharingan.', basis: [clan('uchiha'), j('sharingan')] },
    ],
    established: [
      { text: 'Nearly the whole clan was killed in a single night. Itachi was held responsible, and his younger brother Sasuke was left alive.', basis: [ev('uchiha-downfall'), c('itachi'), c('sasuke')] },
      { text: 'Before the villages existed, the Uchiha and the Senju were long-standing enemies; Madara Uchiha and Hashirama Senju ended that war by founding Konoha together.', basis: [ev('founding-of-konoha'), c('madara-uchiha'), c('hashirama-senju')] },
      { text: 'Itachi acted on orders from Konoha’s leadership, to prevent a coup the clan was planning against the village.', basis: [ev('uchiha-downfall'), c('itachi'), c('danzo-shimura')], ...LATER },
    ],
    open: [
      { text: 'How much ordinary villagers ever learned about the planned coup is never made clear.', basis: [ev('uchiha-downfall')], ...LATER },
    ],
    theories: [
      { text: 'Fans have long debated whether a peaceful outcome was still possible before the massacre. The story gives no answer.', basis: [ev('uchiha-downfall')], ...LATER },
    ],
    related: [clan('uchiha'), ev('uchiha-downfall'), c('itachi'), c('sasuke'), c('madara-uchiha'), j('sharingan')],
  },
  {
    id: 'uzumaki-clan',
    title: 'The Uzumaki clan',
    kanji: '渦',
    element: 'water',
    anchor: [clan('uzumaki')],
    context: [
      { text: 'A clan known for unusually strong life force and for its mastery of sealing techniques.', basis: [clan('uzumaki')] },
    ],
    established: [
      { text: 'The Uzumaki are distant relatives of the Senju, which is why the two clans were close allies.', basis: [clan('uzumaki'), clan('senju')] },
      { text: 'Their home, Uzushiogakure, was destroyed because other nations feared what their sealing techniques could do.', basis: [village('uzushiogakure'), clan('uzumaki')] },
      { text: 'Kushina Uzumaki was the Nine-Tails’ jinchūriki before her son Naruto.', basis: [c('kushina-uzumaki'), c('naruto')] },
      { text: 'Nagato also had Uzumaki blood.', basis: [c('nagato'), clan('uzumaki')], ...LATER },
    ],
    open: [
      { text: 'Where the clan’s survivors scattered after the fall of their village is only hinted at through a few individuals.', basis: [village('uzushiogakure')] },
    ],
    theories: [
      { text: 'A popular fan theory holds that many more unnamed characters with red hair or long lives are Uzumaki descendants. It is speculation.', basis: [clan('uzumaki')] },
    ],
    related: [clan('uzumaki'), village('uzushiogakure'), c('kushina-uzumaki'), c('naruto'), c('nagato')],
  },
  {
    id: 'sage-of-six-paths',
    title: 'The Sage of Six Paths',
    kanji: '仙',
    element: 'sage',
    anchor: [c('hagoromo-otsutsuki')],
    context: [
      { text: 'Hagoromo Ōtsutsuki, the legendary figure remembered as the founder of ninshū, the forerunner of ninjutsu.', basis: [c('hagoromo-otsutsuki')] },
    ],
    established: [
      { text: 'Hagoromo had two sons, Indra and Asura. He named the younger, Asura, as his successor, and Indra turned against his brother.', basis: [c('hagoromo-otsutsuki'), c('indra-otsutsuki'), c('asura-otsutsuki')] },
      { text: 'The brothers’ chakra was reborn generation after generation — in Madara and Hashirama, and later in Sasuke and Naruto.', basis: [c('indra-otsutsuki'), c('asura-otsutsuki'), c('madara-uchiha'), c('hashirama-senju')] },
      { text: 'Together with his brother Hamura, Hagoromo sealed away their mother, Kaguya.', basis: [c('hagoromo-otsutsuki'), c('hamura-otsutsuki'), c('kaguya-otsutsuki')] },
    ],
    open: [
      { text: 'How ninshū, a teaching about connecting people, became the military ninjutsu of the villages is only told in outline.', basis: [c('hagoromo-otsutsuki')] },
    ],
    theories: [
      { text: 'An interpretation some readers hold: Hagoromo’s choice of heir caused the cycle of conflict as much as Indra’s resentment did.', basis: [c('hagoromo-otsutsuki'), c('indra-otsutsuki')] },
    ],
    related: [c('hagoromo-otsutsuki'), c('indra-otsutsuki'), c('asura-otsutsuki'), c('hamura-otsutsuki'), clan('otsutsuki')],
  },
  {
    id: 'origins-of-chakra',
    title: 'Origins of chakra',
    kanji: '源',
    element: 'sage',
    anchor: [c('kaguya-otsutsuki')],
    context: [
      { text: 'Chakra powers every jutsu. Late in the story, its origin in the world is traced back to a single person.', basis: [c('kaguya-otsutsuki')] },
    ],
    established: [
      { text: 'Kaguya Ōtsutsuki ate the fruit of the God Tree and became the first to wield chakra.', basis: [c('kaguya-otsutsuki')] },
      { text: 'Her son Hagoromo was born with chakra and shared it with others, so that people could understand one another.', basis: [c('hagoromo-otsutsuki'), c('kaguya-otsutsuki')] },
      { text: 'The tailed beasts were created by Hagoromo, who divided the Ten-Tails’ chakra into nine.', basis: [c('hagoromo-otsutsuki')] },
    ],
    open: [
      { text: 'Where the God Tree itself came from, and why Kaguya came to this world, the original series leaves largely unexplained.', basis: [c('kaguya-otsutsuki')], ...LATER },
    ],
    theories: [
      { text: 'An interpretation: the drift from ninshū to ninjutsu is the series’ central comment on how a tool for connection became a weapon.', basis: [c('hagoromo-otsutsuki')] },
    ],
    related: [c('kaguya-otsutsuki'), c('hagoromo-otsutsuki'), clan('otsutsuki')],
  },
  {
    id: 'otsutsuki',
    title: 'The Ōtsutsuki',
    kanji: '月',
    element: 'neutral',
    anchor: [clan('otsutsuki')],
    context: [
      { text: 'The clan of Kaguya and her sons, standing at the root of the shinobi world’s history.', basis: [clan('otsutsuki')] },
    ],
    established: [
      { text: 'Kaguya’s sons were Hagoromo and Hamura.', basis: [c('kaguya-otsutsuki'), c('hagoromo-otsutsuki'), c('hamura-otsutsuki')] },
      { text: 'Kaguya was sealed once more by Naruto and Sasuke.', basis: [c('kaguya-otsutsuki'), c('naruto'), c('sasuke')], ...LATER },
    ],
    open: [
      { text: 'Kaguya speaks of preparing for a threat from beyond the world; the original series never explains it.', basis: [c('kaguya-otsutsuki')], ...LATER },
    ],
    theories: [
      { text: 'Before later works expanded on it, fans widely speculated that other Ōtsutsuki existed beyond the world.', basis: [clan('otsutsuki')], ...LATER },
    ],
    related: [clan('otsutsuki'), c('kaguya-otsutsuki'), c('hagoromo-otsutsuki'), c('hamura-otsutsuki')],
  },
];
