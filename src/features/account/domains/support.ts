/**
 * Plumbing for presenting an existing Zustand store as synced records.
 *
 * No feature store is rewritten or moved (DECISIONS.md → D7). A *binding*
 * says how one record kind is read out of a store's state and written back
 * into it; this file does the rest — building `kind|key` ids, keeping each
 * kind to its own binding, collecting a batch of incoming records into a
 * single `setState` so screens re-render once, and subscribing.
 *
 * Deliberately thin: the interesting decisions (which fields are personal,
 * what a key means, which policy settles a conflict) stay visible in each
 * domain file next to the feature they belong to.
 */
import type { KindSpec, SyncDomain } from '../sync/engine.ts';
import type { Json } from '../sync/json.ts';
import type { Policy } from '../sync/policies.ts';

/** The part of a Zustand store this needs — so a test can pass a plain object. */
export interface StoreLike<S> {
  getState(): S;
  setState(partial: Partial<S>): void;
  subscribe(listener: () => void): () => void;
}

export interface Binding<S> {
  kind: string;
  policy: Policy;
  /**
   * True when a record of this kind vanishing locally means the user deleted
   * it (one record per item). False for a field that always exists.
   */
  deletable: boolean;
  /** The records of this kind, keyed by record key (not by `kind|key`). */
  read(state: S): Record<string, Json>;
  /**
   * The state change that applies these records, keyed by record key.
   * `null` means the record was deleted elsewhere. Return `null` to ignore
   * the whole batch (nothing about this kind could be applied).
   */
  apply(state: S, incoming: Record<string, Json | null>): Partial<S> | null;
  /** A value equal to a fresh install's default, which the first scan skips. */
  isDefault?: (value: Json) => boolean;
}

const splitFirst = (id: string): { kind: string; key: string } => {
  const i = id.indexOf('|');
  return { kind: id.slice(0, i), key: id.slice(i + 1) };
};

/**
 * Builds a domain from a store and its bindings. Two bindings may not claim
 * the same kind: that would make the record's owner ambiguous, and the engine
 * would route writes to whichever was registered last.
 */
export function storeDomain<S>(name: string, store: StoreLike<S>, bindings: Binding<S>[]): SyncDomain {
  const byKind = new Map<string, Binding<S>>();
  for (const b of bindings) {
    if (byKind.has(b.kind)) throw new Error(`${name}: two bindings claim the record kind "${b.kind}"`);
    byKind.set(b.kind, b);
  }

  const kinds: KindSpec[] = bindings.map((b) => ({
    kind: b.kind,
    policy: b.policy,
    deletable: b.deletable,
    ...(b.isDefault ? { isDefault: b.isDefault } : {}),
  }));

  return {
    name,
    kinds,

    read() {
      const state = store.getState();
      const out: Record<string, Json> = {};
      for (const b of bindings) {
        let records: Record<string, Json>;
        try {
          records = b.read(state);
        } catch (e) {
          // One unreadable field must not stop every other record from syncing.
          console.error(`[account-sync] ${name}: could not read ${b.kind}`, e);
          continue;
        }
        for (const [key, value] of Object.entries(records)) out[`${b.kind}|${key}`] = value;
      }
      return out;
    },

    write(changes) {
      // Group by kind first, then ask each binding once: a domain whose state
      // holds a map (bookmarks, positions) can then apply the whole batch.
      const grouped = new Map<string, Record<string, Json | null>>();
      for (const [id, value] of Object.entries(changes)) {
        const { kind, key } = splitFirst(id);
        if (!byKind.has(kind)) continue;
        const bucket = grouped.get(kind) ?? {};
        bucket[key] = value;
        grouped.set(kind, bucket);
      }

      let patch: Partial<S> = {};
      let touched = false;
      for (const [kind, incoming] of grouped) {
        const binding = byKind.get(kind)!;
        try {
          // Each binding sees the state with the previous bindings' changes
          // already in it, so two kinds writing the same field agree.
          const next = binding.apply({ ...store.getState(), ...patch }, incoming);
          if (next) { patch = { ...patch, ...next }; touched = true; }
        } catch (e) {
          console.error(`[account-sync] ${name}: could not apply ${kind}`, e);
        }
      }
      if (touched) store.setState(patch);
    },

    subscribe: (listener) => store.subscribe(listener),
  };
}

/* ------------------------------------------------------------------ */
/* Small helpers the domain files share                                */
/* ------------------------------------------------------------------ */

/** The single key used by a record that covers a whole field. */
export const ONE = 'me';

/** A whole field as one record under the key `me`. */
export function wholeField<S, K extends keyof S>(
  kind: string,
  field: K,
  policy: Policy,
  options: { isDefault?: (value: Json) => boolean; coerce?: (value: Json) => S[K] | undefined } = {},
): Binding<S> {
  return {
    kind,
    policy,
    deletable: false,
    isDefault: options.isDefault,
    read: (state) => ({ [ONE]: state[field] as unknown as Json }),
    apply: (_state, incoming) => {
      if (!(ONE in incoming)) return null;
      const value = incoming[ONE];
      // A field that always exists is never deleted; a tombstone is ignored
      // rather than turning the field into null and breaking the screens.
      if (value === null) return null;
      const next = options.coerce ? options.coerce(value) : (value as unknown as S[K]);
      return next === undefined ? null : ({ [field]: next } as unknown as Partial<S>);
    },
  };
}

/** A list of strings as one grow-only record (discoveries, regions visited). */
export function stringSet<S, K extends keyof S>(kind: string, field: K, policy: Policy): Binding<S> {
  return {
    kind,
    policy,
    deletable: false,
    isDefault: (value) => Array.isArray(value) && value.length === 0,
    read: (state) => ({ [ONE]: [...((state[field] as unknown as string[]) ?? [])].sort() as unknown as Json }),
    apply: (_state, incoming) => {
      const value = incoming[ONE];
      if (!Array.isArray(value)) return null;
      const items = value.filter((x): x is string => typeof x === 'string');
      return { [field]: items } as unknown as Partial<S>;
    },
  };
}
