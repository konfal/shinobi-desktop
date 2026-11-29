/**
 * Achievements are derived, never stored: they are recomputed from what the
 * reader has explored and mastered, so they cannot drift or be farmed.
 * Every one rewards curiosity or knowledge; none rewards time spent or
 * repetition. Thresholds are product decisions, not canon.
 */
import { ranks } from './ranks.ts';

export interface AchievementState {
  /** "kind:id" keys of explored entities. */
  discovered: readonly string[];
  /** Mastered question keys ("village:naruto", "bond:…"). */
  mastered: readonly string[];
  quizzes: readonly { correct: number; total: number }[];
  saved: number;
  regions: readonly string[];
  identityComplete: boolean;
}

export interface Achievement {
  key: string;
  title: string;
  kanji: string;
  detail: string;
  /** Unlocking it also unlocks this as a selectable title. */
  grantsTitle?: string;
  /** 0–1 progress towards it. */
  progress: (s: AchievementState) => number;
}

const count = (xs: readonly string[], prefix: string) => xs.reduce((n, x) => (x.startsWith(prefix) ? n + 1 : n), 0);
const ratio = (n: number, of: number) => Math.min(1, n / of);
/** Mastered questions in a category, by question-key prefix. */
const masteredIn = (s: AchievementState, ...prefixes: string[]) => prefixes.reduce((n, p) => n + count(s.mastered, `${p}:`), 0);

export const ACHIEVEMENTS: Achievement[] = [
  { key: 'first-step', title: 'First step', kanji: '始', detail: 'Open your first archive entry.', progress: (s) => ratio(s.discovered.length, 1) },
  { key: 'wanderer', title: 'Wanderer', kanji: '旅', detail: 'Explore 5 villages, places or nations.', grantsTitle: 'Wanderer', progress: (s) => ratio(count(s.discovered, 'village:') + count(s.discovered, 'location:'), 5) },
  { key: 'people-watcher', title: 'People watcher', kanji: '人', detail: 'Open 25 character profiles.', progress: (s) => ratio(count(s.discovered, 'character:'), 25) },
  { key: 'scroll-reader', title: 'Scroll reader', kanji: '巻', detail: 'Study 15 techniques.', grantsTitle: 'Scroll Reader', progress: (s) => ratio(count(s.discovered, 'jutsu:'), 15) },
  { key: 'clan-historian', title: 'Clan historian', kanji: '族', detail: 'Explore 6 clans.', grantsTitle: 'Clan Historian', progress: (s) => ratio(count(s.discovered, 'clan:'), 6) },
  { key: 'chronicler', title: 'Chronicler', kanji: '史', detail: 'Read 5 historical events.', progress: (s) => ratio(count(s.discovered, 'event:'), 5) },
  { key: 'collector', title: 'Keeper of scrolls', kanji: '蔵', detail: 'Save 10 entries for later.', progress: (s) => ratio(s.saved, 10) },
  { key: 'leaf-visitor', title: 'Through the gate', kanji: '門', detail: 'Enter a village in 3D.', progress: (s) => ratio(s.regions.length, 1) },
  { key: 'identity', title: 'A name of your own', kanji: '名', detail: 'Complete your shinobi identity.', progress: (s) => (s.identityComplete ? 1 : 0) },
  { key: 'first-answer', title: 'Pop quiz', kanji: '問', detail: 'Master your first question.', progress: (s) => ratio(s.mastered.length, 1) },
  { key: 'flawless', title: 'Flawless', kanji: '完', detail: 'Finish a quiz of 5 or more without a mistake.', grantsTitle: 'Flawless', progress: (s) => (s.quizzes.some((q) => q.total >= 5 && q.correct === q.total) ? 1 : 0) },
  { key: 'technique-eye', title: 'Technique eye', kanji: '眼', detail: 'Master 20 jutsu and nature questions.', grantsTitle: 'Technique Eye', progress: (s) => ratio(masteredIn(s, 'jutsu-user', 'jutsu-class', 'jutsu-nature', 'nature'), 20) },
  { key: 'bloodlines', title: 'Bloodlines', kanji: '血', detail: 'Master 8 clan questions.', progress: (s) => ratio(masteredIn(s, 'clan', 'clan-jutsu'), 8) },
  { key: 'bonds', title: 'Bonds', kanji: '絆', detail: 'Master 15 advanced lore questions.', grantsTitle: 'Lore Master', progress: (s) => ratio(masteredIn(s, 'bond'), 15) },
  { key: 'scholar', title: 'Scholar', kanji: '学', detail: 'Master 100 questions in total.', grantsTitle: 'Scholar of the Leaf', progress: (s) => ratio(s.mastered.length, 100) },
];

export function unlocked(s: AchievementState): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.progress(s) >= 1);
}

/** Titles the reader may display: reached ranks plus titles granted by achievements. */
export function availableTitles(rankIndex: number, s: AchievementState): string[] {
  return [
    ...ranks.slice(0, rankIndex + 1).map((r) => r.title),
    ...unlocked(s).flatMap((a) => (a.grantsTitle ? [a.grantsTitle] : [])),
  ];
}
