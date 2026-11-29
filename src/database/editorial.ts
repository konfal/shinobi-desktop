/**
 * Editorial decisions made in the admin dashboard (`npm run admin`), stored as
 * data in content/editorial.json and applied on top of everything else:
 *
 *   curated > enrichment > imported, then editorial decisions.
 *
 * An editor can approve an entry (review status), correct its reveal point
 * (gate + how it is backed), adjust its tagline / importance / element, hide
 * a bad import, and add or remove relationships. Every change is also logged.
 * Pure — unit-tested; the dashboard and the app use the same function, so
 * what the editor previews is exactly what ships.
 */
import type { ArchiveEntry, Character, Citation, EntityRef, GateStatus, Jutsu, RelationshipType, ReviewStatus, SpoilerGate, VerificationStatus } from './types.ts';

export interface EntityDecision {
  /** Approval state shown on the record panel. */
  status?: Extract<ReviewStatus, 'needs-review' | 'reviewed' | 'verified'>;
  /** Corrected reveal point. `gateStatus` says how it is backed. */
  gate?: SpoilerGate;
  gateStatus?: Extract<GateStatus, 'verified' | 'cited' | 'unverified'>;
  cites?: Citation[];
  tagline?: string;
  importance?: Character['importance'];
  element?: Character['element'];
  /** Rejected: removed from the app, with everything that points to it. */
  hidden?: boolean;
  note?: string;
}

export interface RelationshipDecision {
  source: string; // character id
  target: EntityRef;
  type: RelationshipType;
  note: string;
  inverseNote?: string;
  gate?: SpoilerGate;
  gateStatus?: Extract<GateStatus, 'verified' | 'cited' | 'unverified'>;
  cites?: Citation[];
}

export interface ReviewLogEntry { at: string; entity: string; action: string; note?: string }

/**
 * An editor's verdict on one factual claim (canon audit), keyed by the
 * claim id the record carries (e.g. "character:neji:rank:part-2").
 * `verified` is only ever set here — never by import or research.
 */
export interface ClaimDecision {
  status: Exclude<VerificationStatus, 'unverified'>;
  /** Who checked the primary source. Required for `verified`. */
  reviewer: string;
  at: string;
  /** What was checked (e.g. "Vol. 28, ch. 246 p. 7" or "Tō no Sho p. 132"). */
  evidence?: string;
  note?: string;
}

export interface Editorial {
  /** Keyed "kind:id", e.g. "character:naruto". */
  entities: Record<string, EntityDecision>;
  relationships: { add: RelationshipDecision[]; remove: { source: string; target: EntityRef; type: RelationshipType }[] };
  /** Canon-audit verdicts per claim id (optional for files written before the audit). */
  claims?: Record<string, ClaimDecision>;
  log: ReviewLogEntry[];
}

export const emptyEditorial = (): Editorial => ({ entities: {}, relationships: { add: [], remove: [] }, claims: {}, log: [] });

/** Applies claim verdicts to a character's rank records: verified/disputed/unknown relabel, rejected removes. */
function applyClaims(c: Character, claims: Record<string, ClaimDecision>): Character {
  if (!c.ranks?.length) return c;
  let changed = false;
  const ranks = c.ranks.flatMap((r) => {
    const d = claims[r.value.claim];
    if (!d) return [r];
    changed = true;
    if (d.status === 'rejected') return [];
    return [{
      ...r,
      value: {
        ...r.value,
        verification: d.status,
        ...(d.status === 'verified' ? { reviewedBy: d.reviewer, reviewedAt: d.at } : {}),
        ...(d.note ? { note: r.value.note ? `${r.value.note} Editor: ${d.note}` : `Editor: ${d.note}` } : {}),
      },
    }];
  });
  return changed ? { ...c, ranks } : c;
}

interface Content { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] }

const keyOfChar = (id: string) => `character:${id}`;
const keyOfRef = (r: EntityRef) => `${r.kind}:${r.id}`;

function patchEntity<T extends { gate?: SpoilerGate; gateStatus?: GateStatus; cites?: Citation[]; provenance: Character['provenance']; tagline: string; element: Character['element'] }>(e: T, d: EntityDecision | undefined): T {
  if (!d) return e;
  const out = { ...e };
  if (d.status) out.provenance = { ...out.provenance, status: d.status };
  if (d.gate) { out.gate = d.gate; out.gateStatus = d.gateStatus ?? 'verified'; out.cites = d.cites ?? out.cites; }
  else if (d.gateStatus) out.gateStatus = d.gateStatus;
  if (d.tagline) out.tagline = d.tagline;
  if (d.element) out.element = d.element;
  return out;
}

