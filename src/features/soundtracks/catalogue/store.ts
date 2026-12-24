import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { create } from 'zustand';

import { useAccount } from '@/features/account/auth';
import { getAccessToken, getSupabase } from '@/services/supabase/client';
import { persistStorage } from '@/services/storage/persist';

import { CACHE_KEY, CATALOGUE_URL, configured, KEY, privateCovers } from '../config.ts';
import bundled from '../content/bundled.json';

import { newestValid } from './newest.ts';
import { parseCatalogue, type SoundtrackCatalogue } from './schema.ts';

/** Bundled, then cached, then published: the same path as the archive's own content, in its own table. */
export const useCatalogue = create<SoundtrackCatalogue>()(() => bundled as SoundtrackCatalogue);

// Only the public catalogue may enter persistent storage.
let shared = useCatalogue.getState();
let personal: { owner: string; ids: Set<string> } | null = null;
const bucket = 'shinobi-personal-ost';

export async function personalSource(id: string): Promise<string | null> {
  const active = personal;
  if (!active?.ids.has(id)) return null;
  const client = getSupabase();
  if (!client || active.owner !== useAccount.getState().userId()) throw new Error('Session ended');
  const { data, error } = await client.storage.from(bucket).createSignedUrl(id + '.mp3', 3600);
  if (error || active !== personal || active.owner !== useAccount.getState().userId()) throw new Error('Private track unavailable');
  return data.signedUrl;
}

async function loadPersonal(owner: string, signal: AbortSignal) {
  const token = await getAccessToken();
  const base = process.env.EXPO_PUBLIC_SUPABASE_URL;
  if (!token || !base || signal.aborted || owner !== useAccount.getState().userId()) return;
  const res = await fetch(base + '/storage/v1/object/authenticated/' + bucket + '/catalogue.json', {
    headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Cache-Control': 'no-store' }, signal,
  });
  if (!res.ok) return;
  const catalogue = parseCatalogue(await res.json());
  if (signal.aborted || owner !== useAccount.getState().userId()) return;
  personal = { owner, ids: new Set(catalogue.tracks.map((t) => t.id)) };
  useCatalogue.setState(catalogue, true);

  // Load separately so a broken cover never delays or hides the music.
  const art = await fetch(base + '/storage/v1/object/authenticated/' + bucket + '/covers-v1.json', {
    headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Cache-Control': 'no-store' }, signal,
  });
  if (!art.ok) return;
  const images: Record<string, unknown> = await art.json();
  if (signal.aborted || owner !== useAccount.getState().userId()) return;
  const albums = catalogue.albums.map((album) => {
    const uri = images[album.id];
    if (typeof uri !== 'string' || !uri.startsWith('data:image/webp;base64,')) return album;
    const name = 'personal:' + album.id;
    privateCovers.set(name, uri);
    return { ...album, art: name };
  });
  useCatalogue.setState({ ...catalogue, albums }, true);
}

function accept(raw: unknown): boolean {
  const now = shared;
  const next = newestValid(now, raw);
  shared = next;
  if (!personal && next !== now) useCatalogue.setState(next, true);
  return next !== now;
}

export async function hydrateCatalogue(): Promise<void> {
  try {
    const raw = await persistStorage.getItem(CACHE_KEY);
    if (raw) accept(JSON.parse(raw));
  } catch { /* A damaged cache is replaced by the next download. */ }
}

async function fetchCatalogue(): Promise<unknown> {
  const res = await fetch(CATALOGUE_URL, { headers: { apikey: KEY } });
  if (!res.ok) throw new Error(`soundtrack catalogue request failed: ${res.status}`);
  const rows = (await res.json()) as { payload: unknown }[];
  return rows[0]?.payload ?? null;
}

/** Mount once at the root. Listening never waits for it. */
export function useCatalogueSync() {
  const owner = useAccount((s) => s.session?.userId);
  useEffect(() => {
    if (!owner || !configured || !CATALOGUE_URL.startsWith('https://')) return;
    const controller = new AbortController();
    void loadPersonal(owner, controller.signal).catch(() => { /* Keep the shared library available. */ });
    return () => {
      controller.abort();
      personal = null;
      privateCovers.clear();
      useCatalogue.setState(shared, true);
    };
  }, [owner]);
  const { data } = useQuery({ queryKey: ['soundtracks', 'catalogue'], queryFn: fetchCatalogue, enabled: configured, staleTime: 6 * 60 * 60 * 1000, retry: 2 });
  useEffect(() => {
    if (data && accept(data)) void Promise.resolve(persistStorage.setItem(CACHE_KEY, JSON.stringify(data))).catch(() => {});
  }, [data]);
}
