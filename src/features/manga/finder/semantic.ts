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

export interface SemanticProvider {
  readonly name: string;
  search(query: string, allowed: [number, number][], k: number, signal?: AbortSignal): Promise<SemanticHit[]>;
}

/** Edge-function client. Uses the public anon key (safe by design); the embedding key stays server-side. */
export class RemoteSemanticProvider implements SemanticProvider {
  readonly name = 'supabase-pgvector';
  constructor(private url: string, private anonKey: string, private timeoutMs = 2500) {}

  async search(query: string, allowed: [number, number][], k: number, signal?: AbortSignal): Promise<SemanticHit[]> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
    signal?.addEventListener('abort', () => ctrl.abort());
    try {
      const res = await fetch(`${this.url.replace(/\/$/, '')}/functions/v1/manga-search`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', apikey: this.anonKey, authorization: `Bearer ${this.anonKey}` },
        body: JSON.stringify({ query, allowed, k }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`semantic search ${res.status}`);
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
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  const enabled = process.env.EXPO_PUBLIC_MANGA_SEMANTIC === '1';
  return url && key && enabled ? new RemoteSemanticProvider(url, key) : null;
}
