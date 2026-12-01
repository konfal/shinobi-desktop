import { useEffect, useState } from 'react';

import type { ImageRecord } from '@/database/media';
import { imageRecords } from '@/database/repository';
import type { JournalStore } from '@/features/journal/data/store';
import { newId } from '@/features/journal/model/ids';
import type { JournalAttachment } from '@/features/journal/model/types';

import { provideJournalSyncFiles } from '@/features/journal/media/syncFiles';

import { imageSrc } from '../../platform/images';

/**
 * Journal images on desktop (mobile features/journal/media/images.ts).
 *
 * Imported pictures are copied into the app's own storage (IndexedDB, inside
 * the app's data folder) at full quality, with a 480 px thumbnail for lists
 * and the editor — so they survive the original file being moved or deleted.
 * SHINOBI artwork is referenced by asset id, never copied, exactly as on mobile.
 *
 * Cloud sync (an account's Journal, when sync is on): pictures travel as their
 * original bytes through the private `journal` bucket, the same objects the
 * phone uploads and downloads. A picture added on the phone has a phone file
 * path as its `uri`; this computer sees it as missing, downloads it, and the
 * attachment is re-pointed at the copy kept here (`idb:<id>`). The reverse is
 * the same on the phone. `loadJournalImageIndex` lists what is stored before
 * the app renders, so "is this picture here?" can be answered synchronously,
 * as the shared sync engine asks it.
 */
const DB = 'shinobi-journal-media';
const STORE = 'images';
const PREFIX = 'idb:';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
/** Keys of every stored picture, kept in step with put/del (filled by loadJournalImageIndex). */
const stored = new Set<string>();

async function put(key: string, blob: Blob) {
  const tx = (await open()).transaction(STORE, 'readwrite');
  tx.objectStore(STORE).put(blob, key);
  await new Promise<void>((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  stored.add(key);
  missing.delete(`${PREFIX}${key}`);
}
async function get(key: string): Promise<Blob | undefined> {
  const st = (await open()).transaction(STORE, 'readonly').objectStore(STORE);
  return new Promise((res, rej) => { const r = st.get(key); r.onsuccess = () => res(r.result as Blob | undefined); r.onerror = () => rej(r.error); });
}
async function del(key: string) {
  stored.delete(key);
  const tx = (await open()).transaction(STORE, 'readwrite');
  tx.objectStore(STORE).delete(key);
  await new Promise<void>((res) => { tx.oncomplete = () => res(); tx.onerror = () => res(); });
}

async function thumbnail(blob: Blob): Promise<{ thumb: Blob | null; width: number; height: number }> {
  const bmp = await createImageBitmap(blob);
  const { width, height } = bmp;
  try {
    const k = Math.min(1, 480 / Math.max(width, height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(width * k));
    c.height = Math.max(1, Math.round(height * k));
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const thumb = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/jpeg', 0.8));
    return { thumb, width, height };
  } finally { bmp.close(); }
}

export type PickResult = { status: 'ok'; attachments: JournalAttachment[] } | { status: 'cancelled' } | { status: 'error'; message: string };

/** Opens the system file dialog for pictures. */
export function chooseImageFiles(multiple = true): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/gif';
    input.multiple = multiple;
    input.onchange = () => resolve(Array.from(input.files ?? []));
    input.oncancel = () => resolve([]);
    input.click();
  });
}

