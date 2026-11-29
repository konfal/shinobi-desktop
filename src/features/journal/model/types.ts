import { z } from 'zod';

/**
 * SHINOBI Journal — domain types.
 *
 * Personal content only. Canonical SHINOBI records (characters, chapters,
 * events…) are never copied in: the Journal points at them with an
 * `EntityKey` and resolves the live record when it is shown. A short label
 * (`label`) is kept beside each pointer purely so a reference whose record
 * later disappears still reads as something ("Itachi Uchiha — no longer in
 * the archive") instead of a bare id.
 *
 * Like the rest of the app, runtime schemas come first and types are
 * inferred, so backups and synced rows are validated by the same rules.
 */

/* ------------------------------------------------------------------ */
/* Canonical pointers                                                  */
/* ------------------------------------------------------------------ */

export const ENTITY_KINDS = ['character', 'jutsu', 'clan', 'village', 'organization', 'location', 'event', 'era', 'chapter'] as const;
export const entityKindSchema = z.enum(ENTITY_KINDS);
export type JournalEntityKind = z.infer<typeof entityKindSchema>;

export const entityKeySchema = z.object({ kind: entityKindSchema, id: z.string().min(1).max(120) });
export type EntityKey = z.infer<typeof entityKeySchema>;

export const keyString = (k: EntityKey) => `${k.kind}:${k.id}`;
export function parseKey(s: string): EntityKey | null {
  const i = s.indexOf(':');
  if (i < 1) return null;
  const parsed = entityKeySchema.safeParse({ kind: s.slice(0, i), id: s.slice(i + 1) });
  return parsed.success ? parsed.data : null;
}
export const sameKey = (a: EntityKey, b: EntityKey) => a.kind === b.kind && a.id === b.id;

/* ------------------------------------------------------------------ */
/* Provenance — what kind of claim a piece of text is                  */
/* ------------------------------------------------------------------ */

/**
 * The Journal never lets a reader's own thinking pass for canon.
 * `canon` is reserved for links to canonical SHINOBI records; everything
 * the user types is one of the personal kinds.
 */
export const PROVENANCE = ['canon', 'interpretation', 'hypothesis', 'opinion', 'external'] as const;
export const provenanceSchema = z.enum(PROVENANCE);
export type Provenance = z.infer<typeof provenanceSchema>;
export const PROVENANCE_LABEL: Record<Provenance, string> = {
  canon: 'Canon reference',
  interpretation: 'My interpretation',
  hypothesis: 'Unverified hypothesis',
  opinion: 'Personal opinion',
  external: 'External source',
};

/* ------------------------------------------------------------------ */
/* Document content                                                    */
/* ------------------------------------------------------------------ */

export const BLOCK_TYPES = ['paragraph', 'heading', 'subheading', 'bullet', 'numbered', 'check', 'quote', 'divider', 'image', 'reference'] as const;
export const blockTypeSchema = z.enum(BLOCK_TYPES);
export type BlockType = z.infer<typeof blockTypeSchema>;

/** A reference placed in a document: a pointer plus the writer's own note on it. */
export const refLinkSchema = z.object({
  key: entityKeySchema,
  /** Display label at the time of linking, used only if the record later disappears. */
  label: z.string().max(200),
  annotation: z.string().max(4000).optional(),
});
export type RefLink = z.infer<typeof refLinkSchema>;

/**
 * One block of a note or essay. Text carries light inline marks
 * (**bold**, _italic_, [label](https://…)), see inline.ts.
 */
export const blockSchema = z.object({
  id: z.string().min(1),
  type: blockTypeSchema,
  text: z.string().max(40_000).default(''),
  checked: z.boolean().optional(),
  /** image blocks */
  attachmentId: z.string().optional(),
  /** reference blocks */
  ref: refLinkSchema.optional(),
});
export type Block = z.infer<typeof blockSchema>;

/** One post of a thread. */
export const postSchema = z.object({
  id: z.string().min(1),
  text: z.string().max(40_000).default(''),
  attachments: z.array(z.string()).default([]),
  refs: z.array(refLinkSchema).default([]),
});
export type Post = z.infer<typeof postSchema>;

/**
 * Structured document body. Notes and essays use `blocks`, threads use
 * `posts`; both stay present so converting between formats never drops
 * content. Every block and post has a stable id, which is what makes
 * reordering, per-post autosave, references and versions reliable.
 */
export const docContentSchema = z.object({
  v: z.literal(1),
  blocks: z.array(blockSchema).default([]),
  posts: z.array(postSchema).default([]),
});
export type DocContent = z.infer<typeof docContentSchema>;

/* ------------------------------------------------------------------ */
/* Records                                                             */
/* ------------------------------------------------------------------ */

export const DOC_KINDS = ['note', 'essay', 'thread'] as const;
export const docKindSchema = z.enum(DOC_KINDS);
export type DocKind = z.infer<typeof docKindSchema>;
export const DOC_KIND_LABEL: Record<DocKind, string> = { note: 'Field Note', essay: 'Essay', thread: 'Thread' };

export const DOC_STATUSES = ['draft', 'in_progress', 'ready', 'published', 'archived'] as const;
export const docStatusSchema = z.enum(DOC_STATUSES);
export type DocStatus = z.infer<typeof docStatusSchema>;
export const DOC_STATUS_LABEL: Record<DocStatus, string> = {
  draft: 'Draft', in_progress: 'In progress', ready: 'Ready to publish', published: 'Published', archived: 'Archived',
};

/** Shared row bookkeeping. `rev` increases on every local change; `syncedRev` is the last revision the server accepted. */
export interface RowMeta {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  rev: number;
}

