import type { AbilityType } from '../content/schema';

/** Each power family's seal: one kanji per family, shared by the phone and the desktop. */
export const FAMILY_KANJI: Record<AbilityType, string> = {
  karma: '楔', dojutsu: '眼', jutsu: '術', 'kekkei-genkai': '血', tool: '科', otsutsuki: '神', transformation: '変', summoning: '召', special: '異',
};
