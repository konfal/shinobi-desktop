import { TAG_LABEL } from '../intel/engine/chronology.ts';
import { refName } from '../intel/engine/reasoning.ts';
import { RELATION_LABEL, type CaseSpec } from '../intel/engine/schema.ts';
import { pairKey, type CaseProgress, type Step, type WallLink } from '../intel/engine/state.ts';
import type { Play } from '../scenario/engine.ts';
import type { Investigation } from '../scenario/schema.ts';
import { desk, log } from './desk.ts';
export function sceneTrail(sc: Investigation, p: Play, n: Play): Play {
  const a = n.last;
  if (!a || p.last === a || a.tone === 'warning' || n.pending) return n;
  // Looking again, or hearing the same tip, changes nothing worth recording.
  const same = (['done', 'choices', 'clues', 'tipsUsed'] as const).every((k) => n[k].length === p[k].length);
  if (same && n.scene === p.scene && n.phase === p.phase) return n;
  const clue = sc.clues.find((c) => c.id === a.clues[0]);
  const kind =
    n.scene !== p.scene || a.tone === 'scene'
      ? 'Location'
      : a.tone === 'tip'
        ? 'Advice'
        : clue?.kind === 'testimony'
          ? 'Witness'
          : clue?.kind === 'ability'
            ? 'Team'
            : clue?.kind === 'record'
              ? 'Document'
              : 'Scene';
  return { ...n, desk: log(n.desk ?? desk(sc.id, p.startedAt), kind, a.title, a.text, a.clues, n.spent - p.spent) };
}
export function classicTrail(spec: CaseSpec, p: CaseProgress, step: Step) {
  const n = step.state;
  let d = n.desk ?? desk(spec.id, p.startedAt);
  const start = d.trail;
  const held = (ids: string[]) => ids.filter((id) => n.discovered.includes(id));
  const both = (a: string, b: string) => refName(spec, a) + ' × ' + refName(spec, b);
  const fresh = n.discovered.filter((id) => !p.discovered.includes(id));
  if (!p.briefingRead && n.briefingRead)
    d = log(
      d,
      'Briefing',
      spec.briefing.from,
      [...spec.briefing.incident, ...spec.briefing.objectives, ...spec.briefing.known, ...spec.briefing.unknown].join('\n'),
      n.discovered,
    );
  for (const o of spec.objects)
    if (n.examined.includes(o.id) && !p.examined.includes(o.id)) d = log(d, 'Scene', o.label, o.description, held(o.reveals));
  for (const req of spec.requests)
    if (n.requests.includes(req.id) && !p.requests.includes(req.id))
      d = log(d, 'Request', req.label, req.description, held(req.reveals));
  for (const key of n.topics.filter((x) => !p.topics.includes(x))) {
    const [person, id] = key.split('/');
    const t = spec.witnesses.find((w) => w.person === person)?.topics.find((x) => x.id === id);
    if (t)
      d = log(
        d,
        'Witness',
        (spec.people.find((x) => x.id === person)?.name ?? 'Witness') + ' · ' + t.label,
        t.answer.join('\n'),
        held(t.reveals),
      );
  }
  for (const key of n.details.filter((x) => !p.details.includes(x))) {
    const [id, part] = key.split('/');
    const e = spec.evidence.find((x) => x.id === id),
      detail = e?.details.find((x) => x.id === part);
    if (e && detail) d = log(d, 'Detail', e.title + ' · ' + detail.label, detail.reveals, [e.id]);
  }
  for (const key of n.comparisons.filter((x) => !p.comparisons.includes(x))) {
    const c = spec.comparisons.find((x) => pairKey(x.a, x.b) === key);
    if (c) d = log(d, 'Comparison', both(c.a, c.b), c.result, [c.a, c.b]);
  }
  for (const c of spec.contradictions)
    if (n.contradictions.includes(c.id) && !p.contradictions.includes(c.id))
      d = log(d, 'Conflict', both(c.a, c.b), c.explain, [c.a, c.b]);
  for (const h of n.hypotheses)
    if (!p.hypotheses.includes(h))
      d = log(
        d,
        'Theory',
        h.title || 'Working theory',
        [
          h.status === 'rejected' ? 'Rejected' : h.tested ? 'Tested' : 'Draft',
          ...(['culprit', 'method', 'window'] as const).map((k) => spec.axes[k].find((o) => o.id === h[k])?.label),
        ]
          .filter(Boolean)
          .join(' · '),
        [...h.supports, ...h.contradicts],
      );
  for (const h of p.hypotheses)
    if (!n.hypotheses.some((x) => x.id === h.id)) d = log(d, 'Theory', h.title || 'Working theory', 'Deleted.');
  for (const key of n.routes.filter((x) => !p.routes.includes(x))) {
    const r = spec.routes.find((x) => pairKey(x.from, x.to) === key);
    if (r)
      d = log(
        d,
        'Map',
        refName(spec, 'l:' + r.from) + ' ↔ ' + refName(spec, 'l:' + r.to),
        'About ' + r.minutes + ' minutes. ' + r.note,
        held(r.reveals),
      );
  }
  // A string is worth an entry when it is new, means something else, or is judged differently.
  const cards = (l: WallLink) => [l.a, l.b].filter((x) => x.startsWith('e:')).map((x) => x.slice(2));
  for (const l of n.wall.links) {
    const was = p.wall.links.find((x) => x.id === l.id);
    if (!was || was.relation !== l.relation || was.verdict !== l.verdict)
      d = log(d, 'Wall', both(l.a, l.b), RELATION_LABEL[l.relation] + ' — ' + l.feedback, cards(l));
  }
  for (const l of p.wall.links)
    if (!n.wall.links.some((x) => x.id === l.id)) d = log(d, 'Wall', both(l.a, l.b), 'String removed.', cards(l));
  if (n.chrono !== p.chrono)
    for (const e of spec.chronology) {
      const at = n.chrono.placements[e.id],
        was = p.chrono.placements[e.id];
      const name = (id: string | null, edge: string) => spec.chronology.find((x) => x.id === id)?.label ?? edge;
      if (at?.after !== was?.after || at?.before !== was?.before)
        d = log(
          d,
          'Timeline',
          e.label,
          at ? 'Placed after “' + name(at.after, 'start') + '” and before “' + name(at.before, 'end') + '”.' : 'Placement removed.',
          held(e.sources),
        );
      const tag = n.chrono.tags[e.id];
      if (tag !== p.chrono.tags[e.id])
        d = log(d, 'Timeline', e.label, tag ? 'Judged: ' + TAG_LABEL[tag] : 'Judgement cleared.', held(e.sources));
    }
  for (const h of spec.hints)
    if (n.hintsUsed.includes(h.id) && !p.hintsUsed.includes(h.id)) d = log(d, 'Advice', 'Senior analyst', h.text);
  // Finds the entries above already show are not listed a second time.
  const shown = new Set(d.trail.slice(0, d.trail.length - start.length).flatMap((e) => e.refs));
  for (const id of fresh) {
    const e = spec.evidence.find((x) => x.id === id);
    if (e && !shown.has(id)) d = log(d, 'Discovery', e.title, e.summary, [id]);
  }
  return { ...n, desk: d };
}
/** A record as the notebook shows it: everything visible on it, plus the details already inspected. */
export function recordBody(e: CaseSpec['evidence'][number], st: Pick<CaseProgress, 'details'>) {
  return [
    e.summary,
    ...e.lines.map((l) => l.text),
    ...e.faces.map((f) => f.label + ': ' + f.description),
    ...e.details.filter((d) => st.details.includes(e.id + '/' + d.id)).map((d) => d.reveals),
  ].join('\n');
}
