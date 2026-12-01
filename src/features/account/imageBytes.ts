/**
 * The bytes of a profile picture, and proof that they are a picture.
 *
 * Why this exists (Nov 2026, Issue C): the first avatar uploaded from an
 * Android phone reached the `avatars` bucket as a 14-byte object that no
 * image viewer could open. The picker had read the resized file back with
 * `fetch(file://…).blob()` and handed that React Native Blob to `fetch` as the
 * request body. A React Native Blob is a handle to bytes held natively, not
 * the bytes themselves, and Expo's `fetch` has to turn it into bytes in JS on
 * the way out; whatever it produced was not the JPEG. Nothing checked.
 *
 * So the picture now travels as plain bytes from start to finish:
 *   expo-image-manipulator → base64 string → `base64ToBytes` → Uint8Array,
 * and `sniffImageType` checks those bytes really start like a JPEG, PNG or
 * WebP *before* anything is uploaded. No Blob, no file URI and no string ever
 * reaches the request body.
 *
 * Pure functions with no platform imports, so they run under Node in tests
 * and on desktop unchanged.
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const LOOKUP = (() => {
  const t = new Int16Array(128).fill(-1);
  for (let i = 0; i < ALPHABET.length; i++) t[ALPHABET.charCodeAt(i)] = i;
  // URL-safe alphabet too, so either form decodes.
  t['-'.charCodeAt(0)] = 62;
  t['_'.charCodeAt(0)] = 63;
  return t;
})();

/**
 * Decodes base64 (standard or URL-safe; whitespace, padding and a
 * `data:…;base64,` prefix are all tolerated). Throws on any other character,
 * so a corrupted string fails loudly instead of becoming a broken image.
 */
export function base64ToBytes(input: string): Uint8Array {
  let s = input;
  const comma = s.indexOf(',');
  if (s.startsWith('data:') && comma !== -1) s = s.slice(comma + 1);
  s = s.replace(/[\s=]+/g, '');
  if (s.length % 4 === 1) throw new Error('base64 input has an impossible length');

  const out = new Uint8Array(Math.floor((s.length * 3) / 4));
  let o = 0;
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const v = c < 128 ? LOOKUP[c] : -1;
    if (v < 0) throw new Error(`base64 input has an invalid character at ${i}`);
    buffer = (buffer << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (buffer >> bits) & 0xff;
    }
  }
  return o === out.length ? out : out.subarray(0, o);
}

export type SniffedImage = 'image/jpeg' | 'image/png' | 'image/webp';

/** The image format the bytes actually are, from their first bytes; null if none of the three. */
export function sniffImageType(bytes: Uint8Array): SniffedImage | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) return 'image/png';
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && // RIFF
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50 // WEBP
  ) return 'image/webp';
  return null;
}

/**
 * Whatever a caller handed over as an image body, as bytes. A browser Blob
 * (desktop) is read with `arrayBuffer()`; anything else that is not already
 * binary — a string, a URI, an object — is refused rather than sent.
 */
export async function bodyBytes(body: unknown): Promise<Uint8Array> {
  if (body instanceof Uint8Array) return body;
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  if (ArrayBuffer.isView(body)) return new Uint8Array(body.buffer, body.byteOffset, body.byteLength);
  if (body && typeof body === 'object' && typeof (body as Blob).arrayBuffer === 'function') {
    return new Uint8Array(await (body as Blob).arrayBuffer());
  }
  throw new TypeError('the picture is not binary data');
}

/**
 * The exact bytes as a standalone ArrayBuffer — what both React Native's and
 * Expo's `fetch` send verbatim — never a view onto a larger buffer.
 */
export function exactBuffer(bytes: Uint8Array): ArrayBuffer {
  if (bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength && bytes.buffer instanceof ArrayBuffer) return bytes.buffer;
  return bytes.slice().buffer as ArrayBuffer;
}
