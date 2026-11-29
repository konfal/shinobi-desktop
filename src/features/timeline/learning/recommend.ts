/**
 * Recommendations from actual learning context — never filler.
 *
 * Each suggestion says why it is suggested, and each reason comes from
 * something the reader did: a review falling due, a lesson started but not
 * taken, or an event they studied whose causes, consequences, people or era
 * they have not looked at yet. Nothing beyond the reader's spoiler setting
 * is ever suggested.
 */
import { isFactRevealed } from '../../spoilers/spoilers.ts';
import { causalChain, eventView, historyIndex, historyOf, shell } from '../engine/history.ts';
import type { AnyEntityLike, EntityRef, ReaderProgress } from '../engine/types.ts';
import { dueReviews, masteryLevel, levelIndex, type ConceptRecord } from './mastery.ts';

export interface Recommendation {
  kind: 'review' | 'lesson' | 'deepen' | 'era' | 'next' | 'start';
  ref: EntityRef;
  entity: AnyEntityLike;
  reason: string;
}

export function recommend(records: Record<string, ConceptRecord>, progress: ReaderProgress, now: number, limit = 6): Recommendation[] {
  const idx = historyIndex();
  const out: Recommendation[] = [];
  const seen = new Set<string>();
  const push = (r: Recommendation) => {
    const k = `${r.ref.kind}:${r.ref.id}`;
    if (seen.has(k) || out.length >= limit) return;
    seen.add(k);
    out.push(r);
  };
  const visibleEvent = (id: string) => {
    const e = idx.eventById.get(id);
    return e && isFactRevealed(e, progress) && (!e.era || isFactRevealed(idx.eraById.get(e.era) ?? e, progress)) ? e : undefined;
  };

  // 1. Reviews that are due.
  for (const r of dueReviews(records, now)) {
    const e = r.kind === 'event' ? visibleEvent(r.id) : idx.eraById.get(r.id);
    if (!e || !isFactRevealed(e, progress)) continue;
    push({ kind: 'review', ref: { kind: r.kind, id: r.id }, entity: shell(e), reason: 'Due for review — a short recall session keeps it from fading.' });
  }

  // 2. Read but never practised.
  for (const r of Object.values(records)) {
    if (r.kind !== 'event' || !r.readAt || r.sessions.length) continue;
    const e = visibleEvent(r.id);
    if (e) push({ kind: 'lesson', ref: { kind: 'event', id: e.id }, entity: shell(e), reason: 'You have read this one. A lesson turns it into something you remember.' });
  }

  // 3. Deepen what was studied: causes, consequences, people, places.
  const studied = Object.values(records)
    .filter((r) => r.kind === 'event' && levelIndex(masteryLevel(r)) >= levelIndex('learning'))
    .sort((a, b) => (b.lastAt ?? b.readAt ?? 0) - (a.lastAt ?? a.readAt ?? 0));
  for (const r of studied) {
    const v = eventView(r.id, progress);
    if (!v) continue;
    for (const back of causalChain(r.id, 'back', progress, 1)) {
      if (!records[back.event.id]) push({ kind: 'deepen', ref: { kind: 'event', id: back.event.id }, entity: back.event, reason: `Helps explain “${v.event.name}”, which you studied: ${back.via}` });
    }
    for (const fwd of causalChain(r.id, 'forward', progress, 1)) {
      if (!records[fwd.event.id]) push({ kind: 'deepen', ref: { kind: 'event', id: fwd.event.id }, entity: fwd.event, reason: `What “${v.event.name}” led to: ${fwd.via}` });
    }
    // The main people's other history.
    for (const p of v.participants.filter((x) => x.role === 'leader' || x.role === 'initiator').slice(0, 2)) {
      for (const h of historyOf(p.ref, progress)) {
        if (h.event.id !== r.id && !records[h.event.id]) {
          push({ kind: 'deepen', ref: { kind: 'event', id: h.event.id }, entity: h.event, reason: `${p.entity.name} also shaped this event — it adds to what you learned in “${v.event.name}”.` });
          break;
        }
      }
    }
    if (v.era && !records[v.era.id]) push({ kind: 'era', ref: { kind: 'era', id: v.era.id }, entity: v.era, reason: `The world in which “${v.event.name}” happened.` });
  }

  // 4. Next in chronology after the latest studied event.
  const order = idx.events.filter((e) => visibleEvent(e.id));
  const last = studied[0];
  if (last) {
    const i = order.findIndex((e) => e.id === last.id);
    const next = order.slice(i + 1).find((e) => !records[e.id]);
    if (next) push({ kind: 'next', ref: { kind: 'event', id: next.id }, entity: shell(next), reason: 'Next in the timeline after what you studied last.' });
  }

  // 5. A first step for a reader who has not started.
  if (!out.length) {
    const first = order.find((e) => e.history?.scale === 'major') ?? order[0];
    if (first) push({ kind: 'start', ref: { kind: 'event', id: first.id }, entity: shell(first), reason: 'The earliest major event you can read at your spoiler setting.' });
  }
  return out;
}

export interface Achievement { key: string; label: string; detail: string; earned: boolean }

/** A few honest milestones — earned by learning, not by tapping. */
export function achievements(records: Record<string, ConceptRecord>, progress: ReaderProgress): Achievement[] {
  const idx = historyIndex();
  const rs = Object.values(records);
  const levels = rs.map((r) => masteryLevel(r));
  const familiar = levels.filter((l) => levelIndex(l) >= levelIndex('familiar')).length;
  const eraComplete = idx.eras.filter((era) => isFactRevealed(era, progress)).some((era) => {
    const evs = idx.events.filter((e) => e.era === era.id && isFactRevealed(e, progress));
    return evs.length >= 2 && evs.every((e) => records[e.id]?.readAt);
  });
  const chain = rs.some((r) => causalChain(r.id, 'forward', progress, 2).filter((x) => records[x.event.id]?.sessions.length).length >= 2);
  return [
    { key: 'first-lesson', label: 'First lesson', detail: 'Completed a lesson.', earned: rs.some((r) => r.sessions.length > 0) },
    { key: 'era-read', label: 'An era, cover to cover', detail: 'Read every event you can see in one era.', earned: eraComplete },
    { key: 'five-familiar', label: 'Five concepts familiar', detail: 'Five events or eras at "Familiar" or above.', earned: familiar >= 5 },
    { key: 'chain', label: 'Cause and effect', detail: 'Studied three events linked by causes.', earned: chain },
    { key: 'proficient', label: 'Long memory', detail: 'Recalled an event well on two separate days.', earned: levels.some((l) => levelIndex(l) >= levelIndex('proficient')) },
  ];
}
