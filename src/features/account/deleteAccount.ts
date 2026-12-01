/**
 * Account deletion (DECISIONS.md → D12).
 *
 * Order, and why:
 *   1. verify   The current password is checked again: an unattended phone
 *               must not be enough to destroy an account.
 *   2. files    Every file under the account's folder in the `avatars` and
 *               `journal` buckets is removed through the Storage API
 *               (Supabase does not allow deleting storage rows from SQL).
 *   3. account  `delete_my_account()` (0007) deletes the auth user; every
 *               synced row (profiles, user_records, journal_rows) cascades.
 *               It refuses while files remain, so an account is never deleted
 *               with images left behind. If another device uploaded an image
 *               in the meantime, the files step runs once more.
 *   4. device   Everything this device keeps for the account goes: the stores'
 *               copy, its Journal file, a private copy, its sync settings
 *               (SyncCoordinator.forgetAccount). The guest's data comes back.
 *   5. session  The session is cleared locally (the server no longer knows it).
 *
 * Nothing on the device changes unless step 3 succeeded. Steps 4 and 5 run
 * whatever happens after that: the account is gone and cannot be restored.
 */
import { NetworkError } from './sync/engine.ts';

export type DeletionStep = 'verify' | 'files' | 'account' | 'device' | 'done';
export type Bucket = 'avatars' | 'journal';

/** An HTTP answer that was not a success, or (`network`) no answer at all. */
export class DeletionHttpError extends Error {
  readonly status: number;
  readonly body: string;
  readonly network: boolean;
  constructor(status: number, body: string, network = false) {
    super(network ? `network: ${body}` : `HTTP ${status}: ${body}`);
    this.status = status;
    this.body = body;
    this.network = network;
  }
}

export interface DeletionDeps {
  verifyPassword(password: string): Promise<{ ok: true } | { ok: false; message: string }>;
  listFiles(bucket: Bucket): Promise<string[]>;
  deleteFiles(bucket: Bucket, paths: string[]): Promise<void>;
  deleteAccount(): Promise<void>;
  forgetOnDevice(userId: string): Promise<void>;
  signOut(): Promise<void>;
}

export type DeletionResult =
  | { ok: true; deviceCleared: boolean }
  | { ok: false; step: DeletionStep; message: string };

const BUCKETS: Bucket[] = ['avatars', 'journal'];
const filesRemain = (e: unknown) => e instanceof DeletionHttpError && /stored files remain/i.test(e.body);

function messageFor(e: unknown, step: DeletionStep, filesRemoved: boolean): string {
  const nothingYet = step === 'files' && !filesRemoved;
  if ((e instanceof DeletionHttpError && e.network) || e instanceof NetworkError) {
    return nothingYet
      ? 'SHINOBI could not reach the server. Nothing was deleted. Check your connection and try again.'
      : 'SHINOBI lost the connection. Your account was not deleted. Check your connection and try again.';
  }
  if (e instanceof DeletionHttpError && (e.status === 401 || e.status === 403)) {
    return 'You have been signed out. Sign in again, then delete your account.';
  }
  return filesRemoved
    ? 'Your account was not deleted. Your pictures and Journal images were removed from the server; your profile and synced data are still there. Try again in a moment.'
    : 'Your account was not deleted. Nothing was removed. Try again in a moment.';
}

async function clearFiles(deps: DeletionDeps): Promise<number> {
  let removed = 0;
  for (const bucket of BUCKETS) {
    const paths = await deps.listFiles(bucket);
    if (!paths.length) continue;
    await deps.deleteFiles(bucket, paths);
    removed += paths.length;
  }
  return removed;
}

