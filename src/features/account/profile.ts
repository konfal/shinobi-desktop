/**
 * The private profile: username and optional picture.
 *
 * Row-level security means every call here is scoped to the signed-in user by
 * the database, not by a filter in this file (migration 0007): a request with
 * someone else's token sees and changes nothing of this account's.
 *
 * Who decides what:
 * - `usernameStatus()` is *feedback only*. It answers what the server thinks
 *   right now, which a form shows while someone types.
 * - `rename()` is the decision, and it is the unique index that makes it. A
 *   name that looked free a second ago can still be refused here, and that
 *   refusal is the answer (DECISIONS.md → D5).
 *
 * Avatars live in the private `avatars` bucket under `<user id>/…`, and the
 * profile stores that *path*, never a URL: a signed URL expires, and a public
 * one would make a private profile picture public for ever. Replacing a
 * picture uploads the new file, points the profile at it, and only then
 * deletes the old one — so the profile never points at a file that is gone.
 */
import { AuthFailure, classify } from './authBackend.ts';
import { bodyBytes, exactBuffer, sniffImageType } from './imageBytes.ts';
import type { UsernameStatus } from './validation.ts';

export interface Profile {
  id: string;
  username: string;
  /** Object path in the private `avatars` bucket, or null. */
  avatarPath: string | null;
  createdAt: string;
  updatedAt: string;
}

/** What the bucket is configured to accept (0007). */
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AvatarType = (typeof AVATAR_TYPES)[number];

/** Avatars are displayed through a short-lived signed URL. */
export const AVATAR_URL_TTL_SECONDS = 60 * 60;

export interface AvatarUpload {
  /**
   * The image itself, as bytes (an ArrayBuffer on a phone, from avatarPicker)
   * or a browser Blob (desktop). Never a URI or a React Native Blob.
   */
  body: Blob | ArrayBuffer | Uint8Array;
  contentType: AvatarType;
  /** Checked before anything is sent, so the server's own limit is never the first "no". */
  byteLength: number;
}

export interface ProfileOptions {
  url: string;
  /** The project's publishable key. Sent in `apikey` only, never as a Bearer token. */
  apiKey: string;
  accessToken: () => Promise<string | null>;
  userId: () => string | null;
  fetchImpl?: typeof fetch;
  /** Injected so a test can predict the avatar's file name. */
  now?: () => number;
}

interface ProfileRow {
  id?: unknown;
  username?: unknown;
  avatar_path?: unknown;
  created_at?: unknown;
  updated_at?: unknown;
}

function toProfile(row: unknown): Profile | null {
  if (!row || typeof row !== 'object') return null;
  const r = row as ProfileRow;
  if (typeof r.id !== 'string' || typeof r.username !== 'string') return null;
  return {
    id: r.id,
    username: r.username,
    avatarPath: typeof r.avatar_path === 'string' && r.avatar_path ? r.avatar_path : null,
    createdAt: typeof r.created_at === 'string' ? r.created_at : '',
    updatedAt: typeof r.updated_at === 'string' ? r.updated_at : '',
  };
}

const STATUSES: readonly string[] = ['available', 'taken', 'invalid', 'reserved'];

export interface ProfileService {
  /** The signed-in user's own profile, or null if there is somehow no row. */
  read(): Promise<Profile | null>;
  /** Deletes objects from the avatars bucket. Used by replacement and by account deletion. */
  deleteFiles(paths: string[]): Promise<void>;
  /** Advisory check for a form, signed in or not. Never treat 'available' as a reservation. */
  usernameStatus(candidate: string): Promise<UsernameStatus>;
  /** Changes the username; the database decides. Throws `AuthFailure` on refusal. */
  rename(username: string): Promise<Profile>;
  /** Uploads a new picture, points the profile at it, removes the old one. */
  setAvatar(upload: AvatarUpload): Promise<Profile>;
  /** Clears the picture and deletes the file. */
  removeAvatar(): Promise<Profile>;
  /** A short-lived URL for displaying a stored picture, or null if there is none. */
  avatarUrl(path: string | null, ttlSeconds?: number): Promise<string | null>;
  /** Every stored file of this account, for the deletion step (Phase 5.6). */
  listAvatarFiles(): Promise<string[]>;
}

