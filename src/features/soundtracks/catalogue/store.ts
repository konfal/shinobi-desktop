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

import { newestValid } from "./newest.ts";
import { parseCatalogue, type SoundtrackCatalogue } from "./schema.ts";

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
} | null = null;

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
async function loadPublicLibrary(signal: AbortSignal): Promise<void> {
  const catalogueUrl = publicStorageUrl("catalogue.json");

  if (!catalogueUrl || signal.aborted) return;

  const res = await fetch(catalogueUrl, {
    headers: {
      "Cache-Control": "no-store",
    },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Public soundtrack catalogue unavailable: ${res.status}`);
  }

  const catalogue = parseCatalogue(await res.json());

  if (signal.aborted) return;

  publicLibrary = {
    ids: new Set(catalogue.tracks.map((track) => track.id)),
  };

  privateCovers.clear();

  useCatalogue.setState(catalogue, true);

  /**
   * Load artwork independently.
   * Missing artwork must never prevent playback.
   */
  try {
    const coversUrl = publicStorageUrl("covers-v1.json");

    if (!coversUrl || signal.aborted) return;

    const art = await fetch(coversUrl, {
      headers: {
        "Cache-Control": "no-store",
      },
      signal,
    });

    if (!art.ok || signal.aborted) return;

    const images: Record<string, unknown> = await art.json();

    if (signal.aborted) return;

    const albums = catalogue.albums.map((album) => {
      const uri = images[album.id];

      if (
        typeof uri !== "string" ||
        !uri.startsWith("data:image/webp;base64,")
      ) {
        return album;
      }

      // Preserve the existing artwork lookup convention.
      const name = "personal:" + album.id;

      privateCovers.set(name, uri);

      return {
        ...album,
        art: name,
      };
    });

    useCatalogue.setState(
      {
        ...catalogue,
        albums,
      },
      true,
    );
  } catch (error) {
    if (!signal.aborted) {
      console.warn("Soundtrack artwork could not be loaded:", error);
    }
  }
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

    void loadPublicLibrary(controller.signal).catch((error) => {
      if (!controller.signal.aborted) {
        console.warn("Public soundtrack library could not be loaded:", error);
      }
    });

    return () => {
      controller.abort();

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
