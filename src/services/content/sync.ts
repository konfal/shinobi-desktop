import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { CANON_REVISION } from '@/database/content';
import { applySnapshot, useContentStore } from '@/database/contentStore';
import { checkSnapshot, errorsOf, isStaleSnapshot } from '@/database/integrity';
import type { ContentSnapshot } from '@/database/types';
import { persistStorage } from '@/services/storage/persist';

/**
 * Content delivery: bundled snapshot → cached snapshot → remote snapshot.
 * Every snapshot is schema- and integrity-checked before use; an invalid one
 * is ignored and the app keeps what it has. Content updates therefore never
 * need an app release, and the app stays fully usable offline.
 */

const CACHE_KEY = 'shinobi-content-snapshot';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
/** The project's publishable key (`sb_publishable_…`): sent in `apikey` only, never as a Bearer token. */
const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const remoteConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

function validate(payload: unknown): ContentSnapshot {
  const { snapshot, issues } = checkSnapshot(payload);
  const errors = errorsOf(issues);
  if (!snapshot || errors.length) {
    throw new Error(`Rejected content snapshot: ${errors.slice(0, 3).map((e) => `${e.where} ${e.message}`).join('; ')}`);
  }
  if (isStaleSnapshot(snapshot, CANON_REVISION)) {
    throw new Error(`Rejected content snapshot: built before canon revision ${CANON_REVISION} (has ${snapshot.canonRevision ?? 0}); it would undo canon corrections.`);
  }
  return snapshot;
}

/** Applies the cached snapshot if it is valid and newer than the bundled one. */
export async function hydrateFromCache(): Promise<void> {
  try {
    const raw = await persistStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const snapshot = validate(JSON.parse(raw));
    if (snapshot.version > useContentStore.getState().version) applySnapshot(snapshot, 'cache');
  } catch (e) {
    console.warn('[content] ignoring cached snapshot', e);
    await persistStorage.removeItem(CACHE_KEY);
  }
}

/** Latest published snapshot from Supabase (`content_snapshots`, public read). */
export async function fetchLatestSnapshot(): Promise<ContentSnapshot | null> {
  if (!remoteConfigured) return null;
  const url = `${SUPABASE_URL}/rest/v1/content_snapshots?select=version,payload&order=version.desc&limit=1`;
  // A public read: the key alone, with no Authorization header, is the anon role.
  const res = await fetch(url, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY! },
  });
  if (!res.ok) throw new Error(`content_snapshots request failed: ${res.status}`);
  const rows = (await res.json()) as { version: number; payload: unknown }[];
  if (!rows.length) return null;
  const snapshot = validate(rows[0].payload);
  if (snapshot.version !== rows[0].version) throw new Error('snapshot version mismatch');
  return snapshot;
}

/** Background sync. Mount once at the root. */
export function useContentSync() {
  const query = useQuery({
    queryKey: ['content', 'latest'],
    queryFn: fetchLatestSnapshot,
    enabled: remoteConfigured,
    staleTime: 6 * 60 * 60 * 1000,
    retry: 2,
  });

  useEffect(() => {
    const s = query.data;
    if (!s || s.version <= useContentStore.getState().version) return;
    applySnapshot(s, 'remote');
    Promise.resolve(persistStorage.setItem(CACHE_KEY, JSON.stringify(s))).catch(() => {});
  }, [query.data]);

  return query;
}
