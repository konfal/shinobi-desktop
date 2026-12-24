import type { Track } from './types.ts';

/** Case, accents, apostrophes, long vowels and punctuation all read the same. Japanese is kept. */
export function fold(text: string): string {
  return text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/['’‘`´]/g, '').replace(/ou|oo/g, 'o').replace(/uu/g, 'u')
    .normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

/** One edit away (a slip of the thumb), for words long enough that this is not a guess. */
function near(word: string, target: string): boolean {
  if (word.length < 5 || Math.abs(word.length - target.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < word.length && j < target.length) {
    if (word[i] === target[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (word[i] === target[j + 1] && word[i + 1] === target[j]) { i += 2; j += 2; continue; }
    if (word.length >= target.length) i++;
    if (target.length >= word.length) j++;
  }
  return edits + (word.length - i) + (target.length - j) <= 1;
}

/** Every word must match somewhere; titles count most. Ties keep the collection's order. */
export function searchTracks(tracks: readonly Track[], query: string): Track[] {
  const words = fold(query).split(' ').filter(Boolean);
  if (!words.length) return [...tracks];
  const scored: { t: Track; score: number }[] = [];
  for (const t of tracks) {
    const titles = [t.title, t.nativeTitle ?? '', ...(t.altTitles ?? [])].map(fold).join(' ');
    const rest = [t.artist, t.album, t.series, ...t.moods].map(fold).join(' ');
    let score = 0;
    for (const w of words) {
      if (titles.split(' ').some((x) => x.startsWith(w))) score += 4;
      else if (titles.includes(w)) score += 3;
      else if (rest.includes(w)) score += 2;
      else if (`${titles} ${rest}`.split(' ').some((x) => near(w, x))) score += 1;
      else { score = 0; break; }
    }
    if (score) scored.push({ t, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.t);
}