/** Copies picture files into the Journal (also used for drag and drop and paste). */
export async function importImageFiles(store: JournalStore, files: File[]): Promise<PickResult> {
  const images = files.filter((f) => f.type.startsWith('image/'));
  if (!images.length) return { status: 'cancelled' };
  try {
    const out: JournalAttachment[] = [];
    for (const f of images) {
      const id = newId();
      const { thumb, width, height } = await thumbnail(f);
      await put(id, f);
      if (thumb) await put(`${id}.t`, thumb);
      out.push(store.addAttachment({
        id, uri: `${PREFIX}${id}`, thumbUri: thumb ? `${PREFIX}${id}.t` : null, width, height, mime: f.type || 'image/jpeg', bytes: f.size,
        caption: '', alt: '', source: 'device',
      }));
    }
    return { status: 'ok', attachments: out };
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

export async function pickDeviceImages(store: JournalStore, opts: { multiple?: boolean } = {}): Promise<PickResult> {
  const files = await chooseImageFiles(opts.multiple ?? true);
  return files.length ? importImageFiles(store, files) : { status: 'cancelled' };
}

/** Adds a piece of SHINOBI artwork to the Journal by reference. */
export function importShinobiImage(store: JournalStore, record: ImageRecord): JournalAttachment {
  const existing = store.listAttachments().find((a) => a.uri === `asset:${record.id}`);
  if (existing) return existing;
  return store.addAttachment({
    uri: `asset:${record.id}`, thumbUri: null, width: record.width ?? 0, height: record.height ?? 0, mime: 'image/webp', bytes: 0,
    caption: record.caption ?? '', alt: record.caption ?? '', source: 'shinobi',
  });
}

export function shinobiRecord(a: JournalAttachment): ImageRecord | undefined {
  if (!a.uri.startsWith('asset:')) return undefined;
  const id = a.uri.slice(6);
  return imageRecords().find((r) => r.id === id);
}

const urls = new Map<string, string>();
const missing = new Set<string>();

async function blobUrl(uri: string): Promise<string | null> {
  const cached = urls.get(uri);
  if (cached) return cached;
  if (missing.has(uri)) return null;
  const blob = await get(uri.slice(PREFIX.length)).catch(() => undefined);
  if (!blob) { missing.add(uri); return null; }
  const u = URL.createObjectURL(blob);
  urls.set(uri, u);
  return u;
}

/** Image URL for an attachment: the thumbnail for lists and editors, the original for previews. `undefined` while loading, `null` if gone. */
export function useAttachmentUrl(a: JournalAttachment | undefined, size: 'thumb' | 'full' = 'thumb'): string | null | undefined {
  const rec = a ? shinobiRecord(a) : undefined;
  const direct = rec ? imageSrc(rec) ?? null : a && a.source === 'shinobi' ? null : undefined;
  const uri = a && !rec && a.source !== 'shinobi' ? (size === 'thumb' ? a.thumbUri ?? a.uri : a.uri) : null;
  const [state, setState] = useState<{ uri: string | null; url: string | null | undefined }>({ uri: null, url: undefined });
  useEffect(() => {
    if (!uri) return;
    let live = true;
    if (!uri.startsWith(PREFIX)) { setState({ uri, url: null }); return; }
    void blobUrl(uri).then((u) => { if (live) setState({ uri, url: u }); });
    return () => { live = false; };
  }, [uri]);
  if (direct !== undefined) return direct;
  if (!uri) return a ? null : undefined;
  return state.uri === uri ? state.url : urls.get(uri);
}

/** The picture as a data URI (for PDF and HTML exports and backups). */
export async function attachmentDataUri(a: JournalAttachment): Promise<string | null> {
  try {
    let blob: Blob | undefined;
    const rec = shinobiRecord(a);
    if (rec) {
      const src = imageSrc(rec);
      if (!src) return null;
      blob = await (await fetch(src)).blob();
    } else if (a.uri.startsWith(PREFIX)) {
      blob = await get(a.uri.slice(PREFIX.length));
    }
    if (!blob) return null;
    return await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
  } catch {
    return null;
  }
}

/** Removes the stored files of an attachment no longer used anywhere. */
export function deleteAttachmentFiles(a: JournalAttachment) {
  if (a.source !== 'device') return;
  for (const uri of [a.uri, a.thumbUri]) {
    if (!uri?.startsWith(PREFIX)) continue;
    const u = urls.get(uri);
    if (u) { URL.revokeObjectURL(u); urls.delete(uri); }
    void del(uri.slice(PREFIX.length));
  }
}

/** Restores image files embedded in a backup (base64 by attachment id). */
export async function restoreBackupFiles(files: Record<string, string>, attachments: { id: string; uri: string; mime: string }[]): Promise<{ written: number; remap: Record<string, { uri: string; thumbUri: string | null }> }> {
  let written = 0;
  const remap: Record<string, { uri: string; thumbUri: string | null }> = {};
  for (const a of attachments) {
    const b64 = files[a.id];
    if (!b64) continue;
    const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
    const blob = new Blob([bytes], { type: a.mime });
    await put(a.id, blob);
    let thumbUri: string | null = null;
    try { const { thumb } = await thumbnail(blob); if (thumb) { await put(`${a.id}.t`, thumb); thumbUri = `${PREFIX}${a.id}.t`; } } catch { /* original shown scaled */ }
    remap[a.id] = { uri: `${PREFIX}${a.id}`, thumbUri };
    for (const u of [remap[a.id]!.uri, thumbUri]) if (u) { missing.delete(u); const old = urls.get(u); if (old) { URL.revokeObjectURL(old); urls.delete(u); } }
    written += 1;
  }
  return { written, remap };
}

/** Saves text or a blob as a file through the system save dialog (the webview's download). */
export function downloadFile(name: string, data: string | Blob, mime = 'text/plain;charset=utf-8') {
  const blob = typeof data === 'string' ? new Blob([data], { type: mime }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Reads a text file the user picks (backups). */
export function chooseTextFile(accept = '.json,application/json'): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

/** The picture's original bytes as base64 (for backups); null when the file is gone. */
export async function attachmentBase64(a: JournalAttachment): Promise<string | null> {
  const d = await attachmentDataUri(a);
  return d ? d.slice(d.indexOf(',') + 1) : null;
}

/** Prints an HTML document (the system print dialog offers Save as PDF). */
export function printHtml(html: string): Promise<void> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    frame.srcdoc = html;
    frame.onload = () => {
      const w = frame.contentWindow;
      const done = () => { window.setTimeout(() => frame.remove(), 500); resolve(); };
      if (!w) { done(); return; }
      w.addEventListener('afterprint', done, { once: true });
      w.focus();
      w.print();
      window.setTimeout(done, 60_000);
    };
    document.body.appendChild(frame);
  });
}

/** Saves an attachment's original picture as a file. */
export async function saveAttachmentFile(a: JournalAttachment, name: string): Promise<boolean> {
  const d = await attachmentDataUri(a);
  if (!d) return false;
  const blob = await (await fetch(d)).blob();
  downloadFile(name, blob);
  return true;
}

/* ------------------------------------------------------------------ */
/* Cloud sync of pictures (shared engine: features/journal/data/sync.ts) */
/* ------------------------------------------------------------------ */

const extFor = (mime: string) => (mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : mime.includes('gif') ? 'gif' : 'jpg');

/** Whether a picture's file is on this computer. Another device's file path never is. */
export function journalImageExists(uri: string): boolean {
  if (!uri || uri.startsWith('asset:')) return true;
  return uri.startsWith(PREFIX) && stored.has(uri.slice(PREFIX.length));
}

/** The original bytes of a stored picture (for upload). */
async function readImageBytes(uri: string): Promise<Uint8Array> {
  if (!uri.startsWith(PREFIX)) throw new Error('Image file is missing on this computer');
  const blob = await get(uri.slice(PREFIX.length));
  if (!blob) throw new Error('Image file is missing on this computer');
  return new Uint8Array(await blob.arrayBuffer());
}

/** Keeps a picture downloaded from the account (added on another device); returns its URI here. */
async function saveDownloadedImage(attachmentId: string, mime: string, bytes: Uint8Array): Promise<string> {
  const id = attachmentId.replace(/[^A-Za-z0-9_-]/g, '');
  if (!id) throw new Error('Not a valid attachment id');
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mime || `image/${extFor(mime)}` });
  await put(id, blob);
  // The thumbnail is only a convenience: lists fall back to the original.
  try { const { thumb } = await thumbnail(blob); if (thumb) await put(`${id}.t`, thumb); } catch { /* original shown scaled */ }
  const uri = `${PREFIX}${id}`;
  const old = urls.get(uri);
  if (old) { URL.revokeObjectURL(old); urls.delete(uri); }
  return uri;
}

/**
 * Lists the stored pictures and registers them with Journal sync. Called
 * once before the app renders (platform/journalDb.ts → prepareJournal).
 */
export async function loadJournalImageIndex(): Promise<void> {
  provideJournalSyncFiles({ exists: journalImageExists, files: { read: readImageBytes, save: saveDownloadedImage } });
  const st = (await open()).transaction(STORE, 'readonly').objectStore(STORE);
  const keys = await new Promise<IDBValidKey[]>((res, rej) => { const r = st.getAllKeys(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  for (const k of keys) if (typeof k === 'string') stored.add(k);
}

/**
 * Deletes pictures no Journal on this computer uses any more (an account's
 * Journal removed from the device). URIs that are not stored pictures are ignored.
 */
export function forgetJournalImages(uris: readonly string[]): void {
  for (const uri of uris) {
    if (!uri.startsWith(PREFIX)) continue;
    const u = urls.get(uri);
    if (u) { URL.revokeObjectURL(u); urls.delete(uri); }
    void del(uri.slice(PREFIX.length));
  }
}
