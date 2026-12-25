import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { create } from "zustand";

import { persistStorage } from "@/services/storage/persist";

import {
  CACHE_KEY,
  CATALOGUE_URL,
  configured,
  KEY,
  privateCovers,
} from "../config.ts";

import bundled from "../content/bundled.json";

import { createLoader, FIRST, Unusable, type LibraryState, type Loader } from "./loader.ts";
import { newestValid } from "./newest.ts";
import type { SoundtrackCatalogue } from "./schema.ts";

/**
 * Bundled, cached, then published catalogue.
 * Available to all users, including guests.
 */
export const useCatalogue = create<SoundtrackCatalogue>()(
  () => bundled as SoundtrackCatalogue,
);

let shared = useCatalogue.getState();

let publicLibrary: {
  ids: Set<string>;
  list: SoundtrackCatalogue;
} | null = null;

/** The public list as last downloaded. */
const PUBLIC_CACHE = CACHE_KEY + "-public";

const bucket = "shinobi-personal-ost";

/**
 * Build a public Supabase Storage URL.
 * No authentication or signed URL is required.
 */
function publicStorageUrl(path: string): string | null {
  const base = process.env.EXPO_PUBLIC_SUPABASE_URL;

  if (!base) return null;

  const encodedPath = path.split("/").map(encodeURIComponent).join("/");

  return (
    base.replace(/\/+$/, "") +
    "/storage/v1/object/public/" +
    bucket +
    "/" +
    encodedPath
  );
}

/**
 * Keep the original function name for compatibility
 * with the existing soundtrack playback engine.
 */
export async function personalSource(id: string): Promise<string | null> {
  if (!publicLibrary?.ids.has(id)) return null;

  return publicStorageUrl(id + ".mp3");
}

/**
 * Load the public soundtrack library.
 * Works for guests and authenticated users.
 */
async function fetchList(signal: AbortSignal): Promise<unknown> {
  const url = publicStorageUrl("catalogue.json");
  if (!url) throw new Unusable("not configured");
  const res = await fetch(url, { headers: { "Cache-Control": "no-store" }, signal });
  if (!res.ok) throw new Unusable(`Public soundtrack catalogue unavailable: ${res.status}`);
  try {
    return await res.json();
  } catch (e) {
    // Cut off while reading is the connection; anything else is a bad answer.
    if (signal.aborted || !(e instanceof SyntaxError)) throw e;
    throw new Unusable("not JSON");
  }
}

/** Covers found so far, by album. Kept in memory only: they are large. */
let covers = new Map<string, string>();
const withCovers = (c: SoundtrackCatalogue): SoundtrackCatalogue => ({
  ...c,
  albums: c.albums.map((a) => (covers.has(a.id) ? { ...a, art: "personal:" + a.id } : a)),
});

/** Artwork comes on its own: a missing cover never holds the music back, its drawn sleeve stands in. */
async function loadCovers(signal: AbortSignal): Promise<void> {
  const url = publicStorageUrl("covers-v1.json");
  if (!url) return;
  try {
    const res = await fetch(url, { headers: { "Cache-Control": "no-store" }, signal });
    if (!res.ok) return;
    const images = (await res.json()) as Record<string, unknown>;
    if (signal.aborted || !publicLibrary || !images || typeof images !== "object") return;
    const found = new Map<string, string>();
    for (const [id, uri] of Object.entries(images)) {
      if (typeof uri === "string" && uri.startsWith("data:image/webp;base64,")) found.set(id, uri);
    }
    covers = found;
    // The existing artwork lookup reads this map by name.
    privateCovers.clear();
    for (const [id, uri] of found) privateCovers.set("personal:" + id, uri);
    useCatalogue.setState(withCovers(publicLibrary.list), true);
  } catch (error) {
    if (!signal.aborted) console.warn("Soundtrack artwork could not be loaded:", error);
  }
}

