import type { Status } from './core/types.ts';

/** Where the mini-player may be, and the room screens leave for it. */
export const MINI_HEIGHT = 58;
export const MINI_GAP = 6;
export type Place = 'tabs' | 'page' | 'none';

const TABS = new Set(['/', '/explore', '/discover', '/academy', '/profile', '/boruto', '/boruto/explore', '/boruto/abilities', '/boruto/world', '/boruto/profile']);
/** The world selector, signing in, and the evidence wall, whose whole surface is dragged. */
const QUIET = /^\/(universe|auth\/.*|account\/(sign-in|sign-up|verify|forgot|reset)|intel\/[^/]+\/wall)$/;

export function placeOf(pathname: string): Place {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  if (TABS.has(path)) return 'tabs';
  return QUIET.test(path) ? 'none' : 'page';
}

/** Something has been chosen and not stopped or put away. Screens keep room for as long as this holds, so nothing jumps with the keyboard. */
export const miniPresent = (s: { hasTrack: boolean; hidden: boolean; status: Status }) => s.hasTrack && !s.hidden && s.status !== 'idle';
/** There is a player, and the listener has put it away: headers and tab bars then offer it back. */
export const miniAway = (s: { hasTrack: boolean; hidden: boolean; status: Status }) => s.hasTrack && s.hidden && s.status !== 'idle';
export const miniShown = (s: { present: boolean; place: Place; keyboard: boolean }) => s.present && s.place !== 'none' && !s.keyboard;
export const miniRoom = (present: boolean) => (present ? MINI_HEIGHT + MINI_GAP : 0);
