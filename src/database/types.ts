/**
 * Domain types, inferred from the runtime schema (./schema.ts) so the
 * validator and the compiler can never disagree.
 */
import type { z } from 'zod';

import type {
  animeSeries, canonType, citation, milestoneKind, techniqueRole, archiveSchema, characterSchema, confidence, entityKind, entityRef, jutsuClass, jutsuSchema,
  mediaAssetSchema, natureKey, ninjaRank, rankRecord, storyPeriod, verificationStatus, historySchema, historyCategory, participantRole, eventLinkType, claimBasis, periodSchema, profileSection, provenance, relationship, relationshipType, snapshotSchema, spoilerGate,
} from './schema.ts';

export type EntityKind = z.infer<typeof entityKind>;
export type EntityRef = z.infer<typeof entityRef>;
export type Confidence = z.infer<typeof confidence>;
export type AnimeSeries = z.infer<typeof animeSeries>;
export type SpoilerGate = z.infer<typeof spoilerGate>;
export type Provenance = z.infer<typeof provenance>;
export type NatureKey = z.infer<typeof natureKey>;
export type JutsuClass = z.infer<typeof jutsuClass>;
export type RelationshipType = z.infer<typeof relationshipType>;
export type Relationship = z.infer<typeof relationship>;
export type ProfileSection = z.infer<typeof profileSection>;
export type Character = z.infer<typeof characterSchema>;
export type Jutsu = z.infer<typeof jutsuSchema>;
export type ArchiveEntry = z.infer<typeof archiveSchema>;
export type MediaAsset = z.infer<typeof mediaAssetSchema>;
export type ContentSnapshot = z.infer<typeof snapshotSchema>;
export type AssetStatus = MediaAsset['status'];
export type Citation = z.infer<typeof citation>;
export type CanonType = z.infer<typeof canonType>;
export type TechniqueRole = z.infer<typeof techniqueRole>;
export type MilestoneKind = z.infer<typeof milestoneKind>;
export type History = z.infer<typeof historySchema>;
export type HistoryCategory = z.infer<typeof historyCategory>;
export type ParticipantRole = z.infer<typeof participantRole>;
export type EventLinkType = z.infer<typeof eventLinkType>;
export type ClaimBasis = z.infer<typeof claimBasis>;
export type Period = z.infer<typeof periodSchema>;
export type NinjaRank = z.infer<typeof ninjaRank>;
export type StoryPeriod = z.infer<typeof storyPeriod>;
export type RankRecord = z.infer<typeof rankRecord>;
export type VerificationStatus = z.infer<typeof verificationStatus>;
export interface SourceRef { work: string; locator?: string }

export type GateStatus = 'verified' | 'sourced' | 'cited' | 'inferred' | 'unverified';
export type ReviewStatus = Provenance['status'];

/** Any value that may be hidden until the reader reaches a point. */
export interface Gated<T> {
  value: T;
  gate?: SpoilerGate;
  gateStatus?: GateStatus;
  origin?: 'curated' | 'imported';
  cites?: Citation[];
}

export type ReaderProgress =
  | { mode: 'full' }
  | { mode: 'manga'; chapter: number }
  | { mode: 'anime'; series: AnimeSeries; episode: number };
