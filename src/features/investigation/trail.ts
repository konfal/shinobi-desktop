import type { CaseSpec } from '../intel/engine/schema.ts';
import type { CaseProgress, Step } from '../intel/engine/state.ts';
import type { Play } from '../scenario/engine.ts';
import type { Investigation } from '../scenario/schema.ts';
import { desk, log } from './desk.ts';
export function sceneTrail(sc: Investigation, p: Play, n: Play): Play {
  const a = n.last;
  if (!a || p.last === a || a.tone === 'warning' || n.pending) return n;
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
  if (!p.briefingRead && n.briefingRead)
    d = log(
      d,
      'Briefing',
      spec.briefing.from,
      [...spec.briefing.incident, ...spec.briefing.objectives, ...spec.briefing.known, ...spec.briefing.unknown].join('\n'),
      n.discovered,
    );
  const fresh = n.discovered.filter((id) => !p.discovered.includes(id));
  for (const o of spec.objects)
    if (n.examined.includes(o.id) && !p.examined.includes(o.id))
      d = log(
        d,
        'Scene',
        o.label,
        'Scene inspection',
        o.reveals.filter((id) => n.discovered.includes(id)),
      );
  for (const req of spec.requests)
    if (n.requests.includes(req.id) && !p.requests.includes(req.id))
      d = log(d, 'Request', req.label, req.description, fresh);
  for (const key of n.topics.filter((x) => !p.topics.includes(x))) {
    const [person, id] = key.split('/');
    const t = spec.witnesses.find((w) => w.person === person)?.topics.find((x) => x.id === id);
    if (t)
      d = log(
        d,
        'Witness',
        (spec.people.find((x) => x.id === person)?.name ?? 'Witness') + ' · ' + t.label,
        t.answer.join('\n'),
        fresh,
      );
  }
  for (const id of [...fresh, ...n.opened.filter((x) => !p.opened.includes(x))]) {
    const e = spec.evidence.find((x) => x.id === id);
    if (e && n.discovered.includes(id)) d = log(d, fresh.includes(id) ? 'Discovery' : 'Opened', e.title, e.summary, [id]);
  }
  for (const key of n.details.filter((x) => !p.details.includes(x))) {
    const [id, part] = key.split('/');
    const e = spec.evidence.find((x) => x.id === id),
      detail = e?.details.find((x) => x.id === part);
    if (e && detail) d = log(d, 'Detail', e.title + ' · ' + detail.label, detail.reveals, [e.id]);
  }
  for (const pair of n.comparisons.filter((x) => !p.comparisons.includes(x)))
    d = log(d, 'Comparison', 'Compared records', step.feedback.map((f) => f.text).join('\n'), pair.split('|'));
  for (const c of spec.contradictions)
    if (n.contradictions.includes(c.id) && !p.contradictions.includes(c.id))
      d = log(d, 'Conflict', 'Flagged a contradiction', step.feedback.map((f) => f.text).join('\n'), [c.a, c.b]);
  for (const h of n.hypotheses)
    if (!p.hypotheses.includes(h))
      d = log(
        d,
        'Theory',
        h.title || 'Working theory',
        [
          h.tested ? 'Tested' : 'Draft',
          ...(['culprit', 'method', 'window'] as const).map((k) => spec.axes[k].find((o) => o.id === h[k])?.label),
        ]
          .filter(Boolean)
          .join(' · '),
        [...h.supports, ...h.contradicts],
      );
  if (n.routes.length > p.routes.length)
    d = log(d, 'Map', 'Route measured', step.feedback.map((f) => f.text).join('\n'), fresh);
  if (n.wall.links.length > p.wall.links.length)
    d = log(d, 'Wall', 'Evidence linked', n.wall.links.at(-1)?.feedback ?? '', fresh);
  return { ...n, desk: d };
}
