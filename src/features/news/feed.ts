import { useEffect } from 'react';
import { create } from 'zustand';

import { persistStorage } from '@/services/storage/persist';
import { mergeEdition, readFeed } from './contract.ts';
import { edition, type Story } from './edition.ts';

export const studioAddress = 'http://127.0.0.1:4769';
export const pairingKey = 'shinobi-press-local-preview';
function pairedStudio() {
  try {
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window && window.localStorage.getItem(pairingKey) === 'on') return studioAddress;
  } catch { /* Local preview requires device storage. */ }
  return undefined;
}
const preview = process.env.NODE_ENV === 'development'
  ? process.env.EXPO_PUBLIC_PRESS_PREVIEW_URL || pairedStudio()
  : undefined;
export const previewUrl = preview && /^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2):\d{2,5}$/.test(preview) ? preview : undefined;
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const connected = !previewUrl && process.env.EXPO_PUBLIC_PRESS_ENABLED === 'true' && Boolean(url && key);
const cache = 'shinobi-press-feed-v1:' + (previewUrl || url || 'local');
/** The news server can also send alerts. Off until Firebase and the push worker are set up. */
export const serverAlerts = connected && process.env.EXPO_PUBLIC_PRESS_PUSH === 'true';
/** Whether news, date and chapter alerts can reach this build at all. */
export const canPush = serverAlerts || Boolean(previewUrl);
export const artUrl = (s: Story) => s.image
  ? (previewUrl ? previewUrl + '/photos/' : url + '/storage/v1/object/public/press-art/') + s.image : undefined;

interface FeedState {
  stories: readonly Story[];
  status: 'bundled' | 'loading' | 'cached' | 'offline' | 'online';
}
export const useFeed = create<FeedState>(() => ({
  stories: edition, status: connected || previewUrl ? 'loading' : 'bundled',
}));

let started = false;
let loading: Promise<void> | null = null;
let previous = '';
async function load() {
  const update = (json: string, status: FeedState['status']) => {
    if (previous !== json) {
      const feed = readFeed(JSON.parse(json));
      previous = json;
      useFeed.setState({ stories: mergeEdition(feed), status });
    } else if (useFeed.getState().status !== status) useFeed.setState({ status });
  };
  if (!started) {
    started = true;
    try {
      const saved = await persistStorage.getItem(cache);
      if (saved) update(saved,'cached');
    } catch { /* Invalid cache leaves the bundled edition intact. */ }
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = previewUrl
      ? await fetch(previewUrl + '/feed', { signal: controller.signal })
      : await fetch(url + '/rest/v1/rpc/press_feed', {
        method: 'POST', headers: { apikey: key!, 'Content-Type': 'application/json' },
        body: '{}', signal: controller.signal,
      });
    if (!response.ok) throw Error('News unavailable');
    const json = await response.text();
    const changed = json !== previous;
    update(json, 'online');
    if (changed) {
      try { await persistStorage.setItem(cache, json); } catch { /* read-only device */ }
    }
  } catch {
    if (useFeed.getState().status !== 'offline') useFeed.setState({ status: 'offline' });
  } finally { clearTimeout(timer); }
}

export function refreshPress() {
  if (!connected && !previewUrl) return Promise.resolve();
  loading ??= load().finally(() => { loading = null; });
  return loading;
}

export function usePressSync() {
  useEffect(() => {
    if (!connected && !previewUrl) return;
    void refreshPress();
    const timer = setInterval(() => void refreshPress(), previewUrl ? 5000 : 180000);
    return () => clearInterval(timer);
  }, []);
}