export interface JournalReference extends RowMeta {
  key: EntityKey;
  label: string;
  subtitle: string;
  annotation: string;
  annotationUpdatedAt: string | null;
  tags: string[];
  pinned: boolean;
  accessedAt: string | null;
}

export interface JournalCollection extends RowMeta {
  title: string;
  description: string;
  /** Attachment id, or an entity key string whose cover image to use. */
  cover: string | null;
  accent: string | null;
  tags: string[];
  privacy: 'private';
  pinned: boolean;
  parentId: string | null;
  position: number;
}

export const ITEM_TYPES = ['reference', 'document', 'investigation'] as const;
export type CollectionItemType = (typeof ITEM_TYPES)[number];

export interface CollectionItem {
  collectionId: string;
  itemType: CollectionItemType;
  itemId: string;
  position: number;
  addedAt: string;
}

export interface JournalDocument extends RowMeta {
  kind: DocKind;
  title: string;
  subtitle: string;
  status: DocStatus;
  content: DocContent;
  cover: string | null;
  tags: string[];
  pinned: boolean;
  /** Platform profile id for threads (platforms.ts). */
  platform: string;
  investigationId: string | null;
  /** The document this one was converted or started from (never modified by the conversion). */
  sourceId: string | null;
  wordCount: number;
  /** A remote copy diverged from this one; both are kept until the user chooses. */
  conflict: boolean;
  /** Set when the user marks the work as published externally. SHINOBI never posts anything itself. */
  publishedAt: string | null;
}

export const INVESTIGATION_STATUSES = ['open', 'active', 'concluded'] as const;
export type InvestigationStatus = (typeof INVESTIGATION_STATUSES)[number];
export const INVESTIGATION_STATUS_LABEL: Record<InvestigationStatus, string> = { open: 'Open', active: 'Active', concluded: 'Concluded' };

export interface JournalInvestigation extends RowMeta {
  title: string;
  description: string;
  question: string;
  status: InvestigationStatus;
  cover: string | null;
  tags: string[];
  pinned: boolean;
}

export const INV_ITEM_KINDS = ['reference', 'document', 'image', 'question', 'hypothesis', 'argument', 'finding', 'conclusion', 'observation'] as const;
export type InvItemKind = (typeof INV_ITEM_KINDS)[number];
export const INV_ITEM_LABEL: Record<InvItemKind, string> = {
  reference: 'Reference', document: 'Note', image: 'Image', question: 'Question', hypothesis: 'Hypothesis',
  argument: 'Argument', finding: 'Finding', conclusion: 'Conclusion', observation: 'Observation',
};

export const INV_ITEM_STATUSES = ['to_explore', 'in_progress', 'reviewed', 'resolved'] as const;
export type InvItemStatus = (typeof INV_ITEM_STATUSES)[number];
export const INV_ITEM_STATUS_LABEL: Record<InvItemStatus, string> = {
  to_explore: 'To explore', in_progress: 'In progress', reviewed: 'Reviewed', resolved: 'Resolved',
};

/** Default provenance for each working-area kind. Canon is only ever a link to a canonical record. */
export const DEFAULT_PROVENANCE: Record<InvItemKind, Provenance> = {
  reference: 'canon', document: 'interpretation', image: 'external', question: 'hypothesis', hypothesis: 'hypothesis',
  argument: 'interpretation', finding: 'interpretation', conclusion: 'interpretation', observation: 'opinion',
};

export interface InvestigationItem extends RowMeta {
  investigationId: string;
  kind: InvItemKind;
  body: string;
  /** reference → entity key string; document → document id; image → attachment id */
  target: string | null;
  provenance: Provenance;
  status: InvItemStatus;
  position: number;
}

export interface JournalAttachment extends RowMeta {
  /** Local file (journal folder) or a SHINOBI asset id prefixed `asset:`. */
  uri: string;
  thumbUri: string | null;
  width: number;
  height: number;
  mime: string;
  bytes: number;
  caption: string;
  alt: string;
  source: 'device' | 'shinobi';
  /** Upload to cloud storage: local-only until sync is enabled. */
  uploadState: 'local' | 'pending' | 'uploading' | 'uploaded' | 'failed';
  remotePath: string | null;
}

export type VersionReason = 'auto' | 'manual' | 'before-restore' | 'conflict-remote' | 'conversion';
export const VERSION_REASON_LABEL: Record<VersionReason, string> = {
  auto: 'Automatic checkpoint', manual: 'Save point', 'before-restore': 'Before restoring', 'conflict-remote': 'Other device’s version', conversion: 'Before conversion',
};

export interface DocumentVersion {
  id: string;
  documentId: string;
  createdAt: string;
  reason: VersionReason;
  label: string;
  title: string;
  subtitle: string;
  content: DocContent;
  hash: string;
  wordCount: number;
}

export type ActivityVerb = 'saved' | 'annotated' | 'created' | 'updated' | 'completed' | 'published' | 'restored' | 'deleted' | 'converted' | 'imported';
export interface Activity {
  id: string;
  at: string;
  verb: ActivityVerb;
  itemType: 'reference' | 'collection' | 'document' | 'investigation' | 'attachment' | 'backup';
  itemId: string;
  title: string;
}

/** Anything the Journal can link together in its connection graph. */
export type NodeType = 'entity' | 'reference' | 'document' | 'investigation' | 'collection' | 'attachment';
export interface JournalLink {
  id: string;
  fromType: NodeType;
  fromId: string;
  toType: NodeType;
  toId: string;
  note: string;
  createdAt: string;
}

export const emptyContent = (): DocContent => ({ v: 1, blocks: [], posts: [] });
