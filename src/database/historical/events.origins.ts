import type { ArchiveEntry } from '../types.ts';

import { G } from '../content/gates.ts';
import { at, H, historyProvenance, ref, review } from './kit.ts';

/** Events of the ancient past, the Warring States, the founding and the First War. */

const kaguya = at(H.hagoromo);
const sealing = at(H.warDeclared);
const sons = at(H.warDeclared);
const river = at(H.hashiramaStory);
const truce = at(H.foundingStory);
const founding = at(G.foundingStory);
const valley = at(H.foundingStory);
const summit = at(H.firstKageSummit);
const tobirama = at(H.firstWar);

export const originEvents: ArchiveEntry[] = [
  /* ------------------------------------------------------------------ */
  {
    id: 'kaguya-chakra-fruit', kind: 'event', name: 'Kaguya Eats the Chakra Fruit', nameJp: '神樹の実',
    tagline: 'One woman takes the God Tree\'s fruit — and chakra enters the world.',
    element: 'sage', era: 'age-of-the-sage', gate: H.hagoromo, provenance: historyProvenance('https://naruto.fandom.com/wiki/Kaguya_%C5%8Ctsutsuki'),
    chronology: { order: 110, certainty: 'established', dating: 'relative', note: 'The first event in the shinobi world\'s history as the story tells it' },
    overview: [
      kaguya.p('Long before shinobi existed, a woman named Kaguya Ōtsutsuki ate the fruit of the God Tree — a fruit that ripened once in a thousand years and was forbidden to humans. It gave her chakra, which no one in the world had possessed before.', [670]),
      kaguya.p('She used that power to end the wars of her time, and people worshipped her as the Rabbit Goddess. Over time her rule hardened; she came to be remembered as a demon. Her twin sons, Hagoromo and Hamura, were the first people born with chakra, and her refusal to share it set her against them.', [670, 671]),
    ],
    facts: [kaguya.g({ label: 'Told by', value: 'Hagoromo Ōtsutsuki, to Naruto' })],
    related: [kaguya.g(ref.c('kaguya-otsutsuki'), [679]), kaguya.g(ref.c('hagoromo-otsutsuki'), [671]), kaguya.g(ref.c('hamura-otsutsuki'), [671])],
    history: {
      category: 'origin', scale: 'major', canon: ['manga', 'databook'],
      when: [kaguya.p('Undated. The story places it before everything else: it is the origin of chakra itself.', [670])],
      context: [kaguya.p('In the account Hagoromo gives, the world was at war and no one had chakra. The God Tree\'s fruit was a taboo — the source of a power no human was meant to hold.', [670])],
      origins: [
        kaguya.p('Kaguya took the fruit to gain the power to stop the fighting. She succeeded: the wars ended, and the people revered her.', [670]),
        kaguya.p('What the story reveals last is that Kaguya was not of this world. Her clan had come to harvest the God Tree, and she feared their return. That fear, not only greed, drove her to hoard chakra and, in the end, to turn on her own sons.', [681]),
      ],
      stages: [
        kaguya.g({ title: 'The fruit', text: 'Kaguya eats the God Tree\'s fruit and gains chakra.', order: 'confirmed' }, [670]),
        kaguya.g({ title: 'Peace by force', text: 'She ends the wars of her age and is worshipped as a goddess.', order: 'confirmed' }, [670]),
        kaguya.g({ title: 'Two sons', text: 'Hagoromo and Hamura are born with chakra of their own.', order: 'confirmed' }, [670]),
        kaguya.g({ title: 'The breach', text: 'Kaguya, wanting all chakra back, merges with the God Tree as the Ten-Tails and fights her sons.', order: 'confirmed' }, [670, 681]),
      ],
      participants: [
        kaguya.g({ ref: ref.c('kaguya-otsutsuki'), role: 'initiator', note: 'Took the forbidden fruit; ended the wars and ruled alone.' }, [679]),
        kaguya.g({ ref: ref.c('hagoromo-otsutsuki'), role: 'participant', note: 'Her elder son, born with chakra; later the Sage of Six Paths.' }, [671]),
        kaguya.g({ ref: ref.c('hamura-otsutsuki'), role: 'participant', note: 'Her younger son, who fought beside his brother.' }, [671]),
      ],
      causes: [
        kaguya.g({ kind: 'direct', text: 'Kaguya wanted the power to stop the wars around her.', basis: 'canon' }, [670]),
        kaguya.g({ kind: 'long-term', text: 'She came to Earth with her clan to harvest the God Tree, and feared their return.', basis: 'canon' }, [681]),
      ],
      consequences: [
        kaguya.g({ kind: 'long-term', text: 'Chakra entered the world, first in Kaguya and then in her sons — the root of every shinobi art that followed.', basis: 'canon' }, [670]),
        kaguya.g({ kind: 'relationships', text: 'Kaguya\'s wish to reclaim chakra set her against her children; their war produced the Ten-Tails.', basis: 'canon' }, [670]),
        kaguya.g({ kind: 'long-term', text: 'Her will survived as Black Zetsu, which spent centuries manipulating history to bring her back.', basis: 'canon' }, [681]),
      ],
      significance: [
        kaguya.p('Kaguya\'s story is the shinobi world\'s first example of its central dilemma: peace imposed by a single overwhelming power. It works — and then it becomes tyranny.', [670]),
        kaguya.p('The story\'s last enemy turns out to be its first cause. The Infinite Tsukuyomi that Madara and Obito pursue is Kaguya\'s technique, and their plan was steered by her will all along.', [681]),
      ],
      links: [
        kaguya.g({ target: 'sealing-of-the-ten-tails', type: 'caused', nature: 'causal', explanation: 'Kaguya\'s merger with the God Tree created the Ten-Tails her sons had to defeat and seal.', basis: 'canon' }, [670]),
        kaguya.g({ target: 'kaguya-sealed', type: 'related', nature: 'thematic', explanation: 'The same mother and the same sealing, repeated: Naruto and Sasuke finish what Hagoromo and Hamura began.', basis: 'canon' }, [691]),
      ],
      explore: [
        kaguya.g({ ref: ref.c('kaguya-otsutsuki'), reason: 'Her full profile, including her return in the Fourth War.' }, [679]),
        kaguya.g({ ref: ref.c('black-zetsu'), reason: 'Kaguya\'s will, acting through history.' }, [681]),
        kaguya.g({ ref: ref.clan('otsutsuki'), reason: 'The clan she came from.' }, [681]),
      ],
      keyIdeas: [
        kaguya.p('Chakra began with Kaguya eating the God Tree\'s forbidden fruit.', [670]),
        kaguya.p('She ended war by overwhelming power, and became a tyrant.', [670]),
        kaguya.p('Her conflict with her sons produced the Ten-Tails.', [670]),
      ],
      checks: [
        kaguya.g({ skill: 'causal', prompt: 'Why did Kaguya turn against her own sons?', options: ['She wanted to reclaim the chakra they had been born with', 'They tried to overthrow her to rule in her place', 'Black Zetsu convinced her they were impostors', 'They refused to fight her clan when it arrived'], answer: 0, explain: 'Hagoromo and Hamura were born with chakra that came from her. Kaguya wanted all of it back, and merged with the God Tree as the Ten-Tails to take it.' }, [670]),
        kaguya.g({ skill: 'interpretation', prompt: 'What does Kaguya\'s rule show about peace imposed by power?', options: ['It can end a war but turns into tyranny', 'It always fails immediately', 'It is the only lasting kind of peace', 'It depends on the support of the clans'], answer: 0, explain: 'Her power did end the wars of her time, but her rule became so harsh she was remembered as a demon. The story repeats this pattern with Madara\'s plan.' }, [670]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'sealing-of-the-ten-tails', kind: 'event', name: 'The Sage Seals the Ten-Tails', nameJp: '十尾封印',
    tagline: 'The beast is defeated, its body raised into the sky, its chakra split into nine.',
    element: 'sage', era: 'age-of-the-sage', gate: H.warDeclared, provenance: historyProvenance('https://naruto.fandom.com/wiki/Ten-Tails'),
    chronology: { order: 120, certainty: 'established', dating: 'relative', note: 'Within the Sage\'s lifetime' },
    overview: [
      sealing.p('The legend the masked man tells the five Kage: a monster called the Ten-Tails once ravaged the world, until one man defeated it and sealed it inside himself. He became the first jinchūriki and was revered as the Sage of Six Paths.', [467]),
      sealing.p('Before his death, the Sage divided the Ten-Tails\' chakra into nine parts — the tailed beasts — and sealed its empty body in a great sphere of earth he lifted into the sky. That sphere is the moon.', [467]),
      sealing.p('The fuller account changes the story\'s meaning. The Ten-Tails was Kaguya herself, merged with the God Tree, and the Sage did not fight alone: Hagoromo and his twin brother Hamura sealed their mother together.', [670, 671]),
    ],
    facts: [sealing.g({ label: 'Where the body went', value: 'Sealed inside the moon' })],
    related: [sealing.g(ref.c('ten-tails')), sealing.g(ref.c('hagoromo-otsutsuki'), [671]), sealing.g(ref.c('hamura-otsutsuki'), [671])],
    history: {
      category: 'origin', scale: 'major', canon: ['manga', 'databook'],
      when: [sealing.p('Undated. It happens within Hagoromo\'s lifetime, after Kaguya gains chakra and before he names his heir.', [670])],
      context: [
        sealing.p('The legend reaches the reader through the masked man\'s speech at the Kage Summit, where it serves his argument: if the Ten-Tails could be revived, its jinchūriki could cast a genjutsu over the whole world from the moon.', [467]),
        sealing.p('Hagoromo\'s own account places the battle inside a family: two sons against a mother who wanted their chakra back.', [670]),
      ],
      origins: [sealing.p('Kaguya\'s merger with the God Tree produced the Ten-Tails. Her sons fought it because it sought to reclaim all chakra, including theirs.', [670])],
      stages: [
        sealing.g({ title: 'The Ten-Tails rampages', text: 'Kaguya, merged with the God Tree, attacks to reclaim her chakra.', order: 'confirmed' }, [670]),
        sealing.g({ title: 'The twins win', text: 'Hagoromo and Hamura defeat it; Hagoromo seals its chakra into himself and becomes the first jinchūriki.', order: 'confirmed' }, [467, 671]),
        sealing.g({ title: 'The moon', text: 'The Ten-Tails\' body is sealed in a sphere of earth raised into the sky.', order: 'confirmed' }, [467]),
        sealing.g({ title: 'Nine beasts', text: 'Late in life, the Sage divides the chakra into the nine tailed beasts and names them.', order: 'confirmed' }, [510, 572]),
      ],
      participants: [
        sealing.g({ ref: ref.c('hagoromo-otsutsuki'), role: 'leader', note: 'Defeated and contained the Ten-Tails; became its jinchūriki and later created the tailed beasts.' }, [671]),
        sealing.g({ ref: ref.c('hamura-otsutsuki'), role: 'participant', note: 'Fought beside his brother.' }, [671]),
        sealing.g({ ref: ref.c('ten-tails'), role: 'opponent', note: 'The beast — Kaguya merged with the God Tree.' }, [670]),
      ],
      causes: [
        sealing.g({ kind: 'direct', text: 'The Ten-Tails sought to reclaim all chakra, including the twins\'.', basis: 'canon' }, [670]),
        sealing.g({ kind: 'long-term', text: 'Kaguya\'s monopoly on chakra, and her refusal to let it spread.', basis: 'canon' }, [670]),
      ],
      consequences: [
        sealing.g({ kind: 'long-term', text: 'The nine tailed beasts exist because of this division. Their capture and use as weapons drives much of the story.', basis: 'canon' }, [467]),
        sealing.g({ kind: 'long-term', text: 'The moon holds the Ten-Tails\' husk — which is why the Eye of the Moon Plan needs the moon to cast the Infinite Tsukuyomi.', basis: 'canon' }, [467]),
        sealing.g({ kind: 'social', text: 'Hagoromo became the revered Sage and spent his life spreading chakra and his creed, ninshū.', basis: 'canon' }, [670]),
      ],
      significance: [
        sealing.p('The tailed beasts — the most important military assets of every great village — are pieces of one creature. The story keeps returning to what that means: the Sage told them they would one day be one again, "yet not as they originally were".', [572]),
        sealing.p('The plan of the series\' villains is, literally, to undo this event.', [467]),
      ],
      links: [
        sealing.g({ target: 'the-sages-sons', type: 'preceded', nature: 'chronological', explanation: 'Hagoromo named his heir late in life, long after the Ten-Tails was sealed.', basis: 'canon' }, [670]),
        sealing.g({ target: 'fourth-shinobi-world-war', type: 'related', nature: 'thematic', explanation: 'Akatsuki\'s war aims to gather the nine beasts and rebuild the Ten-Tails — this sealing in reverse.', basis: 'canon' }, [467]),
      ],
      explore: [
        sealing.g({ ref: ref.c('ten-tails'), reason: 'The beast itself, and how it returns.' }),
        sealing.g({ ref: ref.c('kurama'), reason: 'The Nine-Tails — one of the nine pieces.' }),
        sealing.g({ ref: ref.j('chibaku-tensei'), reason: 'The technique the legend says created the moon.' }),
      ],
      keyIdeas: [
        sealing.p('The tailed beasts are the Ten-Tails\' chakra divided into nine.', [467]),
        sealing.p('The Ten-Tails\' body is sealed in the moon.', [467]),
        sealing.p('The Ten-Tails was Kaguya, and her sons defeated her together.', [670]),
      ],
      checks: [
        sealing.g({ skill: 'recall', prompt: 'What did the Sage do with the Ten-Tails\' body?', options: ['Sealed it in the moon', 'Buried it under the Valley of the End', 'Split it among the five villages', 'Sealed it inside his younger son'], answer: 0, explain: 'The legend says he lifted a great sphere of earth into the sky with the body inside it — the moon. The chakra was what he divided into the nine tailed beasts.' }, [467]),
        sealing.g({ skill: 'causal', prompt: 'Why does the Eye of the Moon Plan need the tailed beasts?', options: ['Together they can be recombined into the Ten-Tails', 'Each holds a piece of the moon\'s seal', 'Their jinchūriki are the only ones who can travel to the moon', 'The Sage hid the plan inside them'], answer: 0, explain: 'The beasts are the Ten-Tails\' divided chakra. Gathering all nine recreates it, and its jinchūriki can cast the Infinite Tsukuyomi by reflecting it off the moon.' }, [467]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'the-sages-sons', kind: 'event', name: 'The Sage\'s Two Sons', nameJp: '六道仙人の二人の息子',
    tagline: 'The Sage chooses his heir — and begins a rivalry that outlives everyone involved.',
    element: 'sage', era: 'age-of-the-sage', gate: H.warDeclared, provenance: historyProvenance('https://naruto.fandom.com/wiki/Sage_of_the_Six_Paths'),
    chronology: { order: 130, certainty: 'established', dating: 'relative', note: 'At the end of the Sage\'s life' },
    overview: [
      sons.p('The Sage of Six Paths had two sons. The masked man tells the Kage that the elder inherited the Sage\'s eyes and spiritual energy, the younger his body and life force — and that their descendants became the Uchiha and the Senju.', [462]),
      sons.p('Hagoromo\'s own account names them: Indra, a prodigy who found everything easy and came to rely on power alone, and Asura, who had no special talent but grew strong through effort and the help of others. Hagoromo chose Asura as his successor. Indra could not accept it, and the brothers went to war.', [670]),
      sons.p('Their chakra did not die with them. It was reborn again and again in pairs who repeated the conflict — Hashirama and Madara among them, and in the story\'s present, Naruto and Sasuke.', [670, 671]),
    ],
    facts: [sons.g({ label: 'Descendants', value: 'Uchiha (from the elder son), Senju (from the younger)' })],
    related: [sons.g(ref.c('indra-otsutsuki'), [671]), sons.g(ref.c('asura-otsutsuki'), [671]), sons.g(ref.clan('uchiha')), sons.g(ref.clan('senju'))],
    history: {
      category: 'clan', scale: 'major', canon: ['manga', 'databook'],
      when: [sons.p('At the end of Hagoromo\'s life, after the Ten-Tails was sealed.', [462, 670])],
      context: [
        sons.p('Hagoromo had spent his life spreading chakra and teaching ninshū — a way for people to understand each other through it. He knew he could not finish the work himself.', [670]),
        sons.p('His sons were opposites. Indra was praised as a genius and grew solitary; Asura struggled, made friends along the way, and concluded that love and cooperation were the keys to peace.', [670]),
      ],
      origins: [
        sons.p('Hagoromo set his sons tasks to judge their paths. Indra worked alone and by force; Asura worked with others. Hagoromo agreed with Asura\'s answer.', [670]),
        sons.p('The fuller story adds that Indra\'s bitterness was fed deliberately: Black Zetsu, Kaguya\'s will, encouraged him.', [681]),
      ],
      stages: [
        sons.g({ title: 'Two paths', text: 'Indra relies on his talent; Asura relies on others.', order: 'confirmed' }, [670]),
        sons.g({ title: 'The choice', text: 'Hagoromo names Asura his successor.', order: 'confirmed' }, [670]),
        sons.g({ title: 'The war', text: 'Indra refuses the decision and fights his brother; the conflict continues through their descendants.', order: 'confirmed' }, [462, 670]),
      ],
      participants: [
        sons.g({ ref: ref.c('hagoromo-otsutsuki'), role: 'leader', note: 'Chose his heir by the path each son took to peace.' }, [671]),
        sons.g({ ref: ref.c('indra-otsutsuki'), role: 'opponent', note: 'The gifted elder son; rejected the succession. Ancestor of the Uchiha.' }, [671]),
        sons.g({ ref: ref.c('asura-otsutsuki'), role: 'participant', note: 'The younger son; chosen heir. Ancestor of the Senju (and the Uzumaki).' }, [671]),
        sons.g({ ref: ref.c('black-zetsu'), role: 'supporter', note: 'Encouraged Indra\'s resentment.' }, [681]),
      ],
      causes: [
        sons.g({ kind: 'ideological', text: 'Two answers to the same question: is peace secured by strength alone, or by understanding between people?', basis: 'canon' }, [670]),
        sons.g({ kind: 'personal', text: 'Indra\'s pride and envy at being passed over.', basis: 'canon' }, [670]),
        sons.g({ kind: 'circumstance', text: 'Black Zetsu\'s manipulation, revealed at the very end of the story.', basis: 'canon' }, [681]),
      ],
      consequences: [
        sons.g({ kind: 'generations', text: 'The Uchiha and Senju trace their enmity to this split.', basis: 'canon' }, [462]),
        sons.g({ kind: 'long-term', text: 'Indra\'s and Asura\'s chakra was reincarnated in pairs who fought again: Madara and Hashirama, then Sasuke and Naruto.', basis: 'canon' }, [670]),
        sons.g({ kind: 'long-term', text: 'Hagoromo left a stone tablet to warn later generations. Black Zetsu altered it, and its false message helped drive Madara.', basis: 'canon' }, [671, 681]),
      ],
      significance: [
        sons.p('The reincarnation idea turns the story\'s rivalries into one long argument. Naruto and Sasuke are not just repeating Hashirama and Madara by accident; the story frames them as the same question asked again.', [670]),
        sons.p('Whether that framing is destiny or a pattern people can break is the point of the final chapters. Asura and Indra never reconciled; Naruto and Sasuke do.', [699]),
      ],
      links: [
        sons.g({ target: 'riverbank-friendship', type: 'related', nature: 'personal', explanation: 'Hashirama and Madara were the reincarnations of Asura and Indra in their generation.', basis: 'canon' }, [670]),
        sons.g({ target: 'final-valley', type: 'related', nature: 'thematic', explanation: 'Naruto and Sasuke, the last reincarnations, settle the brothers\' conflict.', basis: 'canon' }, [699]),
      ],
      explore: [
        sons.g({ ref: ref.c('indra-otsutsuki'), reason: 'The elder son and the Uchiha\'s ancestor.' }, [671]),
        sons.g({ ref: ref.c('asura-otsutsuki'), reason: 'The younger son and the Senju\'s ancestor.' }, [671]),
        sons.g({ ref: ref.clan('uchiha'), reason: 'How the clan carried the elder son\'s inheritance.' }),
      ],
      keyIdeas: [
        sons.p('Indra trusted talent and power; Asura trusted others. Hagoromo chose Asura.', [670]),
        sons.p('The Uchiha descend from the elder son, the Senju from the younger.', [462]),
        sons.p('Their conflict was reincarnated, generation after generation.', [670]),
      ],
      checks: [
        sons.g({ skill: 'causal', prompt: 'Why did Hagoromo choose Asura over Indra?', options: ['Asura found strength through cooperation, which Hagoromo believed was the key to peace', 'Asura was the elder son and the rightful heir', 'Indra had already left to found his own clan', 'Asura had awakened the Rinnegan'], answer: 0, explain: 'Indra was more gifted, but he relied only on himself. Asura grew strong with others\' help and concluded love and cooperation lead to peace — the answer Hagoromo agreed with.' }, [670]),
        sons.g({ skill: 'relationship', prompt: 'Which pair is NOT described as a reincarnation of Indra and Asura?', options: ['Itachi and Sasuke', 'Madara and Hashirama', 'Sasuke and Naruto', 'Indra and Asura themselves were the first'], answer: 0, explain: 'Madara and Hashirama, then Sasuke and Naruto, carried the brothers\' chakra. Itachi and Sasuke were brothers, but Itachi was not Asura\'s reincarnation.' }, [670]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'riverbank-friendship', kind: 'event', name: 'Hashirama and Madara at the River', nameJp: '川辺の誓い',
    tagline: 'Two boys from enemy clans share a dream — and are forced to give it up.',
    element: 'fire', era: 'warring-states', gate: H.hashiramaStory, provenance: historyProvenance('https://naruto.fandom.com/wiki/Hashirama_Senju'),
    chronology: { order: 210, certainty: 'established', dating: 'relative', note: 'Their childhood, during the Warring States Period' },
    overview: [
      river.p('During the Warring States Period, a Senju boy and an Uchiha boy met by chance at a river and became friends without knowing each other\'s clans. They skipped stones, competed, and talked about the brothers they had lost in battle.', [621, 622]),
      river.p('They imagined a place where children would not have to fight — a village. When their fathers discovered the friendship and used it to set an ambush, Madara ended it so that they could face each other as enemies without hesitation.', [623, 624]),
    ],
    facts: [river.g({ label: 'Told by', value: 'Hashirama, after his revival, to Sasuke' })],
    related: [river.g(ref.c('hashirama-senju')), river.g(ref.c('madara-uchiha')), river.g(ref.c('butsuma-senju'), [622]), river.g(ref.c('tajima-uchiha'), [623])],
    history: {
      category: 'milestone', scale: 'minor', canon: ['manga'],
      when: [river.p('In Hashirama\'s and Madara\'s childhood, near the end of the Warring States Period.', [621])],
      context: [river.p('Both boys had lost brothers: Hashirama two, Madara several. Both clans sent children to war.', [622, 623])],
      stages: [
        river.g({ title: 'Meeting', text: 'The boys meet at the river and become rivals in games.', order: 'confirmed' }, [621]),
        river.g({ title: 'The dream', text: 'They share the idea of a place where children are safe.', order: 'confirmed' }, [623]),
        river.g({ title: 'Discovered', text: 'Their fathers learn who the other boy is and plan an ambush; Madara breaks off the friendship.', order: 'confirmed' }, [623, 624]),
      ],
      participants: [
        river.g({ ref: ref.c('hashirama-senju'), role: 'participant', note: 'The Senju heir.' }),
        river.g({ ref: ref.c('madara-uchiha'), role: 'participant', note: 'The Uchiha heir.' }),
      ],
      consequences: [
        river.g({ kind: 'relationships', text: 'The friendship became a long rivalry on the battlefield — but the shared dream survived it.', basis: 'canon' }, [624, 625]),
      ],
      significance: [river.p('The founding of Konoha began as two children\'s idea. Hashirama later calls the village "the real dream" they had at the river.', [625])],
      links: [
        river.g({ target: 'senju-uchiha-truce', type: 'contributed-to', nature: 'personal', explanation: 'The dream of a village came from this friendship; Hashirama brought it back to the negotiating table years later.', basis: 'canon' }, [625]),
      ],
      explore: [river.g({ ref: ref.c('izuna-uchiha'), reason: 'Madara\'s younger brother, met in the ambush.' }, [623])],
      keyIdeas: [river.p('The idea of a village began with two boys from enemy clans.', [623])],
      checks: [
        river.g({ skill: 'causal', prompt: 'Why did Madara end the friendship?', options: ['Their fathers had discovered it and used it to plan an ambush', 'Hashirama had killed his brother', 'Madara wanted to lead the Uchiha', 'The Senju had won the war'], answer: 0, explain: 'Once their identities were known, the friendship put both clans at risk. Madara broke it off so they could fight each other without holding back.' }, [624]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'senju-uchiha-truce', kind: 'event', name: 'The Senju–Uchiha Truce', nameJp: '千手とうちはの和睦',
    tagline: 'The two strongest clans stop fighting and build a village together.',
    element: 'fire', era: 'warring-states', gate: H.foundingStory, provenance: historyProvenance('https://naruto.fandom.com/wiki/Hashirama_Senju'),
    chronology: { order: 220, certainty: 'established', dating: 'relative', note: 'The end of the Warring States Period' },
    overview: [
      truce.p('After generations of war, the Senju and the Uchiha — the two strongest clans of the age — made peace. Their alliance became the foundation of Konoha.', [399]),
      truce.p('Hashirama tells how it happened. With Izuna Uchiha dead and many Uchiha defecting, Madara made a last stand and lost. Hashirama stopped his brother from killing him. Madara said he could only trust Hashirama if Hashirama took his own life; Hashirama agreed and prepared to do it. Madara stopped him and accepted peace.', [624, 625]),
    ],
    facts: [truce.g({ label: 'Leaders', value: 'Hashirama Senju and Madara Uchiha' })],
    related: [truce.g(ref.clan('senju')), truce.g(ref.clan('uchiha')), truce.g(ref.c('hashirama-senju')), truce.g(ref.c('madara-uchiha'))],
    history: {
      category: 'political', scale: 'major', canon: ['manga'],
      when: [truce.p('The last years of the Warring States Period, when Hashirama and Madara led their clans.', [624])],
      context: [
        truce.p('The two clans had fought for their entire recorded history. By now the Senju were winning under Hashirama, and the Uchiha were split: many wanted the war to end, and some had begun crossing over to the Senju.', [624]),
        truce.p('Madara\'s grief made him the obstacle. His brother Izuna, mortally wounded by Tobirama, had urged him not to trust the Senju; after Izuna died, Madara refused every offer.', [624]),
      ],
      origins: [
        truce.p('Hashirama had already offered a ceasefire once, when he had both Madara and the wounded Izuna at his mercy and let them go. Madara refused.', [624]),
        truce.p('The decisive moment came after Madara\'s final defeat. Tobirama wanted to finish him. Hashirama stopped him, knowing that killing Madara would only restart the cycle with the Uchiha.', [625]),
      ],
      stages: [
        truce.g({ title: 'Izuna falls', text: 'Tobirama mortally wounds Izuna; Madara rejects Hashirama\'s first offer of peace.', order: 'confirmed' }, [624]),
        truce.g({ title: 'Defections', text: 'Uchiha begin joining the Senju; Madara\'s refusal becomes a minority view.', order: 'confirmed' }, [624]),
        truce.g({ title: 'The last stand', text: 'Madara fights alone and is defeated.', order: 'confirmed' }, [624]),
        truce.g({ title: 'The offer', text: 'Hashirama agrees to kill himself to prove his sincerity; Madara stops him and agrees to peace.', order: 'confirmed' }, [625]),
      ],
      participants: [
        truce.g({ ref: ref.c('hashirama-senju'), role: 'leader', note: 'Head of the Senju; pursued peace even at the cost of his own life.' }, [625]),
        truce.g({ ref: ref.c('madara-uchiha'), role: 'leader', note: 'Head of the Uchiha; the last to accept peace.' }, [624]),
        truce.g({ ref: ref.c('tobirama-senju'), role: 'participant', note: 'Hashirama\'s brother; killed Izuna and wanted to kill Madara.' }, [624, 625]),
        truce.g({ ref: ref.c('izuna-uchiha'), role: 'victim', note: 'Madara\'s last brother; his death made Madara refuse peace.' }, [624]),
      ],
      causes: [
        truce.g({ kind: 'long-term', text: 'Generations of war and the deaths of children on both sides.', basis: 'canon' }, [622]),
        truce.g({ kind: 'political', text: 'The Senju\'s military advantage and Uchiha defections made continued war a losing proposition for the Uchiha.', basis: 'canon' }, [624]),
        truce.g({ kind: 'personal', text: 'Hashirama\'s willingness to die for the peace convinced Madara where arguments had not.', basis: 'canon' }, [625]),
      ],
      consequences: [
        truce.g({ kind: 'political', text: 'The two clans, with their allies, founded Konoha together.', basis: 'canon' }, [399]),
        truce.g({ kind: 'relationships', text: 'Hashirama and Madara\'s friendship was rekindled — for a time.', basis: 'canon' }, [625]),
        truce.g({ kind: 'long-term', text: 'The truce did not settle the Uchiha\'s distrust of the Senju; Madara carried it into the village.', basis: 'canon' }, [399]),
      ],
      significance: [
        truce.p('The truce shows the founding of Konoha was not inevitable. It depended on one man being willing to die and another being moved by it.', [625]),
        truce.p('It also shows why it was fragile. Madara accepted peace for Hashirama\'s sake, not because he trusted the Senju — and Tobirama\'s mistrust of the Uchiha never went away.', [625]),
      ],
      links: [
        truce.g({ target: 'founding-of-konoha', type: 'caused', nature: 'political', explanation: 'The alliance between the two clans was the basis of the new village.', basis: 'canon' }, [399]),
      ],
      explore: [
        truce.g({ ref: ref.c('tobirama-senju'), reason: 'The truce\'s sceptic — and later the Second Hokage.' }),
        truce.g({ ref: ref.clan('senju'), reason: 'The clan\'s side of the story.' }),
      ],
      keyIdeas: [
        truce.p('The Senju and Uchiha were the strongest, longest-feuding clans of the Warring States.', [399]),
        truce.p('Hashirama\'s offer to die for peace won Madara over.', [625]),
        truce.p('Their alliance founded Konoha — but left the Uchiha\'s distrust unresolved.', [399]),
      ],
      checks: [
        truce.g({ skill: 'causal', prompt: 'What finally convinced Madara to accept peace?', options: ['Hashirama agreed to take his own life to prove his sincerity', 'The Uchiha elders outvoted him', 'Tobirama agreed to step down as Senju heir', 'The daimyō ordered both clans to stop fighting'], answer: 0, explain: 'After his last defeat, Madara said he could only trust Hashirama if he died. Hashirama prepared to do it, and Madara stopped him.' }, [625]),
        truce.g({ skill: 'interpretation', prompt: 'Why was the truce fragile from the start?', options: ['Madara accepted it out of trust in Hashirama, not in the Senju', 'It was never written down', 'Most Uchiha opposed it', 'It excluded the other clans'], answer: 0, explain: 'Many Uchiha wanted peace; Madara was the holdout. He agreed because of Hashirama personally, and his fear of Senju dominance remained.' }, [625]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'founding-of-konoha', kind: 'event', name: 'Founding of Konoha', nameJp: '木ノ葉創設',
    tagline: 'Rival clans lay down arms to build one village.',
    element: 'fire', era: 'founding-era', gate: G.foundingStory, provenance: historyProvenance('https://naruto.fandom.com/wiki/Konohagakure'),
    chronology: { order: 310, certainty: 'approximate', dating: 'relative', note: 'End of the Warring States Period' },
    overview: [
      founding.p('After an age in which shinobi clans fought one another as mercenaries, leading clans of the Land of Fire agreed to form a single village — the model for the hidden villages that followed.'),
      founding.p('The Senju and the Uchiha, with their affiliated clans, built Konohagakure together. Madara named it; Hashirama raised much of it with his Wood Release. The village leader would be called the Hokage.', [625]),
      founding.p('Hashirama wanted Madara to be Hokage. Tobirama insisted the post be chosen by vote, and Hashirama was elected. Madara, increasingly isolated, came to believe the Uchiha would be swallowed by the Senju.', [399, 625]),
    ],
    facts: [founding.g({ label: 'Chronology', value: 'Generations before Part I · exact date unknown' })],
    related: [founding.g(ref.v('konoha')), founding.g(ref.clan('uchiha')), founding.g(ref.clan('senju')), founding.g(ref.c('hashirama-senju'))],
    history: {
      category: 'founding', scale: 'major', canon: ['manga', 'databook'],
      when: [founding.p('Immediately after the Senju–Uchiha truce. No year is given; it is several generations before Part I — the Third Hokage was trained by the first two.', [123, 625])],
      context: [
        founding.p('Shinobi had always served their clans. A village asked something new: that a Senju and an Uchiha serve the same place and the same leader.', [625]),
        founding.p('The alliance was personal. It rested on Hashirama\'s and Madara\'s renewed friendship and on Uchiha who were tired of war, not on settled trust between the clans.', [625]),
      ],
      origins: [
        founding.p('The village grew out of the boys\' dream at the river: a place where children would not need to fight. Hashirama calls it "the real dream".', [625]),
        founding.p('The model spread. Once Konoha existed, other countries built hidden villages of their own, and the Warring States Period came to an end.', [625]),
      ],
      stages: [
        founding.g({ title: 'The alliance', text: 'The Senju, the Uchiha and their affiliated clans agree to build a village.', order: 'confirmed' }, [399]),
        founding.g({ title: 'A name', text: 'Madara names it Konohagakure — the Village Hidden in the Leaves.', order: 'confirmed' }, [625]),
        founding.g({ title: 'The first Hokage', text: 'At Tobirama\'s insistence the leader is elected; Hashirama is chosen over Madara.', order: 'confirmed' }, [625]),
        founding.g({ title: 'Other villages', text: 'Other lands follow with their own hidden villages.', order: 'inferred' }, [625]),
      ],
      participants: [
        founding.g({ ref: ref.c('hashirama-senju'), role: 'leader', note: 'Co-founder; elected First Hokage.' }),
        founding.g({ ref: ref.c('madara-uchiha'), role: 'leader', note: 'Co-founder; named the village. Passed over for Hokage.' }, [625]),
        founding.g({ ref: ref.c('tobirama-senju'), role: 'participant', note: 'Pushed for an elected Hokage, wary of Madara.' }),
        founding.g({ ref: ref.clan('senju'), role: 'participant', note: 'Founding clan.' }),
        founding.g({ ref: ref.clan('uchiha'), role: 'participant', note: 'Founding clan.' }),
      ],
      causes: [
        founding.g({ kind: 'direct', text: 'The Senju–Uchiha truce.', basis: 'canon' }, [399]),
        founding.g({ kind: 'ideological', text: 'A shared wish to protect children from war, voiced by Hashirama and Madara.', basis: 'canon' }, [625]),
        founding.g({ kind: 'long-term', text: 'The exhaustion of the Warring States Period.', basis: 'canon' }, [625]),
      ],
      consequences: [
        founding.g({ kind: 'political', text: 'A new political order: one village per great country, led by a Kage.', basis: 'canon' }, [625]),
        founding.g({ kind: 'leadership', text: 'Hashirama became Hokage, not Madara — the first wound in the founders\' partnership.', basis: 'canon' }, [625]),
        founding.g({ kind: 'social', text: 'Shinobi began to put the village above the clan, an idea Tobirama later built into the Academy, the Anbu and the Chūnin Exams.', basis: 'canon' }, [619]),
        founding.g({ kind: 'generations', text: 'The Uchiha\'s place in the village remained uneasy. Tobirama\'s decision to give them the Military Police was read by some as trust and by others as a way of setting them apart.', basis: 'canon' }, [619]),
      ],
      significance: [
        founding.p('This is the event the series keeps measuring itself against. Each Hokage inherits Hashirama\'s ideal — the "Will of Fire", that the village is a family — and each crisis asks whether the village still lives up to it.', [121, 625]),
        founding.p('It is also the origin of the problem that destroys the Uchiha. The clans joined as equals in name, but the village\'s leadership and its fears rested with the Senju, and the Uchiha felt it.', [399, 619]),
      ],
      links: [
        founding.g({ target: 'first-valley-battle', type: 'contributed-to', nature: 'political', explanation: 'Passed over as Hokage and fearing for his clan, Madara left the village he co-founded and returned to fight it.', basis: 'canon' }, [399]),
        founding.g({ target: 'first-kage-summit', type: 'preceded', nature: 'chronological', explanation: 'Konoha already existed, and held tailed beasts, when the first Kage met.', basis: 'canon' }, [648]),
        founding.g({ target: 'uchiha-downfall', type: 'contributed-to', nature: 'political', explanation: 'The Uchiha\'s uneasy position in the village — the Military Police, the suspicion of the Senju line — began with the founding.', basis: 'interpretation' }, [401, 619]),
      ],
      explore: [
        founding.g({ ref: ref.v('konoha'), reason: 'The village as it is in the story\'s present.' }),
        founding.g({ ref: ref.o('konoha-military-police-force'), reason: 'Tobirama\'s institution for the Uchiha — trust or containment.' }, [619]),
        founding.g({ ref: ref.j('wood-release'), reason: 'The ability that raised the village.' }),
      ],
      keyIdeas: [
        founding.p('Konoha was the first hidden village; others copied it.', [625]),
        founding.p('It was founded by the Senju and Uchiha together, but led by a Senju.', [399]),
        founding.p('The founding ideal — that the village is a family — becomes the "Will of Fire".', [121]),
      ],
      checks: [
        founding.g({ skill: 'causal', prompt: 'Why did Hashirama, not Madara, become the First Hokage?', options: ['Tobirama insisted the Hokage be elected, and the village chose Hashirama', 'Madara refused the title', 'The daimyō appointed Hashirama', 'Madara had already left the village'], answer: 0, explain: 'Hashirama wanted Madara to lead. Tobirama, distrusting Madara, pushed for a vote — and the vote went to Hashirama.' }, [625]),
        founding.g({ skill: 'interpretation', prompt: 'Which long-term problem began with the founding itself?', options: ['The Uchiha\'s uneasy place in a village led by the Senju', 'The rivalry between Konoha and Sunagakure', 'The Nine-Tails\' attack on the village', 'Orochimaru\'s defection'], answer: 0, explain: 'The clans joined as equals, but leadership — and Tobirama\'s distrust — sat with the Senju. That unease runs all the way to the massacre.' }, [619]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'first-valley-battle', kind: 'event', name: 'Madara Against Hashirama', nameJp: '終末の谷の決闘',
    tagline: 'The founders fight with the Nine-Tails between them, and carve a valley.',
    element: 'earth', era: 'founding-era', gate: H.foundingStory, provenance: historyProvenance('https://naruto.fandom.com/wiki/Valley_of_the_End'),
    chronology: { order: 320, certainty: 'established', dating: 'relative', note: 'After Konoha\'s founding, during Hashirama\'s tenure' },
    overview: [
      valley.p('After leaving Konoha, Madara returned to challenge Hashirama one final time, with the Nine-Tails under his control. Their battle reshaped the land and created what would later be called the Valley of the End.', [399]),
      valley.p('Hashirama won. In the version known for decades, Madara died there. Much later the story reveals that Madara had planned for defeat: he survived in secret, and the battle became the starting point of his long plan.', [399, review(601)]),
      valley.p('The fight gave Konoha the Nine-Tails. Hashirama\'s wife, Mito Uzumaki, sealed it inside herself, beginning the line of Konoha\'s jinchūriki.', [500]),
    ],
    facts: [valley.g({ label: 'Place', value: 'The Valley of the End, on the Land of Fire\'s border' })],
    related: [valley.g(ref.l('valley-of-the-end')), valley.g(ref.c('madara-uchiha')), valley.g(ref.c('hashirama-senju')), valley.g(ref.c('kurama'))],
    history: {
      category: 'battle', scale: 'major', canon: ['manga'],
      when: [valley.p('During Hashirama\'s time as Hokage, after Madara left the village. The exact time between the founding and the battle is not given.', [399])],
      context: [
        valley.p('Madara felt the Uchiha\'s position in Konoha shrinking. Hashirama hoped he would serve as his right hand and one day become Second Hokage; Madara believed the title would go to Tobirama, and that this would end badly for his clan.', [399, 625]),
        valley.p('No Uchiha would follow him out of the village. He left alone, judging Konoha a failed experiment.', [399]),
      ],
      origins: [
        valley.p('A stone tablet left by the Sage — altered by Black Zetsu — convinced Madara that the true path to peace lay elsewhere: in the plan that later became the Eye of the Moon.', [681]),
        valley.p('He attacked the village several times before the final fight, and came to it with the Nine-Tails under his Sharingan\'s control.', [399]),
      ],
      stages: [
        valley.g({ title: 'Departure', text: 'Madara abandons Konoha, intending to return and fight Hashirama.', order: 'confirmed' }, [399]),
        valley.g({ title: 'The battle', text: 'Madara fights with the Nine-Tails; Hashirama tries to reason with him as they fight.', order: 'confirmed' }, [399, 626]),
        valley.g({ title: 'The blow', text: 'Exhausted, Madara loses track of a wood clone; Hashirama stabs him from behind.', order: 'confirmed' }, [626]),
        valley.g({ title: 'Aftermath', text: 'Tobirama hides Madara\'s body; Mito seals the Nine-Tails in herself.', order: 'confirmed' }, [500, 681]),
      ],
      participants: [
        valley.g({ ref: ref.c('madara-uchiha'), role: 'initiator', note: 'Returned to fight the friend he founded the village with.' }),
        valley.g({ ref: ref.c('hashirama-senju'), role: 'opponent', note: 'Fought to protect Konoha while still trying to reach Madara.' }),
        valley.g({ ref: ref.c('kurama'), role: 'participant', note: 'The Nine-Tails, under Madara\'s control.' }),
        valley.g({ ref: ref.c('mito-uzumaki'), role: 'participant', note: 'Sealed the Nine-Tails inside herself afterwards.' }, [500]),
      ],
      causes: [
        valley.g({ kind: 'political', text: 'Madara\'s fear that the Senju would dominate the village and the Uchiha.', basis: 'canon' }, [399]),
        valley.g({ kind: 'personal', text: 'His sense of being sidelined, and his belief that Tobirama would succeed Hashirama.', basis: 'canon' }, [625]),
        valley.g({ kind: 'ideological', text: 'A tablet altered by Black Zetsu, which turned Madara toward another kind of peace.', basis: 'canon' }, [681]),
      ],
      consequences: [
        valley.g({ kind: 'military', text: 'Konoha gained the Nine-Tails, sealed in Mito Uzumaki.', basis: 'canon' }, [500]),
        valley.g({ kind: 'long-term', text: 'Madara survived in secret and began the plan that leads to the Fourth Shinobi World War.', basis: 'canon' }, [review(601)]),
        valley.g({ kind: 'social', text: 'The Uchiha who stayed in Konoha remained under the shadow of the man who had attacked it.', basis: 'interpretation' }, [619]),
      ],
      significance: [
        valley.p('The Valley of the End is the story\'s great symbol of broken friendship. Statues of Hashirama and Madara later stand on either side of it — and Naruto and Sasuke fight there twice.', [218, 693]),
      ],
      links: [
        valley.g({ target: 'nine-tails-attack', type: 'related', nature: 'thematic', explanation: 'Both times the Nine-Tails attacked Konoha, it was under an Uchiha\'s Sharingan — which shaped how the village came to see the clan.', basis: 'interpretation' }, [503]),
        valley.g({ target: 'sasuke-departure', type: 'related', nature: 'thematic', explanation: 'Naruto and Sasuke fight at the same valley when Sasuke leaves Konoha.', basis: 'canon' }, [218]),
      ],
      explore: [
        valley.g({ ref: ref.l('valley-of-the-end'), reason: 'The place the battle made.' }),
        valley.g({ ref: ref.c('mito-uzumaki'), reason: 'The first of Konoha\'s Nine-Tails jinchūriki.' }, [500]),
      ],
      keyIdeas: [
        valley.p('Madara left Konoha fearing Senju dominance and returned with the Nine-Tails.', [399]),
        valley.p('The battle created the Valley of the End.', [399]),
        valley.p('Konoha gained the Nine-Tails from it.', [500]),
      ],
      checks: [
        valley.g({ skill: 'causal', prompt: 'How did Konoha come to hold the Nine-Tails?', options: ['Hashirama took it from Madara at the Valley of the End, and Mito sealed it in herself', 'The Sage of Six Paths gave it to the Senju', 'It was won from Kumogakure in the First War', 'It was captured during the Nine-Tails attack'], answer: 0, explain: 'Madara brought the Nine-Tails to his final fight with Hashirama. After Hashirama won, Mito Uzumaki became its host.' }, [500]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'first-kage-summit', kind: 'event', name: 'The First Kage Summit', nameJp: '初の五影会談',
    tagline: 'Hashirama shares out the tailed beasts to balance the new villages.',
    element: 'earth', era: 'founding-era', gate: H.firstKageSummit, provenance: historyProvenance('https://naruto.fandom.com/wiki/Kage_Summit'),
    chronology: { order: 330, certainty: 'uncertain', dating: 'within-period', note: 'During Hashirama\'s tenure; its time relative to the Valley battle is not given' },
    overview: [
      summit.p('Soon after the villages were founded, Hashirama called their leaders together. He offered to give the tailed beasts Konoha had gathered to the other villages, so that no single village would hold too much power.', [648]),
      summit.p('It did not go as he hoped. Tobirama insisted the other villages pay for what they received; the First Kazekage asked for land and money instead of a beast. Hashirama admitted his fear that any agreement would only be temporary — and his hope that a later generation would build a lasting unity.', [648]),
    ],
    facts: [summit.g({ label: 'Called by', value: 'Hashirama Senju' })],
    related: [summit.g(ref.c('hashirama-senju')), summit.g(ref.c('tobirama-senju')), summit.g(ref.c('a-first-raikage'))],
    history: {
      category: 'political', scale: 'minor', canon: ['manga'],
      when: [summit.p('During Hashirama\'s tenure, once the great villages existed. The story does not place it relative to the Valley of the End.', [648])],
      context: [summit.p('Each new village had a Kage, but power was uneven: Konoha had a Hokage with Wood Release and a supply of tailed beasts.', [648])],
      stages: [
        summit.g({ title: 'The offer', text: 'Hashirama proposes to share the tailed beasts among the villages.', order: 'confirmed' }, [648]),
        summit.g({ title: 'Terms', text: 'Tobirama demands payment; the First Kazekage counters with a request for land and money.', order: 'confirmed' }, [648]),
      ],
      participants: [
        summit.g({ ref: ref.c('hashirama-senju'), role: 'leader', note: 'Called the summit to balance power.' }),
        summit.g({ ref: ref.c('tobirama-senju'), role: 'participant', note: 'Insisted the villages pay.' }),
        summit.g({ ref: ref.c('a-first-raikage'), role: 'participant', note: 'One of the first Kage present.' }),
      ],
      consequences: [
        summit.g({ kind: 'military', text: 'Tailed beasts became part of each village\'s strength — and the jinchūriki system spread.', basis: 'inference' }, [648]),
      ],
      significance: [summit.p('Hashirama\'s doubts at this table are answered decades later, when the five villages finally act together in the Fourth War.', [648])],
      links: [
        summit.g({ target: 'fourth-shinobi-world-war', type: 'related', nature: 'political', explanation: 'The unity Hashirama hoped a later generation would build arrives with the Allied Shinobi Forces.', basis: 'interpretation' }, [648]),
      ],
      keyIdeas: [summit.p('Hashirama shared out the tailed beasts to balance power between villages.', [648])],
      checks: [
        summit.g({ skill: 'recall', prompt: 'What did Hashirama fear at the first Kage Summit?', options: ['That any agreement between the villages would only be temporary', 'That the Uchiha would leave Konoha', 'That the tailed beasts would rebel', 'That the daimyō would abolish the villages'], answer: 0, explain: 'He said as much, adding that later generations might achieve a lasting unity.' }, [648]),
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'death-of-tobirama', kind: 'event', name: 'The Second Hokage\'s Last Stand', nameJp: '二代目火影の殉職',
    tagline: 'Tobirama stays behind as a decoy — and names Hiruzen his successor.',
    element: 'water', era: 'first-world-war', gate: H.firstWar, provenance: historyProvenance('https://naruto.fandom.com/wiki/Tobirama_Senju'),
    chronology: { order: 410, certainty: 'established', dating: 'within-period', note: 'During the First Shinobi World War' },
    overview: [
      tobirama.p('During the First Shinobi World War, Tobirama Senju — the Second Hokage — was on a mission with six young shinobi: Hiruzen Sarutobi, Danzō Shimura, Homura Mitokado, Koharu Utatane, Kagami Uchiha and Torifu Akimichi. They were pursued by Kumogakure\'s Kinkaku Force.', [481]),
      tobirama.p('Someone had to stay behind as a decoy and almost certainly die. Hiruzen volunteered; Danzō hesitated. Tobirama went himself, and before leaving named Hiruzen the Third Hokage.', [481]),
    ],
    facts: [tobirama.g({ label: 'Successor', value: 'Hiruzen Sarutobi, Third Hokage' })],
    related: [tobirama.g(ref.c('tobirama-senju')), tobirama.g(ref.c('hiruzen-sarutobi')), tobirama.g(ref.c('danzo-shimura')), tobirama.g(ref.o('escort-unit'))],
    history: {
      category: 'turning-point', scale: 'major', canon: ['manga'],
      when: [tobirama.p('During the First Shinobi World War. This is the only part of the war the manga shows in detail.', [481])],
      context: [
        tobirama.p('Tobirama had spent his time as Hokage building the institutions that made Konoha a village rather than a coalition of clans: the Academy, the Anbu, the Chūnin Exams, the Military Police.', [619]),
        tobirama.p('The young shinobi with him were the first generation raised in the village. Hiruzen and Danzō were friends and rivals; Hiruzen was clearly the more gifted.', [481]),
      ],
      origins: [
        tobirama.p('The manga does not show how the war began or why the team was on this mission. What it shows starts with the pursuit: the Kinkaku Force, Kumogakure\'s elite unit, had found the Second Hokage\'s escort and outnumbered it.', [481]),
        tobirama.p('Tobirama\'s reasoning was the one he had taught: a shinobi protects the village\'s future, and these children were its future. He chose the boy who had volunteered as the one who understood that best.', [481]),
      ],
      stages: [
        tobirama.g({ title: 'Cornered', text: 'The team is tracked by the Kinkaku Force; someone must act as a decoy.', order: 'confirmed' }, [481]),
        tobirama.g({ title: 'The volunteer', text: 'Hiruzen offers to go. Danzō, who could not bring himself to volunteer first, is ashamed and relieved.', order: 'confirmed' }, [481]),
        tobirama.g({ title: 'The succession', text: 'Tobirama goes instead, naming Hiruzen Third Hokage.', order: 'confirmed' }, [481]),
      ],
      participants: [
        tobirama.g({ ref: ref.c('tobirama-senju'), role: 'leader', note: 'Second Hokage; sacrificed himself so the team could escape.' }),
        tobirama.g({ ref: ref.c('hiruzen-sarutobi'), role: 'participant', note: 'Volunteered to stay; named the Third Hokage.' }),
        tobirama.g({ ref: ref.c('danzo-shimura'), role: 'witness', note: 'Hesitated to volunteer — a moment that shaped the rest of his life.' }),
        tobirama.g({ ref: ref.c('kagami-uchiha'), role: 'participant', note: 'An Uchiha in the Second Hokage\'s escort.' }),
        tobirama.g({ ref: ref.c('kinkaku'), role: 'opponent', note: 'His force pursued the team.' }, [525]),
      ],
      causes: [
        tobirama.g({ kind: 'circumstance', text: 'The team was outnumbered and tracked by an elite enemy force.', basis: 'canon' }, [481]),
        tobirama.g({ kind: 'personal', text: 'Tobirama\'s judgement that the village\'s future mattered more than his own life — the idea he called the village\'s will.', basis: 'interpretation' }, [481]),
      ],
      consequences: [
        tobirama.g({ kind: 'leadership', text: 'Hiruzen became Hokage and would lead Konoha through two more world wars.', basis: 'canon' }, [481]),
        tobirama.g({ kind: 'relationships', text: 'Danzō resolved to become Hokage himself one day and built a shadow organisation, Root, inside the Anbu.', basis: 'canon' }, [481, review(285)]),
      ],
      significance: [
        tobirama.p('The scene explains two of the most important figures in Konoha\'s modern history at once: the Hokage who led with compassion, and the elder who believed the village needed someone willing to work in darkness.', [481]),
      ],
      links: [
        tobirama.g({ target: 'third-war', type: 'preceded', nature: 'chronological', explanation: 'Hiruzen, named Hokage here, was still Hokage through the Third War.', basis: 'canon' }, [481]),
        tobirama.g({ target: 'uchiha-downfall', type: 'related', nature: 'personal', explanation: 'Danzō, who hesitated here, is the elder who later orders the massacre.', basis: 'canon' }, [590]),
      ],
      explore: [
        tobirama.g({ ref: ref.c('danzo-shimura'), reason: 'How this moment shaped him.' }),
        tobirama.g({ ref: ref.o('root'), reason: 'The organisation Danzō built.' }),
        tobirama.g({ ref: ref.c('hiruzen-sarutobi'), reason: 'The Third Hokage\'s long tenure begins here.' }),
      ],
      keyIdeas: [
        tobirama.p('Tobirama died as a decoy in the First War and named Hiruzen Third Hokage.', [481]),
        tobirama.p('Danzō\'s hesitation here fed his lifelong rivalry with Hiruzen.', [481]),
      ],
      checks: [
        tobirama.g({ skill: 'relationship', prompt: 'Why does this moment matter so much for Danzō?', options: ['He hesitated to volunteer, and watched Hiruzen be named Hokage instead', 'He was named Tobirama\'s successor but refused', 'He was blamed for the team being found', 'He killed Kinkaku in revenge'], answer: 0, explain: 'Hiruzen volunteered first; Danzō could not. Tobirama chose Hiruzen as Third Hokage, and Danzō spent his life trying to prove himself the stronger leader.' }, [481]),
      ],
    },
  },
];
