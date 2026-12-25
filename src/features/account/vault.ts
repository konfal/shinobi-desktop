/**
 * Identity vaults: how a store's personal data is put aside and brought back
 * when the identity on this device changes (DECISIONS.md → D10).
 *
 * A *vault store* is an existing Zustand store seen as one snapshot of its
 * personal fields. The coordinator saves the guest's snapshot before an
 * account's data takes its place, and restores it when the account leaves the
 * device. No feature store is rewritten (D7): this only reads and writes the
 * fields the store already persists.
 *
 * Plain TypeScript with no platform imports, so it runs under Node in tests.
 */
import { toJson, type Json } from './sync/json.ts';

export interface VaultStore {
  /** The store's persisted name, e.g. `shinobi-user`. */
  name: string;
  /** Resolves once the store has loaded its saved state (vaulting earlier would save defaults). */
  ready(): Promise<void>;
  /** The personal fields as plain JSON. */
  snapshot(): Json;
  /** Puts a snapshot back, or the fresh-install defaults for `null`. */
  restore(snapshot: Json | null): void;
  /** Whether anything differs from a fresh install. */
  hasData(): boolean;
}

/** The part of a persisted Zustand store a vault needs — so tests can pass a plain object. */
export interface PersistedStoreLike<S> {
  getState(): S;
  setState(partial: Partial<S>): void;
  getInitialState(): S;
  persist?: {
    hasHydrated(): boolean;
    onFinishHydration(fn: (state: S) => void): () => void;
  };
}

/**
 * A vault over the given fields of a persisted Zustand store. `fields` must
 * be the store's personal fields — normally exactly what its `partialize`
 * keeps — so that nothing personal is left behind for the next identity.
 */
export function zustandVault<S, K extends keyof S>(
  name: string, store: PersistedStoreLike<S>, fields: readonly K[],
  /** Fills in fields a snapshot from an older version does not have, from the ones it does. */
  complete: (snapshot: Record<string, Json>) => Record<string, Json> = (s) => s,
): VaultStore {
  const pick = (state: S): Record<string, Json> => {
    const out: Record<string, Json> = {};
    for (const f of fields) out[String(f)] = toJson(state[f] ?? null);
    return out;
  };
  const defaults = () => pick(store.getInitialState());

  return {
    name,

    ready() {
      const p = store.persist;
      if (!p || p.hasHydrated()) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const off = p.onFinishHydration(() => { off(); resolve(); });
        // Hydration may have finished between the check and the subscription.
        if (p.hasHydrated()) { off(); resolve(); }
      });
    },

    snapshot: () => pick(store.getState()),

    restore(snapshot) {
      const base = defaults();
      const source = snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) ? complete(snapshot as Record<string, Json>) : {};
      const patch: Record<string, unknown> = {};
      // Every field is written, so a field missing from an old snapshot goes
      // back to its default instead of keeping the previous identity's value.
      for (const f of fields) {
        const key = String(f);
        patch[key] = key in source ? source[key] : base[key];
      }
      store.setState(patch as Partial<S>);
    },

    hasData() {
      return JSON.stringify(pick(store.getState())) !== JSON.stringify(defaults());
    },
  };
}
