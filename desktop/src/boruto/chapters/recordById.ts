import type { ImageRecord } from '@/database/media';
import { imageRecords } from '@/database/repository';

let recordIndex: { from: readonly ImageRecord[]; map: Map<string, ImageRecord> } | null = null;
export function recordById(id: string, all: readonly ImageRecord[] = imageRecords()): ImageRecord | undefined {
  if (recordIndex?.from !== all) recordIndex = { from: all, map: new Map(all.map((r) => [r.id, r])) };
  return recordIndex.map.get(id);
}
