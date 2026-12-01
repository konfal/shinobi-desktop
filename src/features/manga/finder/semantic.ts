/**
 * Optional semantic retrieval. The Finder works fully without it (lexical +
 * concepts + entities); when a provider is configured it adds embedding
 * similarity for paraphrased descriptions, fused by rank.
 *
 * The remote provider calls a Supabase Edge Function (`manga-search`, see
 * supabase/functions/). The function holds the embedding API key and queries
 * pgvector with the reader's allowed chapter ranges applied IN SQL, before
 * similarity ranking — so locked chapters cannot be retrieved even remotely.
 * The app sends only the query text and the allowed ranges; no secret keys
 * ship in the app.
 */

export interface SemanticHit { docId: string; similarity: number }

/**
 * Why a semantic request failed. The Finder always falls back to on-device
 * matching, but it must not hide a broken setup behind the same sentence as
 * a dropped connection (Issue F): `auth` and `config` mean the deployment is
 * wrong and retrying will never help.
 */
export type SemanticFailure =
  /** 401/403: the gateway or the function refused this app's key. */
  | 'auth'
  /** 404 / 503 "not configured": the function is not deployed or has no secrets. */
  | 'config'
  /** Any other 4xx/5xx: the function ran and failed. */
  | 'server'
  /** No answer in time, or no connection. */
  | 'network';

export class SemanticError extends Error {
  readonly kind: SemanticFailure;
  readonly status: number | null;
  constructor(kind: SemanticFailure, message: string, status: number | null = null) {
    super(message);
    this.name = 'SemanticError';
    this.kind = kind;
    this.status = status;
  }
}

export function semanticFailureOf(status: number): SemanticFailure {
  if (status === 401 || status === 403) return 'auth';
  if (status === 404 || status === 503) return 'config';
  return 'server';
}

export interface SemanticProvider {
  readonly name: string;
  search(query: string, allowed: [number, number][], k: number, signal?: AbortSignal): Promise<SemanticHit[]>;
}

/**
 * Edge-function client. Uses the project's publishable key (public by design)
 * in the `apikey` header only — it is not a JWT, so it is never sent as a
 * Bearer token. The platform's `verify_jwt` check only understands JWTs, so
 * the function is deployed with it off (supabase/config.toml →
 * [functions.manga-search] verify_jwt = false) and checks the `apikey` against
 * the project's own publishable keys itself. It holds the embedding key and
 * applies the reader's spoiler ranges itself; it reads no user data.
 */
export class RemoteSemanticProvider implements SemanticProvider {
  readonly name = 'supabase-pgvector';
  private readonly url: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number;

  // Written out rather than as parameter properties: the test runner strips
  // types without transforming them, and finder.ts now imports this module.
  constructor(url: string, apiKey: string, timeoutMs = 2500) {
    this.url = url;
    this.apiKey = apiKey;
    this.timeoutMs = timeoutMs;
  }

  async search(query: string, allowed: [number, number][], k: number, signal?: AbortSignal): Promise<SemanticHit[]> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
    signal?.addEventListener('abort', () => ctrl.abort());
    try {
      let res: Response;
      try {
        res = await fetch(`${this.url.replace(/\/$/, '')}/functions/v1/manga-search`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', apikey: this.apiKey },
          body: JSON.stringify({ query, allowed, k }),
          signal: ctrl.signal,
        });
      } catch (e) {
        throw new SemanticError('network', e instanceof Error ? e.message : 'semantic search unreachable');
      }
      if (!res.ok) throw new SemanticError(semanticFailureOf(res.status), `semantic search ${res.status}`, res.status);
      const body = (await res.json()) as { hits?: SemanticHit[] };
      return (body.hits ?? []).filter((h) => typeof h.docId === 'string' && typeof h.similarity === 'number');
    } finally {
      clearTimeout(timer);
    }
  }
}

/** Configured from the same public env vars as content sync; absent → lexical-only mode. */
export function defaultSemanticProvider(): SemanticProvider | null {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const enabled = process.env.EXPO_PUBLIC_MANGA_SEMANTIC === '1';
  return url && key && enabled ? new RemoteSemanticProvider(url, key) : null;
}
