/**
 * Identifiers and clocks for Journal records.
 *
 * Ids are UUID-shaped (v4 layout) so they can be primary keys in Postgres
 * later, and are generated on the device so records can be created offline.
 * `crypto.getRandomValues` is used when the runtime has it; otherwise
 * Math.random is enough here — ids only need to be unique per user.
 */

const hex = (n: number) => n.toString(16).padStart(2, '0');

function randomBytes(n: number): number[] {
  const g = globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } };
  if (g.crypto?.getRandomValues) return Array.from(g.crypto.getRandomValues(new Uint8Array(n)));
  return Array.from({ length: n }, () => Math.floor(Math.random() * 256));
}

export function newId(): string {
  const b = randomBytes(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = b.map(hex).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Short id for blocks and posts inside one document. */
export function newBlockId(): string {
  return randomBytes(6).map(hex).join('');
}

/** ISO timestamp. Injectable so tests can control time. */
export type Clock = () => string;
export const systemClock: Clock = () => new Date().toISOString();

/** Small stable hash (FNV-1a, 32-bit) used to skip identical version snapshots. */
export function hashText(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}
