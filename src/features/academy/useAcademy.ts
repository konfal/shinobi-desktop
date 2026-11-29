import { useMemo } from 'react';

import { content, useContentVersion } from '@/database/contentStore';
import { useUser } from '@/store/user';

import { availableTitles, unlocked, type AchievementState } from './achievements';
import { pointsFor, questionPool } from './challenges';
import { rankFor } from './ranks';

/** Everything the Academy shows, derived from the user store and the active content. */
export function useAcademy() {
  const version = useContentVersion();
  const progress = useUser((s) => s.progress);
  const discovered = useUser((s) => s.discovered);
  const mastered = useUser((s) => s.mastered);
  const missed = useUser((s) => s.missed);
  const quizzes = useUser((s) => s.quizzes);
  const saved = useUser((s) => s.saved.length);
  const regions = useUser((s) => s.regions);
  const identity = useUser((s) => s.identity);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuilt when the snapshot version changes
  const pool = useMemo(() => questionPool(content().snapshot, progress), [progress, version]);
  const points = pointsFor(discovered.length, mastered.length);
  const rank = rankFor(points);
  const state: AchievementState = useMemo(() => ({
    discovered, mastered, quizzes, saved, regions,
    identityComplete: !!(identity.name && identity.village && identity.nature && identity.specialization),
  }), [discovered, mastered, quizzes, saved, regions, identity]);
  const achievements = useMemo(() => unlocked(state), [state]);
  const titles = useMemo(() => availableTitles(rank.index, state), [rank.index, state]);

  return { pool, points, rank, state, achievements, titles, identity, mastered, missed };
}
