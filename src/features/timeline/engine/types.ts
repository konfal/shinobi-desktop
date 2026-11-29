/** Type re-exports for the timeline engine (relative paths keep it runnable under node --test). */
import type { ArchiveEntry, Character, Jutsu } from '../../../database/types.ts';

export type {
  ArchiveEntry, Character, Citation, EntityRef, EventLinkType, Gated, History, HistoryCategory, Jutsu, ParticipantRole, ReaderProgress,
} from '../../../database/types.ts';

/** Any record the app can link to. */
export type AnyEntityLike = Character | Jutsu | ArchiveEntry;
