/**
 * Chakra nature relationships. The five-nature cycle (each nature is strong
 * against the next) is established in the series; it describes an advantage,
 * not a guaranteed outcome — the chakra behind each technique still matters.
 */
export type Nature = 'fire' | 'wind' | 'lightning' | 'earth' | 'water';

export const natures: Nature[] = ['fire', 'wind', 'lightning', 'earth', 'water'];

/** `beats[x]` is the nature x has an advantage over. */
const beats: Record<Nature, Nature> = {
  fire: 'wind',
  wind: 'lightning',
  lightning: 'earth',
  earth: 'water',
  water: 'fire',
};

export type Reaction = 'steam' | 'firestorm' | 'shatter' | 'mud' | 'disperse' | 'conduct' | 'scatter' | 'equal';

export interface ClashResult {
  /** Which side holds the established advantage, if any. */
  advantage: 'left' | 'right' | 'none';
  reaction: Reaction;
  headline: string;
  explanation: string;
}

const reactionFor = (a: Nature, b: Nature): Reaction => {
  const pair = [a, b].sort().join('+');
  switch (pair) {
    case 'fire+water': return 'steam';
    case 'fire+wind': return 'firestorm';
    case 'earth+lightning': return 'shatter';
    case 'earth+water': return 'mud';
    case 'lightning+wind': return 'disperse';
    case 'lightning+water': return 'conduct';
    default: return a === b ? 'equal' : 'scatter';
  }
};

const label: Record<Nature, string> = { fire: 'Fire', wind: 'Wind', lightning: 'Lightning', earth: 'Earth', water: 'Water' };

export function clash(left: Nature, right: Nature): ClashResult {
  const reaction = reactionFor(left, right);
  if (left === right) {
    return {
      advantage: 'none', reaction,
      headline: `${label[left]} meets ${label[right]}`,
      explanation: 'Same nature: neither side has an elemental advantage. Chakra strength and skill decide.',
    };
  }
  const advantage = beats[left] === right ? 'left' : beats[right] === left ? 'right' : 'none';
  if (advantage === 'none') {
    return {
      advantage, reaction,
      headline: `${label[left]} meets ${label[right]}`,
      explanation: 'These natures have no direct advantage over each other in the five-nature cycle.',
    };
  }
  const [strong, weak] = advantage === 'left' ? [left, right] : [right, left];
  const why: Record<Nature, string> = {
    fire: 'Fire is fed by wind and consumes it.',
    wind: 'Wind cuts through and disperses lightning.',
    lightning: 'Lightning pierces and shatters earth.',
    earth: 'Earth dams and absorbs water.',
    water: 'Water extinguishes fire.',
  };
  return {
    advantage, reaction,
    headline: `${label[strong]} has the advantage over ${label[weak]}`,
    explanation: `${why[strong]} An advantage is not a guaranteed result — a far stronger technique can overcome it.`,
  };
}
