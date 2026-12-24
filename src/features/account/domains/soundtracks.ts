/**
 * Soundtrack favourites as synced records: one per track, so adding one on a
 * phone and removing another on a desktop both survive.
 *
 * A favourite this device's catalogue does not know (published later, or still
 * behind this reader's spoiler gate) is kept, not cleaned up: the lists simply
 * do not show it. Nothing else about listening leaves the device (D13).
 */
import type { PlayerState } from '@/features/soundtracks/core/controller';

import { membership } from '../sync/policies.ts';

import { storeDomain, type Binding, type StoreLike } from './support.ts';

export type SoundtracksSlice = Pick<PlayerState, 'favourites'>;

/** Far above the whole catalogue; only there so a damaged account cannot fill the device. */
export const FAVOURITE_LIMIT = 2000;
/** The catalogue's own rule for an id (catalogue/schema.ts). */
const TRACK_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;

const favourites: Binding<SoundtracksSlice> = {
  kind: 'soundtrack.favourite',
  policy: membership,
  deletable: true,
  read: (state) => Object.fromEntries(state.favourites.map((id) => [id, true])),
  apply: (state, incoming) => {
    const next = new Set(state.favourites);
    for (const [id, value] of Object.entries(incoming)) {
      if (value === null) next.delete(id);
      else if (value === true && TRACK_ID.test(id)) next.add(id);
    }
    const list = [...next].slice(0, FAVOURITE_LIMIT);
    return list.length === state.favourites.length && list.every((id, i) => id === state.favourites[i]) ? null : { favourites: list };
  },
};

export const soundtracksDomain = (store: StoreLike<SoundtracksSlice>) => storeDomain('shinobi-soundtracks', store, [favourites]);
