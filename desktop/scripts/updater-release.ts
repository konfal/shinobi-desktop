/**
 * SHINOBI Desktop release tooling for Tauri's signed updater
 * (docs/UPDATE_SYSTEM.md). Run with Node ≥ 22.6:
 *
 *   node --experimental-strip-types scripts/updater-release.ts config   [--repo owner/name]
 *   node --experimental-strip-types scripts/updater-release.ts manifest --tag v0.2.0 [--repo owner/name] [--out ../release]
 *   node --experimental-strip-types scripts/updater-release.ts version  0.2.0
 *
 * config    Writes src-tauri/tauri.updater.conf.json (git-ignored), merged into
 *           release builds with `tauri build --config`. It carries the PUBLIC
 *           key (TAURI_UPDATER_PUBKEY: the base64 text `tauri signer generate`
 *           prints / the content of the .key.pub file), the HTTPS update
 *           endpoint, and `createUpdaterArtifacts`, which makes the build sign
 *           the installer with TAURI_SIGNING_PRIVATE_KEY. The private key is
 *           never read here.
 * manifest  Writes latest.json — the file the installed app downloads to learn
 *           about a new version — next to the release assets, with the
 *           installer's signature and its GitHub release download URL.
 * version   Sets the same version in tauri.conf.json, Cargo.toml and
 *           package.json, so the version the updater compares is the one
 *           people see.
 *
 * Only public material is handled: nothing written by this script is secret.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/* ------------------------------------------------------------------ */
/* Pure parts (tested in src/lib/updaterRelease.test.ts)               */
/* ------------------------------------------------------------------ */

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

/**
 * Checks that a value is a Tauri updater public key: base64 of a minisign
 * public key file ("untrusted comment: minisign public key …" + key line).
 * Returns it trimmed. Throws with a plain explanation otherwise — in
 * particular when someone pastes the PRIVATE key by mistake.
 */
export function validatePubkey(raw: string | undefined): string {
  const value = (raw ?? '').trim();
  if (!value) throw new Error('TAURI_UPDATER_PUBKEY is not set. Set it to the public key printed by `npx tauri signer generate` (the content of the .key.pub file).');
  let text: string;
  try { text = Buffer.from(value, 'base64').toString('utf8'); } catch { throw new Error('TAURI_UPDATER_PUBKEY is not base64.'); }
  if (/secret key|encrypted/i.test(text)) throw new Error('TAURI_UPDATER_PUBKEY holds a PRIVATE key. Use the .key.pub content; keep the private key in the TAURI_SIGNING_PRIVATE_KEY secret only.');
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2 || !/^untrusted comment: .*minisign public key/i.test(lines[0]!) || !/^[A-Za-z0-9+/]{54,58}={0,2}$/.test(lines[1]!)) {
    throw new Error('TAURI_UPDATER_PUBKEY is not a minisign public key (expected the content of the .key.pub file from `tauri signer generate`).');
  }
  return value;
}

/** The update endpoint of a GitHub repository: the newest *published* (non-draft, non-prerelease) release. */
export function githubEndpoint(repo: string): string {
  if (!REPO.test(repo)) throw new Error(`Not a GitHub repository name: ${repo}`);
  return `https://github.com/${repo}/releases/latest/download/latest.json`;
}

export function githubAssetUrl(repo: string, tag: string, file: string): string {
  if (!REPO.test(repo)) throw new Error(`Not a GitHub repository name: ${repo}`);
  return `https://github.com/${repo}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(file)}`;
}

