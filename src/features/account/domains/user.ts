/**
 * The `shinobi-user` store as synced records: spoiler/reading progress,
 * saved records, the Academy, and which records have been discovered.
 *
 * What is deliberately *not* here (DECISIONS.md → D13): `recent`,
 * `recentSearches` and `heroIndex`. They are this device's short-term memory,
 * not something a reader would want pushed between devices — and `recent`
 * would leak a trail of what someone just looked at.
 *
 * Saved records are one record each (`bookmark.entity|character:itachi`) so
 * adding and removing one is a small change that merges by itself, rather
 * than a whole list that conflicts every time two devices disagree.
 */
import type { AnimeSeries, EntityRef, ReaderProgress } from '@/database/types';
// Type-only: this must not pull the store (and with it expo-sqlite) into a test.
import type { QuizRecord, ShinobiIdentity, useUser } from '@/store/user';

import { applyPlaces, applyProgress, MEDIA, type Medium, type ReadingPlaces, type ReadingPosition } from '../../spoilers/protection.ts';
import type { Json } from '../sync/json.ts';
import { log, membership, questions, readingPlace, readingProgress, union } from '../sync/policies.ts';

import { ONE, storeDomain, stringSet, wholeField, type Binding, type StoreLike } from './support.ts';

/** The fields of `shinobi-user` this domain touches. */
export interface UserSlice {
  progress: ReaderProgress;
  position: ReadingPosition;
  places: ReadingPlaces;
  series: AnimeSeries;
  saved: EntityRef[];
  discovered: string[];
  identity: ShinobiIdentity;
  mastered: string[];
  missed: string[];
  quizzes: QuizRecord[];
  regions: string[];
}

/**
 * `UserState` is not exported from the store, so the slice above is written
 * out by hand. This line makes the compiler check it against the real store:
 * if a field is renamed or its type changes, the build fails here instead of
 * records quietly stopping at a type assertion somewhere in this file.
 */
type StoreState = ReturnType<typeof useUser.getState>;
const _sliceMatchesStore: (s: Pick<StoreState, keyof UserSlice>) => UserSlice = (s) => s;
void _sliceMatchesStore;

/** `shinobi-user`'s own default, so the first scan does not push it as a choice. */
const DEFAULT_PROGRESS: ReaderProgress = { mode: 'manga', chapter: 1 };

const refKey = (r: EntityRef) => `${r.kind}:${r.id}`;

function toRef(value: Json): EntityRef | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const o = value as Record<string, Json>;
  return typeof o.kind === 'string' && typeof o.id === 'string' ? ({ kind: o.kind, id: o.id } as EntityRef) : null;
}

/* ------------------------------------------------------------------ */

/** Spoiler / reading position. One record; the furthest point usually wins. */
const progressBinding: Binding<UserSlice> = wholeField<UserSlice, 'progress'>(
  'reading.progress',
  'progress',
  readingProgress,
  {
    isDefault: (value) => JSON.stringify(value) === JSON.stringify(DEFAULT_PROGRESS),
    coerce: (value) => {
      // A record written by a newer version of the app could say anything;
      // an unusable value is ignored rather than shown as a broken setting.
      if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
      const mode = (value as Record<string, Json>).mode;
      return mode === 'manga' || mode === 'anime' || mode === 'full' ? (value as unknown as ReaderProgress) : undefined;
    },
  },
);
// The spoiler setting is the one record whose key is not `me`: it reads better
// in the table, and the Journal's own progress may join it later.
const progressRecord: Binding<UserSlice> = {
  ...progressBinding,
  read: (state) => ({ spoiler: state.progress as unknown as Json }),
  apply: (state, incoming) => {
    const next = 'spoiler' in incoming ? progressBinding.apply(state, { [ONE]: incoming.spoiler! })?.progress : undefined;
    // Through the same rule as a change made here, so the place it returns to moves with it.
    return next ? applyProgress(state, next) : null;
  },
};

/**
 * The reader's place in each medium, one record each, so a device that only
 * follows the anime can never overwrite a manga chapter. `reading.progress`
 * stays the active setting, and is all that versions before 26 Dec 2026 know:
 * they skip this kind. A place never set has no record.
 */
const placesBinding: Binding<UserSlice> = {
  kind: 'reading.place',
  policy: readingPlace,
  deletable: false,
  read: (state) => Object.fromEntries(MEDIA.flatMap((m) => (state.places?.[m] ? [[m, { n: state.places[m]! } as Json]] : []))),
  apply: (state, incoming) => {
    const places: ReadingPlaces = {};
    for (const m of MEDIA) {
      const v = incoming[m];
      if (v && typeof v === 'object' && !Array.isArray(v) && typeof v.n === 'number') places[m as Medium] = v.n;
    }
    return Object.keys(places).length ? applyPlaces(state, places) : null;
  },
};

