import { devBase } from './engine/source.ts';

/**
 * Where soundtracks come from. In development, `npm run soundtracks:dev`
 * stands in for the server with original test music; a release build has no
 * way to reach it (`devBase`).
 */
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
export const KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
const DEV = devBase(process.env.EXPO_PUBLIC_SOUNDTRACKS_DEV, process.env.NODE_ENV !== 'production');

/** Test music is cached apart, or its high version number would keep the real catalogue out. */
export const CACHE_KEY = DEV ? 'shinobi-soundtrack-catalogue-dev' : 'shinobi-soundtrack-catalogue';
export const configured = Boolean(DEV || (SUPABASE_URL && KEY));
export const SOURCE_URL = !configured ? null : DEV ? `${DEV}/source` : `${SUPABASE_URL}/functions/v1/soundtrack-source`;
export const CATALOGUE_URL = DEV ? `${DEV}/catalogue` : `${SUPABASE_URL}/rest/v1/soundtrack_snapshots?select=payload&order=version.desc&limit=1`;
// Private album art stays in memory for the active account only.
export const privateCovers = new Map<string, string>();
export const artUrl = (name: string | undefined) =>
  name?.startsWith('personal:') ? privateCovers.get(name) : (name && configured ? `${DEV ? `${DEV}/art` : `${SUPABASE_URL}/storage/v1/object/public/soundtrack-art`}/${encodeURIComponent(name)}` : undefined);
