import { useMemo } from 'react';

import { content, useContentVersion } from '@/database/contentStore';
import { useUser } from '@/store/user';

import type { ContentSnapshot, ReaderProgress } from '@/database/types';

import { availableTitles, unlocked, type AchievementState } from './achievements';
import { pointsFor, questionPool, type Question } from './challenges';
import { rankFor } from './ranks';

/**
 * The question pool for a snapshot and spoiler setting, kept between screens:
 * the Academy tab, the identity screen and every quiz read the same pool, and
 * building it walks the whole archive.
 */
let cached: { snapshot: ContentSnapshot; progress: string; pool: Question[] } | undefined;
function sharedPool(snapshot: ContentSnapshot, progress: ReaderProgress): Question[] {
  const key = JSON.stringify(progress);
  if (cached?.snapshot !== snapshot || cached.progress !== key) cached = { snapshot, progress: key, pool: questionPool(snapshot, progress) };
  return cached.pool;
}

/** Everything the Academy shows, derived from the user store and the active content. */
export function useAcademySummary() {
  const discovered = useUser((s) => s.discovered);
  const mastered = useUser((s) => s.mastered);
  const missed = useUser((s) => s.missed);
  const quizzes = useUser((s) => s.quizzes);
  const saved = useUser((s) => s.saved.length);
  const regions = useUser((s) => s.regions);
  const identity = useUser((s) => s.identity);

  const points = pointsFor(discovered.length, mastered.length);
  const rank = rankFor(points);
  const state: AchievementState = useMemo(() => ({
    discovered, mastered, quizzes, saved, regions,
    identityComplete: !!(identity.name && identity.village && identity.nature && identity.specialization),
  }), [discovered, mastered, quizzes, saved, regions, identity]);
  const achievements = useMemo(() => unlocked(state), [state]);
  const titles = useMemo(() => availableTitles(rank.index, state), [rank.index, state]);

  return { points, rank, state, achievements, titles, identity, mastered, missed };
}

// The question pool walks the entire archive. The visible identity and
// rank challenges don't need it, so defer it with the lower quiz section.
export function useQuestionPool() {
  const version = useContentVersion();
  const progress = useUser((s) => s.progress);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuilt when the snapshot version changes
  return useMemo(() => sharedPool(content().snapshot,progress), [progress,version]);
}
export function useAcademy() {
  const summary=useAcademySummary();
  const pool=useQuestionPool();
  return { ...summary,pool };
}
