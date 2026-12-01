/**
 * Splitting a long value across several small items, safely.
 *
 * Used for the Supabase session in SecureStore, where a single item should
 * stay under about 2 KB. A session is rewritten on every token refresh, so a
 * write that is cut short (the app is killed, the keychain refuses) must not
 * be able to leave a half-new, half-old value behind: a torn refresh token
 * reads as a broken session and signs the user out for no reason.
 *
 * So the value is kept in one of two slots, `a` and `b`, and writing goes to
 * whichever slot is *not* in use:
 *
 *   <key>        pointer: "<slot>:<parts>:<length>"
 *   <key>.a.0…n  the pieces of slot a
 *   <key>.b.0…n  the pieces of slot b
 *
 * The pointer is a single item, written last, so until it changes the old
 * value is still complete and readable. A read also checks the piece count
 * and total length against the pointer and reports nothing if they disagree,
 * so a truncated value is never handed back as if it were whole.
 *
 * Pure logic over an injected item store, so it is tested under Node exactly
 * as it runs on a phone.
 */

export interface ItemStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface SessionStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export const CHUNK_SIZE = 1500;
/** How many pieces to clear when the pointer is unreadable. */
const SWEEP = 32;
const MAX_PARTS = 1000;

type Slot = 'a' | 'b';
const SLOTS: readonly Slot[] = ['a', 'b'];

interface Pointer { slot: Slot; parts: number; length: number }

const partKey = (key: string, slot: Slot, i: number) => `${key}.${slot}.${i}`;

function parsePointer(raw: string | null): Pointer | null {
  if (!raw) return null;
  const m = /^([ab]):(\d{1,4}):(\d{1,9})$/.exec(raw);
  if (!m) return null;
  const parts = Number(m[2]);
  const length = Number(m[3]);
  if (parts < 1 || parts > MAX_PARTS) return null;
  return { slot: m[1] as Slot, parts, length };
}

export function chunkedStore(items: ItemStore, chunkSize = CHUNK_SIZE): SessionStore {
  const pointer = async (key: string) => parsePointer(await items.get(key));

  async function clear(key: string, slot: Slot, upTo: number) {
    for (let i = 0; i < upTo; i++) await items.remove(partKey(key, slot, i)).catch(() => {});
  }

  return {
    async getItem(key) {
      try {
        const p = await pointer(key);
        if (!p) return null;
        const pieces: string[] = [];
        for (let i = 0; i < p.parts; i++) {
          const piece = await items.get(partKey(key, p.slot, i));
          // A missing piece means a half-written or half-wiped value: treat it as absent.
          if (piece == null) return null;
          pieces.push(piece);
        }
        const value = pieces.join('');
        // The pointer says how long the whole value should be; anything else is torn.
        if (value.length !== p.length) return null;
        return value;
      } catch (e) {
        console.warn('[account] could not read the stored session', e);
        return null;
      }
    },

    async setItem(key, value) {
      const current = await pointer(key);
      const slot: Slot = current?.slot === 'a' ? 'b' : 'a';
      const pieces: string[] = [];
      for (let i = 0; i < value.length; i += chunkSize) pieces.push(value.slice(i, i + chunkSize));
      if (!pieces.length) pieces.push('');

      // Pieces into the unused slot, then the pointer. Up to that last write
      // the old value is untouched and still the one that will be read.
      for (let i = 0; i < pieces.length; i++) await items.set(partKey(key, slot, i), pieces[i]!);
      await items.set(key, `${slot}:${pieces.length}:${value.length}`);
      // The old slot is only scrap now.
      if (current) await clear(key, current.slot, current.parts);
    },

    async removeItem(key) {
      const current = await pointer(key);
      await items.remove(key).catch(() => {});
      for (const slot of SLOTS) await clear(key, slot, current && current.slot === slot ? current.parts : SWEEP);
    },
  };
}