/** Saved records: one record per entity, so add and remove merge cleanly. */
const savedBinding: Binding<UserSlice> = {
  kind: 'bookmark.entity',
  policy: membership,
  deletable: true,
  read: (state) => Object.fromEntries((state.saved ?? []).map((r) => [refKey(r), { kind: r.kind, id: r.id } as unknown as Json])),
  apply: (state, incoming) => {
    const saved = [...(state.saved ?? [])];
    let changed = false;
    for (const [key, value] of Object.entries(incoming)) {
      const at = saved.findIndex((r) => refKey(r) === key);
      if (value === null) {
        if (at >= 0) { saved.splice(at, 1); changed = true; }
        continue;
      }
      const ref = toRef(value);
      if (!ref) continue;
      if (at < 0) {
        // Newest first, matching how the store itself adds one.
        saved.unshift(ref);
        changed = true;
      }
    }
    return changed ? { saved } : null;
  },
};

/** The reader's fictional shinobi identity — a choice, so the newer one wins. */
const identityBinding = wholeField<UserSlice, 'identity'>('academy.identity', 'identity', (local, remote) => (local.at > remote.at ? local : remote), {
  isDefault: (value) => !value || (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0),
  coerce: (value) => (value && typeof value === 'object' && !Array.isArray(value) ? (value as unknown as ShinobiIdentity) : undefined),
});

/**
 * Academy questions. Mastered and missed belong together: whether a question
 * is still "missed" depends on whether it has been mastered anywhere, so they
 * are one record rather than two that could disagree.
 */
const questionsBinding: Binding<UserSlice> = {
  kind: 'academy.questions',
  policy: questions,
  deletable: false,
  isDefault: (value) => {
    const o = value as { mastered?: unknown[]; missed?: unknown[] } | null;
    return !o || ((o.mastered?.length ?? 0) === 0 && (o.missed?.length ?? 0) === 0);
  },
  read: (state) => ({
    [ONE]: { mastered: [...(state.mastered ?? [])].sort(), missed: [...(state.missed ?? [])].sort() } as unknown as Json,
  }),
  apply: (_state, incoming) => {
    const value = incoming[ONE];
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const o = value as Record<string, Json>;
    const strings = (x: Json): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);
    const mastered = strings(o.mastered);
    // The policy guarantees this, but a record from elsewhere might not: a
    // question cannot be both mastered and still outstanding.
    const missed = strings(o.missed).filter((k) => !mastered.includes(k));
    return { mastered, missed };
  },
};

/** Quiz results: an append-only log, newest first, capped as the store caps it. */
const quizzesBinding: Binding<UserSlice> = {
  kind: 'academy.quizzes',
  policy: log(
    (entry) => {
      const o = entry as Record<string, Json> | null;
      return `${o?.at ?? ''}|${o?.category ?? ''}|${o?.correct ?? ''}/${o?.total ?? ''}`;
    },
    (entry) => Date.parse(String((entry as Record<string, Json> | null)?.at ?? '')) || 0,
    30,
  ),
  deletable: false,
  isDefault: (value) => Array.isArray(value) && value.length === 0,
  read: (state) => ({ [ONE]: (state.quizzes ?? []) as unknown as Json }),
  apply: (_state, incoming) => {
    const value = incoming[ONE];
    if (!Array.isArray(value)) return null;
    const usable = (entry: Json): boolean => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
      const o = entry as Record<string, Json>;
      return typeof o.at === 'string' && typeof o.category === 'string' && typeof o.correct === 'number' && typeof o.total === 'number';
    };
    const quizzes = value.filter(usable).slice(0, 30) as unknown as QuizRecord[];
    return { quizzes };
  },
};

const regionsBinding = stringSet<UserSlice, 'regions'>('academy.regions', 'regions', union);
const discoveredBinding = stringSet<UserSlice, 'discovered'>('progress.discovered', 'discovered', union);

export const USER_BINDINGS: Binding<UserSlice>[] = [
  progressRecord,
  // After the setting above: when both arrive together, the medium's own record has the last word on its place.
  placesBinding,
  savedBinding,
  identityBinding,
  questionsBinding,
  quizzesBinding,
  regionsBinding,
  discoveredBinding,
];

/** The domain for `shinobi-user`. Pass the real store, or a fake one in tests. */
export const userDomain = (store: StoreLike<UserSlice>) => storeDomain('shinobi-user', store, USER_BINDINGS);
