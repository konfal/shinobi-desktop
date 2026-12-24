import { useMemo } from 'react';
import { create } from 'zustand';

import type { Universe } from '../core/types';
import { selectLibrary, type Filter, type LibraryView, type Sort } from '../library';
import { usePlayer, useVisible } from '../player';

export interface View { filter: Filter; sort: Sort; query: string; scroll: number }
const FRESH: View = { filter: 'all', sort: 'default', query: '', scroll: 0 };
/** Each world's library stays as it was left, for as long as the app is open. */
export const useLibraryView = create<Record<Universe, View>>()(() => ({ naruto: FRESH, boruto: FRESH }));
export const changeView = (u: Universe, v: Partial<View>) => useLibraryView.setState((s) => ({ [u]: { ...s[u], ...v } }));

export function useLibrary(universe: Universe): LibraryView {
  const { tracks, albums } = useVisible();
  const { filter, sort, query } = useLibraryView((s) => s[universe]);
  const favourites = usePlayer((s) => s.favourites);
  const history = usePlayer((s) => s.history[universe]);
  return useMemo(() => selectLibrary({ universe, tracks, albums, filter, sort, query, favourites, history }), [universe, tracks, albums, filter, sort, query, favourites, history]);
}
