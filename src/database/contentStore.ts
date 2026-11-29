import { create } from 'zustand';

import { bundledSnapshot } from './content/index.ts';
import type { ArchiveEntry, Character, ContentSnapshot, Gated, Jutsu, Relationship } from './types.ts';

/**
 * Holds the active content snapshot plus indexes and derived data
 * (reverse relationships, technique users, members). Rebuilt whenever a newer
 * snapshot is applied; screens subscribe with `useContentVersion()`.
 */

export interface Incoming {
  sourceId: string;
  rel: Gated<Relationship>;
}

export interface Membership {
  characterId: string;
  role: string;
  gate?: Gated<unknown>['gate'];
  gateStatus?: Gated<unknown>['gateStatus'];
}

/** A derived edge keeps the spoiler metadata of the fact it came from. */
export interface DerivedLink {
  characterId: string;
  gate?: Gated<unknown>['gate'];
  gateStatus?: Gated<unknown>['gateStatus'];
}

export interface ContentIndex {
  snapshot: ContentSnapshot;
  characters: Map<string, Character>;
  jutsu: Map<string, Jutsu>;
  archive: Map<string, ArchiveEntry>;
  /** characterId → relationships other characters define towards it. */
  incoming: Map<string, Incoming[]>;
  /** jutsuId → characters listing it (with the technique's gate). */
  users: Map<string, DerivedLink[]>;
  /** clan/village/organization id → members. */
  members: Map<string, Membership[]>;
  /** event id → characters who list it. */
  participants: Map<string, DerivedLink[]>;
}

const push = <K, V>(map: Map<K, V[]>, key: K, value: V) => {
  const list = map.get(key);
  if (list) list.push(value); else map.set(key, [value]);
};

export function buildIndex(snapshot: ContentSnapshot): ContentIndex {
  const incoming = new Map<string, Incoming[]>();
  const users = new Map<string, DerivedLink[]>();
  const members = new Map<string, Membership[]>();
  const participants = new Map<string, DerivedLink[]>();

  for (const c of snapshot.characters) {
    for (const e of c.events) push(participants, e.value, { characterId: c.id, gate: e.gate, gateStatus: e.gateStatus });
    for (const r of c.relationships) {
      if (r.value.target.kind === 'character') push(incoming, r.value.target.id, { sourceId: c.id, rel: r });
    }
    for (const t of c.techniques) push(users, t.value, { characterId: c.id, gate: t.gate, gateStatus: t.gateStatus });
    // Affiliations first so their specific role wins over generic clan/village membership.
    for (const a of c.affiliations) push(members, a.value.ref.id, { characterId: c.id, role: a.value.role, gate: a.gate, gateStatus: a.gateStatus });
    if (c.clan) push(members, c.clan.value, { characterId: c.id, role: 'Clan member', gate: c.clan.gate, gateStatus: c.clan.gateStatus });
    if (c.village) push(members, c.village.value, { characterId: c.id, role: 'Shinobi', gate: c.village.gate, gateStatus: c.village.gateStatus });
  }

  return {
    snapshot,
    characters: new Map(snapshot.characters.map((c) => [c.id, c])),
    jutsu: new Map(snapshot.jutsu.map((j) => [j.id, j])),
    archive: new Map(snapshot.archive.map((a) => [a.id, a])),
    incoming,
    users,
    members,
    participants,
  };
}

let index = buildIndex(bundledSnapshot);

export type ContentSource = 'bundled' | 'cache' | 'remote';

export const useContentStore = create<{ version: number; source: ContentSource; publishedAt: string }>(() => ({
  version: bundledSnapshot.version,
  source: 'bundled',
  publishedAt: bundledSnapshot.publishedAt,
}));

export function content(): ContentIndex {
  return index;
}

/** Applies an already-validated snapshot. */
export function applySnapshot(snapshot: ContentSnapshot, source: ContentSource) {
  index = buildIndex(snapshot);
  useContentStore.setState({ version: snapshot.version, source, publishedAt: snapshot.publishedAt });
}

/** Re-render the calling screen when new content is applied. */
export function useContentVersion(): number {
  return useContentStore((s) => s.version);
}
