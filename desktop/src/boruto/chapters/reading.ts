import type { Reader } from '@/boruto/chapters/reader';
import { protectedWording } from '../../../../src/boruto/chapters/guide/protectedWording.ts';
import { adjacent, SERIES, titleFor, type BorutoChapter } from '../../../../src/boruto/content/chapters/index.ts';
import { storyOf, type ReadOptions } from '../../../../src/boruto/content/chapters/story.ts';
import type { BorutoProgress } from '../../../../src/boruto/content/spoilers.ts';

export const sectionNames = {
  overview: 'Overview', moments: 'Moments', explore: 'Explore', context: 'Story context',
};
export type Section = keyof typeof sectionNames;
export const pad = (n: number) => String(n).padStart(2, '0');

export function sectionsFor(reader: Reader): Section[] {
  const keys: Section[] = ['overview'];
  if (reader.story?.moments.length) keys.push('moments');
  if (reader.connections.length || reader.hidden) keys.push('explore');
  if (reader.place || reader.overview) keys.push('context');
  return keys;
}

/** Never use a neighbour's introduction if its chapter or the editor's consequence is locked. */
export function contextFor(chapter: BorutoChapter, reader: Reader, progress: BorutoProgress, options: ReadOptions) {
  const { overview } = reader;
  if (!titleFor(chapter, progress)) return null;
  const { prev, next } = adjacent(chapter);
  const previous = !overview?.before && prev && titleFor(prev, progress) ? storyOf(prev, progress, options) : null;
  const later = next && titleFor(next, progress) === null;
  const following = !overview?.after.length && !overview?.afterHidden && next && !later ? storyOf(next, progress, options) : null;
  const closing = previous?.moments.at(-1)?.essential.join(' ');
  const opening = following?.intro?.text;
  const before = overview?.before ?? (closing && prev ? protectedWording(prev.id, progress)?.(closing) ?? closing : undefined);
  const after = overview?.after.length ? overview.after : opening && next ? [protectedWording(next.id, progress)?.(opening) ?? opening] : [];
  return {
    before, after,
    earlierLabel: previous && prev ? `Previously in ${SERIES[prev.series].code} ${prev.number}` : 'Leading in',
    laterLabel: following && next ? `Next in ${SERIES[next.series].code} ${next.number}` : 'What follows',
    locked: progress.protection && (!!overview?.afterHidden || !!later),
  };
}

export type Stop = { id: string; top: number; section?: Section; moment?: number };
export interface Position {
  top: number;
  width: number;
  height: number;
  anchor: string;
  within: number;
  rail: number;
  focus?: string;
}

/** Coordinates are relative to the scroller's content, including the shell's padding. */
export function locate(stops: Stop[], top: number, height: number, bar: number, maximum: number) {
  const edge = top + bar + 22;
  const probe = edge + Math.min(92, Math.max(0, height - bar) * 0.12);
  const end = maximum > 1 && top >= maximum - 2;
  let section: Section = 'overview';
  let moment = 0;
  let anchor = stops[0];
  for (const stop of stops) {
    if (stop.top <= edge) anchor = stop;
    // Opening the last disclosure can move the page end without moving the reader.
    const threshold = stop.section === 'context' ? Math.max(probe, edge + (height - bar) * 0.26) : probe;
    if (stop.section && (stop.top <= threshold || end)) section = stop.section;
    if (stop.moment && stop.top <= probe) moment = stop.moment;
  }
  return { section, moment: section === 'moments' ? moment : 0, anchor: anchor?.id ?? 'overview', within: edge - (anchor?.top ?? 0) };
}

export function targetTop(stop: Stop, bar: number, maximum: number) {
  if (stop.id === 'overview') return 0;
  return Math.max(0, Math.min(maximum, stop.top - bar - 16));
}

export function restoredTop(position: Position, stops: Stop[], width: number, height: number, bar: number) {
  const stop = stops.find((s) => s.id === position.anchor);
  if (!stop || (position.width === width && position.height === height) || position.top === 0) return position.top;
  return Math.max(0, stop.top + position.within - bar - 22);
}