export async function deleteMyAccount(
  deps: DeletionDeps,
  input: { userId: string; password: string; onStep?: (step: DeletionStep) => void },
): Promise<DeletionResult> {
  const step = (s: DeletionStep) => { try { input.onStep?.(s); } catch { /* a screen callback never stops the deletion */ } };
  if (!input.userId) return { ok: false, step: 'verify', message: 'You have been signed out. Sign in again, then delete your account.' };

  step('verify');
  const verified = await deps.verifyPassword(input.password);
  if (!verified.ok) return { ok: false, step: 'verify', message: verified.message };

  let removed = 0;
  let current: DeletionStep = 'files';
  try {
    for (let attempt = 0; ; attempt += 1) {
      current = 'files';
      step('files');
      removed += await clearFiles(deps);
      current = 'account';
      step('account');
      try {
        await deps.deleteAccount();
        break;
      } catch (e) {
        if (filesRemain(e) && attempt === 0) continue; // uploaded meanwhile by another device
        throw e;
      }
    }
  } catch (e) {
    console.warn('[account] account deletion stopped', current, e);
    return { ok: false, step: current, message: messageFor(e, current, removed > 0) };
  }

  // The account no longer exists. Whatever happens now, this device lets go of it.
  step('device');
  let deviceCleared = true;
  try {
    await deps.forgetOnDevice(input.userId);
  } catch (e) {
    deviceCleared = false;
    console.error('[account] the deleted account’s data could not be removed from this device', e);
  }
  try {
    await deps.signOut();
  } catch (e) {
    console.warn('[account] sign-out after deletion did not complete', e);
  }
  step('done');
  return { ok: true, deviceCleared };
}

/* ------------------------------------------------------------------ */
/* Supabase                                                             */
/* ------------------------------------------------------------------ */

export interface DeletionBackendOptions {
  url: string;
  /** The publishable key: sent in `apikey` only, never as a bearer token (D17). */
  apiKey: string;
  accessToken: () => Promise<string | null>;
  userId: () => string | null;
  fetchImpl?: typeof fetch;
}

const PAGE = 100;

export function supabaseDeletionBackend(options: DeletionBackendOptions): Pick<DeletionDeps, 'listFiles' | 'deleteFiles' | 'deleteAccount'> {
  const base = options.url.replace(/\/+$/, '');
  const doFetch = options.fetchImpl ?? fetch;

  async function call(path: string, init: { method: string; body?: unknown }): Promise<Response> {
    const token = await options.accessToken();
    if (!token) throw new DeletionHttpError(401, 'not signed in');
    let res: Response;
    try {
      res = await doFetch(`${base}${path}`, {
        method: init.method,
        headers: { apikey: options.apiKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
    } catch (e) {
      throw new DeletionHttpError(0, e instanceof Error ? e.message : String(e), true);
    }
    if (!res.ok) throw new DeletionHttpError(res.status, await res.text().catch(() => ''));
    return res;
  }

  const folder = () => {
    const uid = options.userId();
    if (!uid) throw new DeletionHttpError(401, 'not signed in');
    return `${uid}/`;
  };

  return {
    async listFiles(bucket) {
      const prefix = folder();
      const out: string[] = [];
      for (let offset = 0; ; offset += PAGE) {
        const res = await call(`/storage/v1/object/list/${bucket}`, {
          method: 'POST',
          body: { prefix, limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } },
        });
        const rows: unknown = await res.json().catch(() => null);
        if (!Array.isArray(rows)) break;
        for (const r of rows as { id?: unknown; name?: unknown }[]) {
          // Folders come back with no id; Supabase's placeholder keeps an empty folder visible.
          if (!r || typeof r.name !== 'string' || !r.name || r.id == null || r.name === '.emptyFolderPlaceholder') continue;
          out.push(`${prefix}${r.name}`);
        }
        if (rows.length < PAGE) break;
      }
      return out;
    },

    async deleteFiles(bucket, paths) {
      const prefix = folder();
      if (paths.some((p) => !p.startsWith(prefix) || p.includes('..'))) throw new Error('Refusing to delete a file outside this account’s folder');
      for (let i = 0; i < paths.length; i += PAGE) {
        await call(`/storage/v1/object/${bucket}`, { method: 'DELETE', body: { prefixes: paths.slice(i, i + PAGE) } });
      }
    },

    async deleteAccount() {
      await call('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} });
    },
  };
}
