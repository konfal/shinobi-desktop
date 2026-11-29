import { useState, type ReactNode } from 'react';

import { listArchive } from '@/database/repository';
import { elements } from '@/design-system/tokens';
import { AFFINITY_QUESTIONS, affinityResult, type BasicNature } from '@/features/academy/affinity';
import { useAcademy } from '@/features/academy/useAcademy';
import { SPECIALIZATIONS, useUser } from '@/store/user';

import { goBack } from '../../router/router';
import { Button } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';

const NATURES: { key: BasicNature; label: string; kanji: string }[] = [
  { key: 'fire', label: 'Fire', kanji: '火' }, { key: 'wind', label: 'Wind', kanji: '風' }, { key: 'lightning', label: 'Lightning', kanji: '雷' },
  { key: 'earth', label: 'Earth', kanji: '土' }, { key: 'water', label: 'Water', kanji: '水' },
];

/** The reader's fictional shinobi (mobile IdentityScreen), saved to the shared user store as it changes. */
export function IdentityScreen() {
  const progress = useUser((s) => s.progress);
  const identity = useUser((s) => s.identity);
  const setIdentity = useUser((s) => s.setIdentity);
  const { titles, rank } = useAcademy();
  const [name, setName] = useState(identity.name ?? '');
  const [quiz, setQuiz] = useState<BasicNature[] | null>(null);
  const villages = listArchive('village', progress).filter((v) => /gakure$/i.test(v.name));
  const clans = listArchive('clan', progress);
  const title = identity.title && titles.includes(identity.title) ? identity.title : rank.rank.title;
  const saveName = () => setIdentity({ name: name.trim().slice(0, 32) || undefined });
  const answer = (n: BasicNature) => {
    const picks = [...(quiz ?? []), n];
    setQuiz(picks);
    if (picks.length === AFFINITY_QUESTIONS.length) { const r = affinityResult(picks); if (r) setIdentity({ nature: r }); }
  };
  const step = quiz && quiz.length < AFFINITY_QUESTIONS.length ? AFFINITY_QUESTIONS[quiz.length] : undefined;

  return (
    <div className="page page--narrow identity">
      <header className="page-head">
        <EditorialLabel>Academy · Identity</EditorialLabel>
        <h1 className="title">Your shinobi</h1>
        <p className="small secondary">A fictional identity, just for fun. Nothing here is a statement about you, and clan choices are an affiliation you pick, not a claim of descent.</p>
      </header>
      <Field title="Shinobi name">
        <label className="field"><input value={name} maxLength={32} onChange={(e) => setName(e.target.value)} onBlur={saveName} onKeyDown={(e) => { if (e.key === 'Enter') saveName(); }} placeholder="What should the Academy call you?" aria-label="Shinobi name" /></label>
      </Field>
      <Field title="Village"><Choices label="Village" value={identity.village} options={villages.map((v) => ({ key: v.id, label: v.name }))} onChange={(village) => setIdentity({ village })} /></Field>
      <Field title="Clan affiliation (optional)">
        <Choices label="Clan" value={identity.clan ?? '__none'} options={[{ key: '__none', label: 'None' }, ...clans.map((c) => ({ key: c.id, label: c.name }))]} onChange={(k) => setIdentity({ clan: k === '__none' ? undefined : k })} />
      </Field>
      <Field title="Chakra nature">
        <Choices label="Chakra nature" value={identity.nature} options={NATURES.map((n) => ({ key: n.key, label: `${n.kanji}  ${n.label}`, tint: elements[n.key].primary }))} onChange={(nature) => setIdentity({ nature })} />
        {quiz === null ? <button type="button" className="text-btn accent" onClick={() => setQuiz([])}>Not sure? Take the five-question nature quiz →</button>
          : step ? (
            <div className="panel nature-quiz">
              <span className="caption muted">{`Nature quiz · ${quiz.length + 1} of ${AFFINITY_QUESTIONS.length} · just for fun`}</span>
              <p className="bodyStrong">{step.prompt}</p>
              {step.answers.map((a) => <button key={a.label} type="button" className="suggestion" onClick={() => answer(a.nature)}><span>{a.label}</span></button>)}
            </div>
          ) : (
            <div className="panel nature-quiz">
              <p className="bodyStrong">{`Your shinobi leans towards ${NATURES.find((n) => n.key === identity.nature)?.label ?? '—'}.`}</p>
              <p className="caption muted">A game, not a measure of anything real. Change it any time above.</p>
              <button type="button" className="text-btn accent" onClick={() => setQuiz([])}>Retake</button>
            </div>
          )}
      </Field>
      <Field title="Specialization">
        <Choices label="Specialization" value={identity.specialization} options={SPECIALIZATIONS.map((s) => ({ key: s, label: s[0]!.toUpperCase() + s.slice(1) }))} onChange={(specialization) => setIdentity({ specialization })} />
      </Field>
      <Field title="Title">
        <Choices label="Title" value={title} options={titles.map((t) => ({ key: t, label: t }))} onChange={(t) => setIdentity({ title: t })} />
        <p className="caption muted">Ranks and achievements unlock more titles.</p>
      </Field>
      <div><Button onClick={() => { saveName(); goBack(); }}>Done</Button></div>
    </div>
  );
}

function Field({ title, children }: { title: string; children: ReactNode }) {
  return <section className="filter-group"><span className="label muted">{title}</span>{children}</section>;
}

function Choices<K extends string>({ label, value, options, onChange }: { label: string; value?: string; options: { key: K; label: string; tint?: string }[]; onChange: (k: K) => void }) {
  if (!options.length) return <p className="caption muted">Nothing to choose from at your spoiler setting yet.</p>;
  return (
    <div className="chips" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.key} type="button" role="radio" aria-checked={o.key === value} className="choice" aria-pressed={o.key === value}
          style={o.key === value && o.tint ? { borderColor: o.tint } : undefined} onClick={() => onChange(o.key)}>{o.label}</button>
      ))}
    </div>
  );
}
