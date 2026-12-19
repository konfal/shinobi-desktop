#!/usr/bin/env node
/**
 * Refresh the vendored shared code and assets from a SHINOBI mobile checkout.
 *
 *   node scripts/sync-shared.mjs "C:\Naruto App\shinobi"          # copy
 *   node scripts/sync-shared.mjs "C:\Naruto App\shinobi" --check  # report only
 *   node scripts/sync-shared.mjs "C:\Naruto App\shinobi" --check --strict
 *       report, and exit 1 if anything is out of date. package-release.ps1 runs
 *       this before building: Desktop 0.2.3 shipped an old Boruto portrait
 *       because this copy had not been refreshed after the new one was approved.
 *
 * The desktop app imports SHINOBI's data, rules and stores from ../src and
 * bundles images and audio from ../assets. This repository carries only the
 * files the desktop actually uses; they are listed in scripts/shared-files.txt
 * and scripts/shared-assets.txt. This script copies those files from the
 * mobile project, so both apps stay on one knowledge base.
 *
 * If the desktop starts importing a shared module that is not listed yet,
 * `npm run typecheck` fails with "Cannot find module '@/…'": add its path to
 * scripts/shared-files.txt and run this script again.
 *
 * It only writes the listed files (src/, assets/, and the app icons under
 * desktop/src-tauri/icons and desktop/public), and never deletes.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [source, ...flags] = process.argv.slice(2);
const checkOnly = flags.includes('--check');
const strict = flags.includes('--strict');

if (!source) {
  console.error('Usage: node scripts/sync-shared.mjs <path to the SHINOBI mobile project> [--check [--strict]]');
  process.exit(2);
}
const from = resolve(source);
if (!existsSync(join(from, 'src', 'database')) || !existsSync(join(from, 'assets'))) {
  console.error(`Not a SHINOBI mobile project (no src/database or assets): ${from}`);
  process.exit(2);
}

const list = (name) =>
  readFileSync(join(repo, 'scripts', name), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));

let changed = 0;
let missing = 0;
// The editor creates chapter pictures incrementally, keyed by chapter and moment.
// Desktop packages the original files. The mobile packs stay on mobile.
const registry = readFileSync(join(from, 'src/database/content/images.generated.ts'), 'utf8');
const chapterArt = registry.match(/assets\/images\/events\/(?:naruto-chapter|boruto-chapter-(?:nng|tbv))-[1-9]\d{0,2}\/gallery-[a-z0-9-]+\.(?:png|webp|jpe?g)(?=')/g) ?? [];
for (const rel of new Set([...list('shared-files.txt'), ...list('shared-assets.txt'), ...chapterArt])) {
  const src = join(from, rel);
  const dest = join(repo, rel);
  if (!existsSync(src)) {
    console.warn(`missing in mobile project: ${rel}`);
    missing++;
    continue;
  }
  const same = existsSync(dest) && statSync(dest).size === statSync(src).size && readFileSync(dest).equals(readFileSync(src));
  if (same) continue;
  changed++;
  console.log(`${checkOnly ? 'differs' : 'updated'}: ${rel}`);
  if (!checkOnly) {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(src, dest);
  }
}
console.log(`\n${changed} file(s) ${checkOnly ? 'differ' : 'updated'}, ${missing} missing.`);
if (!checkOnly && changed) console.log('Next: npm run verify');
if (strict && checkOnly && changed) console.error('Out of date: run without --check to refresh the copy, then rebuild.');
process.exit(missing || (strict && checkOnly && changed) ? 1 : 0);
