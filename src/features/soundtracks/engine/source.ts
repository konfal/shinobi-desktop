import type { Failure } from '../core/types.ts';

/** Turns a track id into a playable link. Links are short-lived and never saved. */
export class SourceError extends Error {
  readonly reason: Failure;
  constructor(reason: Failure) { super(`soundtrack ${reason}`); this.reason = reason; }
}
export interface SourceResolver { resolve(trackId: string): Promise<string>; forget(trackId: string): void }
interface Deps { /** null: this build has no server. */ base: string | null; key: string; fetch: typeof fetch; now: () => number }

/** A link is renewed this long before it ends, so a track that starts with it can also finish with it. */
const MARGIN = 5 * 60_000;
const TIMEOUT = 12_000;

export function createSourceResolver({ base, key, fetch, now }: Deps): SourceResolver {
  if (!base) return { resolve: () => Promise.reject(new SourceError('unavailable')), forget() {} };
  const service = base;
  const kept = new Map<string, { link: Promise<string>; until: number }>();
  const host = new URL(service).origin;

  async function ask(trackId: string, entry: { until: number }): Promise<string> {
    let res: Response;
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), TIMEOUT);
    try {
      res = await fetch(service, { method: 'POST', headers: { 'content-type': 'application/json', apikey: key }, body: JSON.stringify({ id: trackId }), signal: stop.signal });
    } catch { throw new SourceError('network'); } finally { clearTimeout(timer); }
    if (res.status === 400 || res.status === 404) throw new SourceError('unavailable');
    if (!res.ok) throw new SourceError('network');
    const body = (await res.json().catch(() => null)) as { url?: unknown; expiresAt?: unknown } | null;
    // Only this project's own storage is ever played, whatever the answer says.
    if (typeof body?.url !== 'string' || !body.url.startsWith(`${host}/`)) throw new SourceError('unavailable');
    entry.until = (Date.parse(String(body.expiresAt)) || now()) - MARGIN;
    return body.url;
  }

  return {
    resolve(trackId) {
      const had = kept.get(trackId);
      if (had && now() < had.until) return had.link;
      const entry = { link: Promise.resolve(''), until: Infinity };
      entry.link = ask(trackId, entry);
      entry.link.catch(() => { if (kept.get(trackId) === entry) kept.delete(trackId); });
      kept.set(trackId, entry);
      return entry.link;
    },
    forget(trackId) { kept.delete(trackId); },
  };
}

/** The local test-music server, in development builds only and on this computer only. */
export function devBase(value: string | undefined, development: boolean): string | null {
  return development && value && /^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/.test(value) ? value : null;
}