/** What to tell the listener about the list, and the way to ask again. */
export const useLibraryState = create<LibraryState>()(() => FIRST);
let loader: Loader | null = null;
export const retryLibrary = () => { void loader?.retry(); };
/** Ask again if the last answer was no. */
export const wakeLibrary = () => { void loader?.wake(); };

/** While a page that needs the list is open and the list has not come, look again now and then: the phone may be back online. */
export function useLibraryWatch() {
  const waiting = useLibraryState((s) => s.phase === "offline" || s.phase === "error");
  useEffect(() => {
    if (!waiting) return;
    const every = setInterval(() => { void loader?.wake(); }, 45_000);
    return () => clearInterval(every);
  }, [waiting]);
}

/**
 * Accept a newer valid shared catalogue.
 * Do not overwrite an active public soundtrack library.
 */
function accept(raw: unknown): boolean {
  const now = shared;
  const next = newestValid(now, raw);

  shared = next;

  if (!publicLibrary && next !== now) {
    useCatalogue.setState(next, true);
  }

  return next !== now;
}

/**
 * Restore the existing cached shared catalogue.
 */
export async function hydrateCatalogue(): Promise<void> {
  try {
    const raw = await persistStorage.getItem(CACHE_KEY);

    if (raw) {
      accept(JSON.parse(raw));
    }
  } catch {
    // A damaged cache is replaced by the next download.
  }
}

/**
 * Fetch the existing published shared catalogue.
 */
async function fetchCatalogue(): Promise<unknown> {
  const res = await fetch(CATALOGUE_URL, {
    headers: {
      apikey: KEY,
    },
  });

  if (!res.ok) {
    throw new Error(`soundtrack catalogue request failed: ${res.status}`);
  }

  const rows = (await res.json()) as {
    payload: unknown;
  }[];

  return rows[0]?.payload ?? null;
}

/**
 * Mount once at the application root.
 * Soundtracks are available regardless of account state.
 */
export function useCatalogueSync() {
  useEffect(() => {
    const base = process.env.EXPO_PUBLIC_SUPABASE_URL;

    if (!base || !base.startsWith("https://")) return;

    const controller = new AbortController();
    const mine = createLoader({
      fetchList,
      // Only this public list is kept on the phone, never links or anything of an account.
      read: async () => (await persistStorage.getItem(PUBLIC_CACHE)) ?? null,
      write: async (json) => { await persistStorage.setItem(PUBLIC_CACHE, json); },
      apply: (list, fresh) => {
        publicLibrary = { ids: new Set(list.tracks.map((t) => t.id)), list };
        useCatalogue.setState(withCovers(list), true);
        if (fresh) void loadCovers(controller.signal);
      },
      say: (s) => useLibraryState.setState(s, true),
      later: (run, ms) => { const t = setTimeout(run, ms); return () => clearTimeout(t); },
    });
    loader = mine;
    void mine.start();
    // Browsers and the desktop say when the connection is back; a phone asks when it returns to the front (SoundtrackRuntime).
    const online = () => void mine.wake();
    globalThis.addEventListener?.("online", online);

    return () => {
      controller.abort();
      mine.stop();
      globalThis.removeEventListener?.("online", online);
      if (loader === mine) loader = null;
      useLibraryState.setState(FIRST, true);
      covers = new Map();

      publicLibrary = null;

      privateCovers.clear();

      useCatalogue.setState(shared, true);
    };
  }, []);

  const { data } = useQuery({
    queryKey: ["soundtracks", "catalogue"],
    queryFn: fetchCatalogue,
    enabled: configured,
    staleTime: 6 * 60 * 60 * 1000,
    retry: 2,
  });

  useEffect(() => {
    if (data && accept(data)) {
      void Promise.resolve(
        persistStorage.setItem(CACHE_KEY, JSON.stringify(data)),
      ).catch(() => {});
    }
  }, [data]);
}