/** The configuration merged into release builds. HTTPS endpoints only; signature checking is never relaxed. */
export function releaseConfig(input: { pubkey: string; endpoints: string[] }) {
  if (!input.endpoints.length) throw new Error('At least one update endpoint is required.');
  for (const e of input.endpoints) {
    if (!/^https:\/\//.test(e)) throw new Error(`Update endpoints must be HTTPS: ${e}`);
  }
  return {
    bundle: { createUpdaterArtifacts: true },
    plugins: {
      updater: {
        pubkey: validatePubkey(input.pubkey),
        endpoints: input.endpoints,
        windows: { installMode: 'passive' },
      },
    },
  };
}

/** A short plain-text summary of Markdown release notes, for the update prompt. */
export function summarizeNotes(markdown: string | null | undefined, max = 600): string | null {
  if (!markdown) return null;
  const text = markdown
    .replace(/\r/g, '')
    .split('\n')
    .filter((l) => !/^\s*#/.test(l)) // headings
    .map((l) => l.replace(/^\s*[-*]\s+/, '• ').replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export interface PlatformAsset { key: string; url: string; signature: string }

/** latest.json in the format the Tauri v2 updater reads (static JSON endpoint). */
export function buildManifest(input: { version: string; notes: string | null; pubDate: string; platforms: PlatformAsset[] }) {
  if (!SEMVER.test(input.version)) throw new Error(`Not a semantic version: ${input.version}`);
  if (Number.isNaN(Date.parse(input.pubDate))) throw new Error(`Not a date: ${input.pubDate}`);
  if (!input.platforms.length) throw new Error('No platform assets.');
  const platforms: Record<string, { signature: string; url: string }> = {};
  for (const p of input.platforms) {
    if (!/^(windows|darwin|linux)-(x86_64|aarch64|i686|armv7)$/.test(p.key)) throw new Error(`Unknown updater platform key: ${p.key}`);
    if (!/^https:\/\//.test(p.url)) throw new Error(`Asset URLs must be HTTPS: ${p.url}`);
    if (!p.signature.trim()) throw new Error(`Missing signature for ${p.key}. Was the build signed (TAURI_SIGNING_PRIVATE_KEY set)?`);
    platforms[p.key] = { signature: p.signature.trim(), url: p.url };
  }
  return { version: input.version, notes: input.notes ?? '', pub_date: new Date(input.pubDate).toISOString(), platforms };
}

/** Semver order (pre-releases sort before their release), as the updater compares `version` with the running app. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) => { const [core, pre] = v.replace(/^v/, '').split('-', 2); return { nums: core!.split('.').map(Number), pre: pre ?? null }; };
  const x = parse(a); const y = parse(b);
  for (let i = 0; i < 3; i++) { const d = (x.nums[i] ?? 0) - (y.nums[i] ?? 0); if (d) return Math.sign(d); }
  if (x.pre === y.pre) return 0;
  if (x.pre === null) return 1;
  if (y.pre === null) return -1;
  return x.pre < y.pre ? -1 : 1;
}

/**
 * Problems that would stop an installed Windows copy from being offered or
 * installing a published manifest. Empty when it is usable. Does not check
 * the signature against a key (the app does that); only that one is present.
 */
export function checkPublishedManifest(m: unknown, opts: { installed?: string }): string[] {
  if (!m || typeof m !== 'object') return ['The endpoint did not return a manifest (not a manifest: expected latest.json).'];
  const man = m as { version?: unknown; platforms?: Record<string, { signature?: string; url?: string }> };
  const out: string[] = [];
  const version = typeof man.version === 'string' ? man.version : '';
  if (!SEMVER.test(version.replace(/^v/, ''))) out.push(`version "${String(man.version)}" is not a semantic version.`);
  else if (opts.installed && compareVersions(version, opts.installed) <= 0) out.push(`${version} is not newer than the installed ${opts.installed}: no update would be offered.`);
  const win = man.platforms?.['windows-x86_64'];
  if (!win) return [...out, 'No windows-x86_64 entry: Windows copies have nothing to install.'];
  if (!win.signature?.trim()) out.push('windows-x86_64 has no signature: the app would refuse the download.');
  if (!win.url || !/^https:\/\//.test(win.url)) out.push(`windows-x86_64 url must be HTTPS: ${String(win.url)}`);
  else if (version && !decodeURIComponent(win.url).includes(`_${version.replace(/^v/, '')}_`)) out.push(`windows-x86_64 url does not name version ${version}: ${win.url}`);
  return out;
}

/** Sets `version = "…"` in the [package] table of a Cargo.toml, leaving everything else untouched. */
export function setCargoVersion(toml: string, version: string): string {
  if (!SEMVER.test(version)) throw new Error(`Not a semantic version: ${version}`);
  const start = toml.search(/^\[package\]\s*$/m);
  if (start === -1) throw new Error('Cargo.toml has no [package] table.');
  const rest = toml.slice(start);
  const next = rest.slice(1).search(/^\[/m);
  const table = next === -1 ? rest : rest.slice(0, next + 1);
  if (!/^version\s*=\s*"[^"]*"/m.test(table)) throw new Error('Cargo.toml [package] has no version.');
  const updated = table.replace(/^version\s*=\s*"[^"]*"/m, `version = "${version}"`);
  return toml.slice(0, start) + updated + rest.slice(table.length);
}

/* ------------------------------------------------------------------ */
/* Command line                                                        */
/* ------------------------------------------------------------------ */

const desktopDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tauriDir = join(desktopDir, 'src-tauri');

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

function repoName(): string {
  const repo = arg('repo') ?? process.env.SHINOBI_UPDATER_REPO ?? process.env.GITHUB_REPOSITORY;
  if (!repo) throw new Error('Name the GitHub repository that hosts releases: --repo owner/name (or SHINOBI_UPDATER_REPO; GitHub Actions sets GITHUB_REPOSITORY).');
  return repo;
}

function tauriVersion(): string {
  return (JSON.parse(readFileSync(join(tauriDir, 'tauri.conf.json'), 'utf8')) as { version: string }).version;
}

function commandConfig() {
  const endpoint = process.env.SHINOBI_UPDATER_ENDPOINT ?? githubEndpoint(repoName());
  const config = releaseConfig({ pubkey: process.env.TAURI_UPDATER_PUBKEY ?? '', endpoints: [endpoint] });
  const out = join(tauriDir, 'tauri.updater.conf.json');
  writeFileSync(out, `${JSON.stringify(config, null, 2)}\n`);
  console.log(`Wrote ${out}\n  endpoint: ${endpoint}\n  public key: ${config.plugins.updater.pubkey.slice(0, 12)}… (public, safe to log)`);
  if (!process.env.TAURI_SIGNING_PRIVATE_KEY) {
    console.warn('Note: TAURI_SIGNING_PRIVATE_KEY is not set in this shell, so `tauri build` will refuse to sign. Set it (and TAURI_SIGNING_PRIVATE_KEY_PASSWORD) before building.');
  }
}

function commandManifest() {
  const repo = repoName();
  const version = tauriVersion();
  const tag = arg('tag') ?? `v${version}`;
  if (tag.replace(/^v/, '') !== version) throw new Error(`Tag ${tag} does not match the app version ${version} in tauri.conf.json.`);
  const out = resolve(arg('out') ?? join(desktopDir, '..', 'release'));
  const nsisDir = join(tauriDir, 'target', 'release', 'bundle', 'nsis');
  const setup = existsSync(nsisDir) ? readdirSync(nsisDir).find((f) => f.endsWith('-setup.exe') && f.includes(`_${version}_`)) : undefined;
  if (!setup) throw new Error(`No NSIS installer for ${version} in ${nsisDir}. Build with \`npm run release:build\` first.`);
  const sigPath = join(nsisDir, `${setup}.sig`);
  if (!existsSync(sigPath)) throw new Error(`${setup}.sig is missing: the build was not signed. Set TAURI_SIGNING_PRIVATE_KEY and build with the release config.`);
  const notesFile = [join(desktopDir, '..', 'docs', 'releases', `${tag}.md`), join(desktopDir, 'docs', 'releases', `${tag}.md`)].find(existsSync);
  const notes = summarizeNotes(notesFile ? readFileSync(notesFile, 'utf8') : process.env.SHINOBI_RELEASE_NOTES ?? null);
  const manifest = buildManifest({
    version, notes, pubDate: new Date().toISOString(),
    platforms: [{ key: 'windows-x86_64', url: githubAssetUrl(repo, tag, setup), signature: readFileSync(sigPath, 'utf8') }],
  });
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'latest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  copyFileSync(sigPath, join(out, `${setup}.sig`));
  if (!existsSync(join(out, setup))) copyFileSync(join(nsisDir, setup), join(out, setup));
  console.log(`Wrote ${join(out, 'latest.json')} for ${version} (${setup})`);
}

function commandVersion() {
  const version = process.argv[3];
  if (!version || !SEMVER.test(version)) throw new Error('Usage: … version 0.2.0');
  const confPath = join(tauriDir, 'tauri.conf.json');
  const conf = JSON.parse(readFileSync(confPath, 'utf8')) as { version: string };
  conf.version = version;
  writeFileSync(confPath, `${JSON.stringify(conf, null, 2)}\n`);
  const cargoPath = join(tauriDir, 'Cargo.toml');
  writeFileSync(cargoPath, setCargoVersion(readFileSync(cargoPath, 'utf8'), version));
  const pkgPath = join(desktopDir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version: string };
  pkg.version = version;
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(`SHINOBI Desktop is now ${version} (tauri.conf.json, Cargo.toml, package.json). Cargo.lock follows on the next build.`);
}

/** Reads the live endpoint exactly as an installed copy would and checks what it would get. */
async function commandVerify() {
  const endpoint = arg('endpoint') ?? process.env.SHINOBI_UPDATER_ENDPOINT ?? githubEndpoint(repoName());
  const installed = arg('installed');
  const res = await fetch(endpoint, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${endpoint} answered HTTP ${res.status}. Is a release with latest.json PUBLISHED (not draft / pre-release) as the latest release?`);
  let manifest: unknown = null;
  try { manifest = await res.json(); } catch { /* reported below */ }
  const problems = checkPublishedManifest(manifest, { installed });
  const win = (manifest as { platforms?: Record<string, { url?: string }> } | null)?.platforms?.['windows-x86_64'];
  if (win?.url && /^https:\/\//.test(win.url)) {
    const head = await fetch(win.url, { method: 'HEAD', redirect: 'follow' });
    if (!head.ok) problems.push(`The installer URL answered HTTP ${head.status}: ${win.url}`);
  }
  console.log(`endpoint: ${endpoint}\nversion:  ${String((manifest as { version?: unknown } | null)?.version)}${installed ? `\ninstalled: ${installed}` : ''}`);
  if (problems.length) { for (const p of problems) console.error(`✗ ${p}`); process.exit(1); }
  console.log('✓ Installed copies will be offered this release, and its installer is downloadable and signed.');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const command = process.argv[2];
    if (command === 'config') commandConfig();
    else if (command === 'manifest') commandManifest();
    else if (command === 'version') commandVersion();
    else if (command === 'verify') await commandVerify();
    else throw new Error('Usage: updater-release.ts config | manifest | version <x.y.z> | verify [--installed x.y.z]');
  } catch (e) {
    console.error(`updater-release: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  }
}
