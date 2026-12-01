/**
 * Journal image files for sync on the desktop app and the web preview.
 *
 * There is no file system here: the desktop app keeps Journal pictures in its
 * own IndexedDB and registers how to read, save and check them with
 * `provideJournalSyncFiles` at launch (desktop/src/screens/journal/media.ts),
 * before the account sync runtime starts. The web preview registers nothing:
 * images then simply stay where they are and nothing is fetched, which is
 * also what happens on a phone build without the Journal database.
 */
import type { JournalFiles } from '../data/remote.supabase.ts';

interface Provided { exists: (uri: string) => boolean; files: JournalFiles }

let provided: Provided | null = null;

/** Registers the host's image storage for Journal sync (desktop: IndexedDB). */
export function provideJournalSyncFiles(next: Provided | null): void {
  provided = next;
}

/**
 * Whether an image's file is on this device. Without a host, every file
 * counts as present, so the sync engine never tries to download one.
 */
export function journalFileExists(uri: string): boolean {
  return provided ? provided.exists(uri) : true;
}

export const journalFiles: JournalFiles = {
  read(uri) {
    if (!provided) return Promise.reject(new Error('Image files are not available in this build'));
    return provided.files.read(uri);
  },
  save(attachmentId, mime, bytes) {
    if (!provided) return Promise.reject(new Error('Image files are not available in this build'));
    return provided.files.save(attachmentId, mime, bytes);
  },
};
