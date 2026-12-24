import { parseCatalogue, type SoundtrackCatalogue } from './schema.ts';

/** The newer of two, if it is sound. Anything damaged is ignored and the current catalogue stays. */
export function newestValid(current: SoundtrackCatalogue, raw: unknown): SoundtrackCatalogue {
  try {
    const next = parseCatalogue(raw);
    return next.version > current.version ? next : current;
  } catch {
    return current;
  }
}