export function applyEditorial<C extends Content>(content: C, ed: Editorial): C {
  const hidden = new Set(Object.entries(ed.entities).filter(([, d]) => d.hidden).map(([k]) => k));
  const keep = (r: EntityRef) => !hidden.has(keyOfRef(r));
  const removed = new Set(ed.relationships.remove.map((r) => `${r.source}|${keyOfRef(r.target)}|${r.type}`));

  const characters = content.characters
    .filter((c) => !hidden.has(keyOfChar(c.id)))
    .map((c) => {
      const d = ed.entities[keyOfChar(c.id)];
      const base = patchEntity(c, d);
      const rels = base.relationships
        .filter((r) => keep(r.value.target) && !removed.has(`${c.id}|${keyOfRef(r.value.target)}|${r.value.type}`))
        .concat(ed.relationships.add
          .filter((a) => a.source === c.id && keep(a.target))
          .map((a) => ({
            value: { target: a.target, type: a.type, note: a.note, ...(a.inverseNote ? { inverseNote: a.inverseNote } : {}) },
            ...(a.gate ? { gate: a.gate } : {}),
            gateStatus: a.gateStatus ?? (a.gate ? 'verified' : 'unverified'),
            ...(a.cites ? { cites: a.cites } : {}),
            origin: 'curated', // written by the editor
          }) as Character['relationships'][number]));
      return applyClaims({
        ...base,
        ...(d?.importance ? { importance: d.importance } : {}),
        relationships: rels,
        techniques: base.techniques.filter((t) => !hidden.has(`jutsu:${t.value}`)),
      }, ed.claims ?? {});
    });

  const jutsu = content.jutsu.filter((j) => !hidden.has(`jutsu:${j.id}`)).map((j) => patchEntity(j, ed.entities[`jutsu:${j.id}`]));
  const archive = content.archive
    .filter((a) => !hidden.has(`${a.kind}:${a.id}`))
    .map((a) => {
      const p = patchEntity(a, ed.entities[`${a.kind}:${a.id}`]);
      return { ...p, related: p.related.filter((r) => keep(r.value)) };
    });
  return { ...content, characters, jutsu, archive };
}

/* ------------------------------------------------------------------ */
/* Editing helpers (used by the dashboard; pure)                       */
/* ------------------------------------------------------------------ */

const now = () => new Date().toISOString();

export function decide(ed: Editorial, key: string, patch: Partial<EntityDecision> | null, action: string, at = now()): Editorial {
  const entities = { ...ed.entities };
  if (patch === null) delete entities[key];
  else {
    const merged = { ...entities[key], ...patch };
    for (const k of Object.keys(merged) as (keyof EntityDecision)[]) if (merged[k] === undefined || merged[k] === null) delete merged[k];
    if (Object.keys(merged).length) entities[key] = merged; else delete entities[key];
  }
  return { ...ed, entities, log: [{ at, entity: key, action, ...(patch?.note ? { note: patch.note } : {}) }, ...ed.log].slice(0, 500) };
}

/** Records (or withdraws, with `null`) an editor's verdict on a claim. */
export function decideClaim(ed: Editorial, claim: string, decision: ClaimDecision | null, at = now()): Editorial {
  const claims = { ...(ed.claims ?? {}) };
  if (decision === null) delete claims[claim];
  else claims[claim] = decision;
  const action = decision ? `claim ${decision.status}` : 'claim decision withdrawn';
  const entity = claim.split(':').slice(0, 2).join(':');
  return { ...ed, claims, log: [{ at, entity, action: `${action}: ${claim}`, ...(decision?.note ? { note: decision.note } : {}) }, ...ed.log].slice(0, 500) };
}

const sameRel = (a: { source: string; target: EntityRef; type: string }, b: { source: string; target: EntityRef; type: string }) =>
  a.source === b.source && a.type === b.type && keyOfRef(a.target) === keyOfRef(b.target);

export function addRelationship(ed: Editorial, rel: RelationshipDecision, at = now()): Editorial {
  return {
    ...ed,
    relationships: {
      add: [...ed.relationships.add.filter((r) => !sameRel(r, rel)), rel],
      remove: ed.relationships.remove.filter((r) => !sameRel(r, rel)),
    },
    log: [{ at, entity: keyOfChar(rel.source), action: `add ${rel.type} → ${keyOfRef(rel.target)}` }, ...ed.log].slice(0, 500),
  };
}

export function removeRelationship(ed: Editorial, rel: { source: string; target: EntityRef; type: RelationshipType }, at = now()): Editorial {
  const wasAdded = ed.relationships.add.some((r) => sameRel(r, rel));
  return {
    ...ed,
    relationships: {
      add: ed.relationships.add.filter((r) => !sameRel(r, rel)),
      // An editorial addition is simply withdrawn; an existing bond is suppressed.
      remove: wasAdded ? ed.relationships.remove : [...ed.relationships.remove.filter((r) => !sameRel(r, rel)), rel],
    },
    log: [{ at, entity: keyOfChar(rel.source), action: `remove ${rel.type} → ${keyOfRef(rel.target)}` }, ...ed.log].slice(0, 500),
  };
}
