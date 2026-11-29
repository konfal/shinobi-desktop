import type { Nature, Reaction } from './matchups';

/** Visual language per chakra nature — drawn from the design tokens' element palette. */
export interface NatureLook {
  beam: string;
  particle: string;
  shape: 'ember' | 'streak' | 'bolt' | 'block' | 'droplet';
  /** Vertical fan-out of the stream, as a fraction of stage height. */
  spread: number;
  size: number;
  speed: number;
}

export const looks: Record<Nature, NatureLook> = {
  fire: { beam: 'rgba(240,116,58,0.55)', particle: '#FFB46A', shape: 'ember', spread: 0.16, size: 2.6, speed: 0.9 },
  water: { beam: 'rgba(43,179,201,0.5)', particle: '#9BE7F2', shape: 'droplet', spread: 0.1, size: 3.2, speed: 0.7 },
  wind: { beam: 'rgba(214,232,246,0.35)', particle: '#F2F7FC', shape: 'streak', spread: 0.12, size: 1.2, speed: 1.4 },
  lightning: { beam: 'rgba(120,185,255,0.55)', particle: '#DDEEFF', shape: 'bolt', spread: 0.06, size: 1.6, speed: 1.6 },
  earth: { beam: 'rgba(184,145,63,0.45)', particle: '#C9A86B', shape: 'block', spread: 0.08, size: 4, speed: 0.55 },
};

export const reactionColor: Record<Reaction, string> = {
  steam: '#E8F1F7',
  firestorm: '#FFB25A',
  shatter: '#D8B97A',
  mud: '#8C7A52',
  disperse: '#DDEBFA',
  conduct: '#9FD8FF',
  scatter: '#B8C4D2',
  equal: '#FFFFFF',
};

export const reactionLabel: Record<Reaction, string> = {
  steam: 'Steam erupts where they meet',
  firestorm: 'The wind feeds the flames',
  shatter: 'Stone splinters under the current',
  mud: 'The water sinks into earth',
  disperse: 'The current is cut apart',
  conduct: 'The current races through the water',
  scatter: 'Both techniques scatter on impact',
  equal: 'Equal natures collide head-on',
};
