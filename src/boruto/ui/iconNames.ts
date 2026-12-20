/**
 * The names of the Boruto universe's icons (drawn in BIcon.tsx). Kept in a
 * file of their own, free of React Native, so pure modules that name an
 * icon (explore/categoryMeta.ts) can be shared with the desktop app.
 */
export type BIconName =
  | 'home' | 'explore' | 'abilities' | 'world' | 'profile'
  | 'search' | 'back' | 'arrow' | 'close' | 'lock' | 'bookmark' | 'bookmarkFilled' | 'check'
  | 'characters' | 'organizations' | 'villages' | 'filter' | 'sort' | 'timeline' | 'atlas' | 'eye' | 'swap' | 'spark'
  | 'clans' | 'teams' | 'events' | 'artifacts' | 'places' | 'graph' | 'plus' | 'minus' | 'target' | 'layers' | 'list' | 'grid';
