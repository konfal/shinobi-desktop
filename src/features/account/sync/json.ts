/**
 * Plain JSON values and a stable fingerprint for them.
 *
 * The sync engine compares records by fingerprint to notice local changes.
 * Fingerprints must not depend on object key order, otherwise re-reading a
 * record that was just written back would look like a new change.
 */
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** JSON.stringify with object keys sorted at every level; `undefined` members are dropped. */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value ?? null);
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? 'null' : stableStringify(v))).join(',')}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

/** 53-bit FNV-1a style hash of the stable form, as base-36 text. */
export function fingerprint(value: unknown): string {
  const text = stableStringify(value);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
  }
  return `${(h2 & 0x1fffff).toString(36)}${h1.toString(36)}:${text.length.toString(36)}`;
}

/** A deep copy that is guaranteed to be plain JSON (drops functions and undefined). */
export function toJson(value: unknown): Json {
  return value === undefined ? null : (JSON.parse(JSON.stringify(value)) as Json);
}

export const sameJson = (a: unknown, b: unknown) => stableStringify(a) === stableStringify(b);