export function supabaseProfiles(options: ProfileOptions): ProfileService {
  const base = options.url.replace(/\/+$/, '');
  const doFetch = options.fetchImpl ?? fetch;
  const clock = options.now ?? Date.now;

  /**
   * The project key always goes in `apikey`. `Authorization` carries the
   * signed-in user's access token and nothing else: a publishable key is not
   * a JWT and must never be sent as one (D17).
   *
   * `anonymous` is only for `username_status`, the one call the database lets
   * a signed-out caller make (the sign-up form needs it). Signed out, that
   * request has no Authorization header at all, and the gateway treats it as
   * the anon role. Everything else requires a session and fails without
   * making a request.
   */
  async function authHeaders(anonymous = false): Promise<Record<string, string>> {
    const token = await options.accessToken();
    if (!token && !anonymous) throw new AuthFailure('session_expired', 'You have been signed out. Sign in again to continue.');
    return token ? { apikey: options.apiKey, Authorization: `Bearer ${token}` } : { apikey: options.apiKey };
  }

  function mine(): string {
    const uid = options.userId();
    if (!uid) throw new AuthFailure('session_expired', 'You have been signed out. Sign in again to continue.');
    return uid;
  }

  async function call(path: string, init: RequestInit = {}, extraHeaders: Record<string, string> = {}, anonymous = false): Promise<Response> {
    const headers = { ...(await authHeaders(anonymous)), ...extraHeaders };
    let res: Response;
    try {
      res = await doFetch(`${base}${path}`, { ...init, headers });
    } catch (e) {
      throw new AuthFailure('network', 'SHINOBI could not reach the server. Check your connection and try again.', e);
    }
    if (res.ok) return res;
    const body = await res.text().catch(() => '');
    // One error vocabulary for the whole account system: the same classifier
    // that reads sign-in failures reads the profile constraints by name.
    throw classify({ message: body || `Request failed with ${res.status}`, status: res.status });
  }

  const jsonHeaders = { 'Content-Type': 'application/json' };

  async function read(): Promise<Profile | null> {
    const res = await call(`/rest/v1/profiles?select=id,username,avatar_path,created_at,updated_at&id=eq.${mine()}&limit=1`);
    const rows: unknown = await res.json().catch(() => null);
    if (!Array.isArray(rows)) throw new Error('profiles did not answer with a list of rows');
    return rows.length ? toProfile(rows[0]) : null;
  }

  async function deleteFiles(paths: string[]): Promise<void> {
    if (!paths.length) return;
    await call('/storage/v1/object/avatars', {
      method: 'DELETE',
      body: JSON.stringify({ prefixes: paths }),
    }, jsonHeaders);
  }

  async function patchProfile(body: Record<string, unknown>, what: string): Promise<Profile> {
    const res = await call(`/rest/v1/profiles?id=eq.${mine()}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }, { ...jsonHeaders, Prefer: 'return=representation' });
    const rows: unknown = await res.json().catch(() => null);
    const profile = Array.isArray(rows) ? toProfile(rows[0]) : null;
    if (!profile) throw new Error(`the profile did not come back after ${what}`);
    return profile;
  }

  /**
   * Reads the stored object's metadata (`GET /storage/v1/object/info/…`).
   * Refuses on a missing object or a size that differs from what was sent.
   * If the server answers in a shape without a size, the bytes were already
   * proven to be an image before upload, so that is logged, not fatal.
   */
  async function verifyStored(path: string, expected: number): Promise<void> {
    let res: Response;
    try {
      res = await call(`/storage/v1/object/info/avatars/${path}`);
    } catch (e) {
      const failure = e instanceof AuthFailure ? e : classify(e);
      if (failure.code === 'network' || failure.code === 'session_expired') throw failure;
      // 400/404 from storage: the object the upload reported is not there.
      throw new AuthFailure('unknown', 'The picture did not arrive intact. Nothing was changed; try again.', e);
    }
    const info: unknown = await res.json().catch(() => null);
    const i = info as { size?: unknown; metadata?: { size?: unknown; contentLength?: unknown } } | null;
    const size = typeof i?.size === 'number' ? i.size
      : typeof i?.metadata?.size === 'number' ? i.metadata.size
        : typeof i?.metadata?.contentLength === 'number' ? i.metadata.contentLength : null;
    if (size === null) {
      console.warn('[account] storage did not report the stored picture size; the bytes were checked before upload');
      return;
    }
    if (size !== expected) {
      console.warn('[account] the stored picture size does not match what was sent', { sent: expected, stored: size });
      throw new AuthFailure('unknown', 'The picture did not arrive intact. Nothing was changed; try again.');
    }
  }

  return {
    read,
    deleteFiles,

    async usernameStatus(candidate) {
      const res = await call('/rest/v1/rpc/username_status', {
        method: 'POST',
        body: JSON.stringify({ candidate }),
      }, jsonHeaders, true);
      const value: unknown = await res.json().catch(() => null);
      if (typeof value !== 'string' || !STATUSES.includes(value)) {
        throw new Error(`username_status answered something unexpected: ${JSON.stringify(value)}`);
      }
      return value as UsernameStatus;
    },

    async rename(username) {
      return patchProfile({ username }, 'the username was changed');
    },

    async setAvatar(upload) {
      if (!AVATAR_TYPES.includes(upload.contentType)) {
        throw new AuthFailure('unknown', 'That kind of image cannot be used as a profile picture. Use a JPEG, PNG or WebP.');
      }
      if (upload.byteLength > AVATAR_MAX_BYTES) {
        throw new AuthFailure('unknown', 'That picture is too large. Choose one under 2 MB.');
      }
      if (upload.byteLength <= 0) {
        throw new AuthFailure('unknown', 'That image file is empty.');
      }

      // What is sent is the bytes themselves, checked here — not whatever the
      // caller claims (Issue C: a 14-byte non-image once reached the bucket).
      let bytes: Uint8Array;
      try {
        bytes = await bodyBytes(upload.body);
      } catch (e) {
        throw new AuthFailure('unknown', 'That picture could not be read. Try another one.', e);
      }
      if (bytes.byteLength === 0) throw new AuthFailure('unknown', 'That image file is empty.');
      if (bytes.byteLength > AVATAR_MAX_BYTES) throw new AuthFailure('unknown', 'That picture is too large. Choose one under 2 MB.');
      const actual = sniffImageType(bytes);
      if (actual !== upload.contentType) {
        throw new AuthFailure('unknown', actual
          ? 'That picture is not in the format it claims to be. Try another one.'
          : 'That file is not a picture SHINOBI can use. Use a JPEG, PNG or WebP.');
      }

      const uid = mine();
      const extension = upload.contentType === 'image/png' ? 'png' : upload.contentType === 'image/webp' ? 'webp' : 'jpg';
      // The timestamp makes each upload a new object, so a cached signed URL
      // of the old picture can never show the new one or the other way round.
      const path = `${uid}/avatar-${clock()}.${extension}`;

      const previous = (await read())?.avatarPath ?? null;

      await call(`/storage/v1/object/avatars/${path}`, {
        method: 'POST',
        body: exactBuffer(bytes),
      }, { 'Content-Type': upload.contentType, 'x-upsert': 'true', 'cache-control': '3600' });

      // Trust, but verify: the profile is only pointed at an object whose
      // stored size is exactly what was sent. A mismatch means the transport
      // altered the body; the object is removed and nothing else changes.
      try {
        await verifyStored(path, bytes.byteLength);
      } catch (e) {
        await deleteFiles([path]).catch(() => {});
        throw e;
      }

      let profile: Profile;
      try {
        profile = await patchProfile({ avatar_path: path }, 'the picture was stored');
      } catch (e) {
        // The profile still points at the old picture, so clear up the new file.
        await deleteFiles([path]).catch(() => {});
        throw e;
      }

      // Only now is the old file unreachable; a failure here wastes space but
      // breaks nothing, so it is logged rather than reported.
      if (previous && previous !== path) {
        await deleteFiles([previous]).catch((e) => console.warn('[account] could not delete the previous profile picture', e));
      }
      return profile;
    },

    async removeAvatar() {
      const previous = (await read())?.avatarPath ?? null;
      const profile = await patchProfile({ avatar_path: null }, 'the picture was removed');
      // The profile no longer refers to it, so losing this call leaves no broken link.
      if (previous) await deleteFiles([previous]).catch((e) => console.warn('[account] could not delete the profile picture file', e));
      return profile;
    },

    async avatarUrl(path, ttlSeconds = AVATAR_URL_TTL_SECONDS) {
      if (!path) return null;
      const res = await call(`/storage/v1/object/sign/avatars/${path}`, {
        method: 'POST',
        body: JSON.stringify({ expiresIn: ttlSeconds }),
      }, jsonHeaders);
      const body: unknown = await res.json().catch(() => null);
      const signed = (body as { signedURL?: unknown; signedUrl?: unknown } | null);
      const relative = typeof signed?.signedURL === 'string' ? signed.signedURL : typeof signed?.signedUrl === 'string' ? signed.signedUrl : null;
      if (!relative) return null;
      return relative.startsWith('http') ? relative : `${base}/storage/v1${relative.startsWith('/') ? '' : '/'}${relative}`;
    },

    async listAvatarFiles() {
      const uid = mine();
      const res = await call('/storage/v1/object/list/avatars', {
        method: 'POST',
        body: JSON.stringify({ prefix: `${uid}/`, limit: 1000 }),
      }, jsonHeaders);
      const rows: unknown = await res.json().catch(() => null);
      if (!Array.isArray(rows)) return [];
      return rows
        .map((r) => (r && typeof r === 'object' ? (r as { name?: unknown }).name : null))
        .filter((n): n is string => typeof n === 'string' && n.length > 0)
        .map((n) => `${uid}/${n}`);
    },
  };
}
