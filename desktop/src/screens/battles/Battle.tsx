import { useEffect, useMemo, type KeyboardEvent } from 'react';

import { battleById } from '@/database/battles/catalog';
import type { TacticCategory } from '@/database/battles/schema';
import { elements } from '@/design-system/tokens';
import {
  battleView, CATEGORY_LABEL, cardOf, isBattleVisible, KIND_LABEL, SERIES_LABEL, TYPE_LABEL, type BattleView, type ClaimView, type PersonView,
} from '@/features/battles/model';
import { useBattleHistory, type BattleSection } from '@/features/battles/store';
import { chapterTitle, lookup, useBattles } from '@/features/battles/useBattles';

import { Link, navigate } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { LinkButton } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';
import { Block, EntityChip, EntityChips, EVIDENCE, InsightToggle, Kicker, ranges, ReviewState, Sealed, Sources as SourceLine, Versus } from './kit';

const SECTIONS: { id: BattleSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'progression', label: 'Progression' },
  { id: 'tactics', label: 'Tactics' },
  { id: 'abilities', label: 'Abilities' },
  { id: 'impact', label: 'Impact' },
  { id: 'sources', label: 'Sources' },
  { id: 'related', label: 'Related' },
];
const isSection = (s?: string): s is BattleSection => SECTIONS.some((x) => x.id === s);

/**
 * One battle analysis (mobile /battles/[id]). The shared view model gates
 * every line at its latest cited chapter; this screen only lays it out.
 * The open section is in the URL (replaced, so Back leaves the battle).
 */
export function BattleScreen({ id, section: raw }: { id: string; section?: string }) {
  const { progress } = useBattles();
  const open = useBattleHistory((s) => s.open);
  const remember = useBattleHistory((s) => s.setSection);
  const section: BattleSection = isSection(raw) ? raw : 'overview';

  const battle = battleById(id);
  const view = useMemo(() => (battle ? battleView(battle, progress, lookup, chapterTitle) : null), [battle, progress]);

  useEffect(() => { if (view) open(id); }, [id, !!view]); // eslint-disable-line react-hooks/exhaustive-deps -- record a genuine open once
  useEffect(() => { if (view) remember(id, section); }, [id, section, !!view]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (s: BattleSection) => {
    navigate({ name: 'battle', id, section: s }, { replace: true });
    // Keep the reader's place: the start of the section, just under the pinned tabs.
    const main = document.getElementById('main');
    const bar = document.getElementById('bi-tabs');
    if (main && bar && bar.getBoundingClientRect().top <= main.getBoundingClientRect().top + 1) {
      requestAnimationFrame(() => document.getElementById('bi-panel')?.scrollIntoView({ block: 'start' }));
    }
  };

  if (!battle) {
    return (
      <div className="page">
        <EmptyState page kanji="迷" title="No such battle analysis" action={<LinkButton to={{ name: 'battles' }} variant="ghost">All battle analyses</LinkButton>}>
          This analysis does not exist, or it has been removed.
        </EmptyState>
      </div>
    );
  }
  if (!view) {
    return (
      <div className="page">
        <EmptyState page kanji="封" title="Beyond your progress" action={<div className="row-actions"><LinkButton to={{ name: 'settings' }} icon="lock">Spoiler protection</LinkButton><LinkButton to={{ name: 'battles' }} variant="ghost">All battle analyses</LinkButton></div>}>
          This battle opens at the chapter where it begins. Read further, or change how far you are in your spoiler settings.
        </EmptyState>
      </div>
    );
  }

  const tint = elements[battle.element].secondary;
  const end = view.phases.length && view.phases.every((p) => p.to != null) ? Math.max(...view.phases.map((p) => p.to!)) : null;
  const i = SECTIONS.findIndex((s) => s.id === section);
  const next = SECTIONS[i + 1];

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = SECTIONS[(i + (e.key === 'ArrowRight' ? 1 : SECTIONS.length - 1)) % SECTIONS.length]!;
    choose(n.id);
    requestAnimationFrame(() => document.getElementById(`bi-tab-${n.id}`)?.focus());
  };

  return (
    <div className="page bi bi-battle" style={{ ['--bi-tint' as string]: tint }}>
      <header className="bi-battle__head">
        <div className="bi-battle__title">
          <Kicker kanji={battle.kanji}>Battle analysis</Kicker>
          <h1 className="title">{view.title}</h1>
          <p className="caption muted">{`${view.card.series} · ${view.card.arc} · ${end ? `Ch. ${battle.span.from}–${end}` : `From Ch. ${battle.span.from}`}`}</p>
          <div className="chips">{battle.types.map((t) => <span key={t} className="chip">{TYPE_LABEL[t]}</span>)}</div>
          <ReviewState reviewed={view.review.reviewed} label={view.review.label} />
        </div>
        <Versus card={view.card} size={128} />
      </header>

      <div className="bi-tabs" id="bi-tabs" role="tablist" aria-label="Analysis sections" onKeyDown={onTabKey}>
        {SECTIONS.map((s) => (
          <button key={s.id} id={`bi-tab-${s.id}`} type="button" role="tab" className="tab" aria-selected={s.id === section} aria-controls="bi-panel"
            aria-current={s.id === section ? 'page' : undefined} tabIndex={s.id === section ? 0 : -1} onClick={() => choose(s.id)}>{s.label}</button>
        ))}
      </div>

      <div className="bi-battle__body">
        <div className="bi-panel" id="bi-panel" role="tabpanel" aria-labelledby={`bi-tab-${section}`}>
          {section === 'overview' ? <Overview v={view} /> : null}
          {section === 'progression' ? <Progression v={view} /> : null}
          {section === 'tactics' ? <Tactics v={view} /> : null}
          {section === 'abilities' ? <Abilities v={view} /> : null}
          {section === 'impact' ? <Impact v={view} /> : null}
          {section === 'sources' ? <Sources v={view} /> : null}
          {section === 'related' ? <Related v={view} /> : null}
          {next ? (
            <button type="button" className="bi-next" onClick={() => choose(next.id)}>
              <span className="caption muted">Next</span><span className="subheading">{next.label}</span><Icon name="arrow" size={16} />
            </button>
          ) : null}
        </div>
        <aside className="bi-battle__aside">
          {view.phases.length ? (
            <section className="panel bi-phases">
              <h2 className="label muted">Phases</h2>
              <ol>
                {view.phases.map((p, n) => (
                  <li key={p.id}>
                    <span className="jp-small bi-seal">{n + 1}</span>
                    <span><span className="small">{p.title}</span><span className="caption muted">{`${p.where} · ${p.to == null ? `From Ch. ${p.from}` : p.to === p.from ? `Ch. ${p.from}` : `Ch. ${p.from}–${p.to}`}`}</span></span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          <Legend />
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function Claim({ c, lead }: { c: ClaimView; lead?: boolean }) {
  return (
    <div className="bi-claim">
      <p className={lead ? 'body' : 'small secondary'}>{c.text}</p>
      <SourceLine refs={c.refs} confidence={c.confidence} />
    </div>
  );
}

function Name({ p }: { p: PersonView }) {
  return p.ref ? <EntityChip to={p.ref} label={p.name} /> : <span className="caption secondary">{p.name}</span>;
}

function People({ people }: { people: PersonView[] }) {
  if (!people.length) return null;
  return <div className="chips">{people.map((p) => <Name key={p.id} p={p} />)}</div>;
}

function Field({ label, text }: { label: string; text: string }) {
  return (
    <div className="bi-field">
      <span className="label muted">{label}</span>
      <p className="small secondary">{text}</p>
    </div>
  );
}

function Legend() {
  return (
    <section className="panel bi-legend">
      <h2 className="label muted">How to read the marks</h2>
      {Object.values(EVIDENCE).map((e) => (
        <p key={e.label} className="bi-legend__row caption muted"><i className="bi-dot" data-tone={e.tone} aria-hidden="true" />{`${e.label} — ${e.explain}`}</p>
      ))}
      <p className="caption muted">Chapter numbers open the chapter in the Manga Archive.</p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

const ROLE = { principal: 'Principal', ally: 'Support', 'third-party': 'Present' } as const;

function Overview({ v }: { v: BattleView }) {
  const sides = (['a', 'b', 'third'] as const).map((s) => ({ s, people: v.people.filter((p) => p.side === s) })).filter((x) => x.people.length);
  return (
    <>
      <Block title="The battle"><Claim c={v.overview.premise} lead /></Block>
      {v.overview.context.length ? <Block title="Why they fight">{v.overview.context.map((c) => <Claim key={c.text} c={c} />)}</Block> : null}
      {v.overview.conditions.length ? <Block title="Conditions">{v.overview.conditions.map((c) => <Claim key={c.text} c={c} />)}</Block> : null}
      <Block title="Who is involved">
        <div className="bi-sides">
          {sides.map(({ s, people }) => (
            <div key={s} className="bi-side">
              <span className="label muted">{s === 'third' ? 'Also present' : `Side ${s.toUpperCase()}`}</span>
              {people.map((p) => (
                <div key={p.id} className="bi-person">
                  {p.ref ? <EntityChip to={p.ref} label={p.name} /> : <span className="small">{p.name}</span>}
                  <span className="caption muted">{ROLE[p.role]}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Block>
      {v.objectives.length ? (
        <Block title="Objectives">
          {v.objectives.map((o) => (
            <div key={`${o.person.id}:${o.text}`} className="bi-claim">
              <span className="caption muted">{o.person.name}</span>
              <p className="small secondary">{o.text}</p>
              <SourceLine refs={o.refs} />
            </div>
          ))}
        </Block>
      ) : null}
      {v.overview.significance.length ? <Block title="Why it matters">{v.overview.significance.map((c) => <Claim key={c.text} c={c} />)}</Block> : null}
      <Sealed count={v.overview.hidden} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Progression                                                         */
/* ------------------------------------------------------------------ */

function Progression({ v }: { v: BattleView }) {
  const a = v.card.sides.a.map((p) => p.name).join(' & ');
  const b = v.card.sides.b.map((p) => p.name).join(' & ');
  return (
    <>
      {v.phases.map((ph) => {
        const items = v.progression.items.filter((x) => x.phase === ph.id);
        if (!items.length) return null;
        return (
          <section key={ph.id} className="bi-phase">
            <header><h3 className="label bi-seal">{ph.title}</h3><span className="caption muted">{ph.where}</span></header>
            <ol className="bi-steps">
              {items.map((x) => {
                const strong = x.kind === 'turning-point' || x.kind === 'decisive' || x.kind === 'resolution';
                return (
                  <li key={x.id} className="bi-step" data-strong={strong || undefined} data-reveal={x.kind === 'reveal' || undefined}>
                    <i className="bi-step__node" aria-hidden="true" />
                    <div className="bi-step__body">
                      {/* 1. The moment itself */}
                      <span className={`label ${strong ? 'bi-seal' : 'muted'}`}>{KIND_LABEL[x.kind]}</span>
                      <h4 className="subheading">{x.title}</h4>
                      <p className="small secondary">{x.what}</p>
                      {x.balance ? <Balance side={x.balance} a={a} b={b} /> : null}
                      {/* 2. Why it mattered, unfolding in place */}
                      <InsightToggle label="Why it mattered">{x.why}</InsightToggle>
                      {/* 3. Where it is shown, and how firmly; 4. the techniques involved */}
                      <SourceLine refs={x.refs} confidence={x.confidence} />
                      <EntityChips mark="術" markLabel="Techniques" items={x.abilities.map((ab) => ({ key: ab.id, to: ab.ref, label: ab.name }))} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <Sealed count={v.progression.hidden} what="moment" />
    </>
  );
}

/** Who holds the advantage after this moment: a three-cell bar with words, not colour alone. */
function Balance({ side, a, b }: { side: 'a' | 'b' | 'even'; a: string; b: string }) {
  const label = side === 'even' ? 'Even' : `Advantage: ${side === 'a' ? a : b}`;
  return (
    <div className="bi-balance">
      <span className="bi-balance__bar" aria-hidden="true">
        {(['a', 'even', 'b'] as const).map((k) => <i key={k} data-on={k === side ? (k === 'even' ? 'even' : 'side') : undefined} />)}
      </span>
      <span className="caption muted">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tactics                                                             */
/* ------------------------------------------------------------------ */

const CATEGORY_ORDER: TacticCategory[] = ['strategy', 'information', 'adaptation', 'counter', 'limitation', 'decisive'];

function Tactics({ v }: { v: BattleView }) {
  return (
    <>
      {CATEGORY_ORDER.map((cat) => {
        const items = v.tactics.items.filter((t) => t.category === cat);
        if (!items.length) return null;
        return (
          <Block key={cat} title={CATEGORY_LABEL[cat]}>
            <div className="bi-cards">
              {items.map((t) => (
                <article key={t.id} className="bi-card">
                  <h4 className="subheading">{t.title}</h4>
                  <p className="small secondary">{t.explanation}</p>
                  {t.condition ? <div className="bi-condition"><span className="label muted">Holds only if</span><p className="small secondary">{t.condition}</p></div> : null}
                  <People people={t.people} />
                  <SourceLine refs={t.refs} confidence={t.confidence} />
                </article>
              ))}
            </div>
          </Block>
        );
      })}
      <Sealed count={v.tactics.hidden} what="observation" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Abilities                                                           */
/* ------------------------------------------------------------------ */

function Abilities({ v }: { v: BattleView }) {
  return (
    <>
      {v.interactions.items.map((x) => (
        <article key={x.id} className="bi-card">
          <h4 className="subheading">{x.title}</h4>
          <div className="chips bi-against">
            <EntityChip to={x.ability.ref} label={x.ability.name} />
            <span className="caption muted">against</span>
            {x.counter?.ref ? <EntityChip to={x.counter.ref} label={x.counter.name} /> : <span className="caption secondary">{x.against.label}</span>}
          </div>
          {x.diagram ? <Diagram kind={x.diagram} left={x.user.name} right={x.opponent?.name ?? x.against.label} /> : null}
          <div className="bi-fields">
            <Field label="How it works" text={x.mechanics} />
            {x.conditions ? <Field label="Conditions" text={x.conditions} /> : null}
            {x.limitations ? <Field label="Limitations" text={x.limitations} /> : null}
            <Field label="Result" text={x.result} />
            <Field label="Why it matters" text={x.significance} />
          </div>
          <SourceLine refs={x.refs} confidence={x.confidence} />
        </article>
      ))}
      <Sealed count={v.interactions.hidden} what="interaction" />
      {v.related.abilities.length ? (
        <Block title="Techniques examined">
          <div className="chips">{v.related.abilities.map((a) => <EntityChip key={a.ref.id} to={a.ref} label={a.name} />)}</div>
        </Block>
      ) : null}
    </>
  );
}

/** Simple schematic, not an illustration: who acts on whom. Names sit beside the drawing, never on art. */
function Diagram({ kind, left, right }: { kind: 'shared-dimension' | 'counter'; left: string; right: string }) {
  const label = kind === 'shared-dimension' ? `Diagram: ${left} and ${right} reach the same space` : `Diagram: ${left}'s technique meets ${right}`;
  return (
    <figure className="bi-diagram" role="img" aria-label={label}>
      <svg viewBox="0 0 300 96" width="100%" height="96" aria-hidden="true">
        <circle cx={36} cy={48} r={14} className="bi-diagram__who" />
        <circle cx={264} cy={48} r={14} className="bi-diagram__who" />
        {kind === 'shared-dimension' ? (
          <>
            <rect x={118} y={20} width={64} height={56} className="bi-diagram__tint" />
            <path d="M52 48 C 80 48, 92 40, 116 40" className="bi-diagram__tint" />
            <path d="M248 48 C 220 48, 208 56, 184 56" className="bi-diagram__tint" />
            <circle cx={150} cy={48} r={3} className="bi-diagram__dot" />
          </>
        ) : (
          <>
            <line x1={52} y1={48} x2={232} y2={48} className="bi-diagram__seal" />
            <path d="M224 40 L234 48 L224 56" className="bi-diagram__seal" />
            <line x1={242} y1={26} x2={242} y2={70} className="bi-diagram__tint" strokeDasharray="4 4" />
          </>
        )}
      </svg>
      <figcaption className="bi-diagram__labels">
        <span className="caption muted">{left}</span>
        {kind === 'shared-dimension' ? <span className="caption bi-tint">shared space</span> : null}
        <span className="caption muted">{right}</span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Impact                                                              */
/* ------------------------------------------------------------------ */

function Impact({ v }: { v: BattleView }) {
  const o = v.outcome;
  return (
    <>
      <section className="bi-result">
        <span className={`label ${o.result ? 'bi-seal' : 'muted'}`}>Result</span>
        {o.result ? <Claim c={o.result} lead /> : <p className="small secondary">You have not reached the end of this battle yet. Its outcome opens at the chapter where it is decided.</p>}
      </section>
      {o.immediate.length ? <Block title="Immediately after">{o.immediate.map((c) => <Claim key={c.text} c={c} />)}</Block> : null}
      {o.later.length ? <Block title="Later in the story">{o.later.map((c) => <Claim key={c.text} c={c} />)}</Block> : null}
      {o.characters.length ? (
        <Block title="What it changed for them">
          {o.characters.map((c) => <div key={c.text} className="bi-changed"><Name p={c.person} /><Claim c={c} /></div>)}
        </Block>
      ) : null}
      <Sealed count={o.hidden} what="consequence" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Sources                                                             */
/* ------------------------------------------------------------------ */

const VERIFY = {
  verified: { label: 'Verified by an editor', tone: 'canon' },
  'cross-checked': { label: 'Cross-checked', tone: 'estimate' },
  'needs-review': { label: 'One written description', tone: 'speculation' },
} as const;

function Sources({ v }: { v: BattleView }) {
  return (
    <>
      <section className="panel bi-research">
        <ReviewState reviewed={v.review.reviewed} label={v.review.label} />
        <Field label="How this was researched" text={v.review.method} />
        {v.review.limitations.length ? (
          <div className="bi-field">
            <span className="label muted">Known limits</span>
            <ul className="bi-limits">{v.review.limitations.map((l) => <li key={l} className="caption secondary">{l}</li>)}</ul>
          </div>
        ) : null}
      </section>
      <Block title="Manga chapters">
        <div className="bi-rows">
          {v.sources.manga.map((s) => {
            const m = VERIFY[s.verification];
            const inner = (
              <>
                <span className="jp-small bi-seal bi-source__n">{s.chapter ?? '—'}</span>
                <span className="bi-source__text">
                  {s.title ? <span className="subheading">{s.title}</span> : null}
                  <span className="caption secondary">{s.evidence}</span>
                  <span className="bi-review"><i className="bi-dot" data-tone={m.tone} aria-hidden="true" /><span className="caption muted">{m.label}</span></span>
                </span>
              </>
            );
            if (s.chapter == null) return <div key={s.id} className="bi-source">{inner}</div>;
            return (
              <Link key={s.id} to={{ name: 'manga-chapter', n: s.chapter }} className="bi-source" aria-label={`Chapter ${s.chapter}${s.title ? `, ${s.title}` : ''}. ${m.label}`}>
                {inner}
                <Icon name="arrow" size={14} />
              </Link>
            );
          })}
        </div>
        <Sealed count={v.sources.hidden} what="chapter" />
      </Block>
      {v.sources.anime.length ? (
        <Block title="Anime adaptation">
          <p className="caption muted">Which episodes adapt the chapters above. The anime adds material of its own that this analysis does not cover.</p>
          <table className="bi-eps">
            <tbody>
              {v.sources.anime.map((a) => (
                <tr key={`${a.episode.series}:${a.episode.episode}`}>
                  <td className="small">{`${SERIES_LABEL[a.episode.series]} ep. ${a.episode.episode}`}</td>
                  <td className="caption muted">{`adapts ch. ${ranges(a.chapters)}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {v.sources.anime.some((a) => a.verification !== 'verified') ? <p className="caption muted">Episode mapping from a secondary source; not yet checked against the broadcast by an editor.</p> : null}
        </Block>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Related                                                             */
/* ------------------------------------------------------------------ */

function Related({ v }: { v: BattleView }) {
  const { progress } = useBattles();
  const battles = v.battle.related.battles
    .map((r) => ({ r, b: battleById(r.id) }))
    .filter((x) => x.b && isBattleVisible(x.b, progress))
    .map((x) => ({ note: x.r.note, card: cardOf(x.b!, progress, lookup) }));
  return (
    <>
      {v.related.entities.length ? (
        <Block title="In the archive">
          <div className="bi-rows bi-rows--grid">
            {v.related.entities.map((e) => (
              <Link key={`${e.ref.kind}:${e.ref.id}`} to={recordRoute(e.ref)} className="bi-source">
                <span className="bi-source__text"><span className="subheading">{e.name}</span><span className="caption secondary">{e.reason}</span></span>
                <Icon name="arrow" size={14} />
              </Link>
            ))}
          </div>
        </Block>
      ) : null}
      {v.related.events.length ? (
        <Block title="On the timeline"><div className="chips">{v.related.events.map((e) => <EntityChip key={e.ref.id} to={e.ref} label={e.name} />)}</div></Block>
      ) : null}
      {v.related.abilities.length ? (
        <Block title="Techniques"><div className="chips">{v.related.abilities.map((a) => <EntityChip key={a.ref.id} to={a.ref} label={a.name} />)}</div></Block>
      ) : null}
      {battles.length ? (
        <Block title="Related battles">
          <div className="bi-rows">
            {battles.map((x) => (
              <Link key={x.card.id} to={{ name: 'battle', id: x.card.id }} className="bi-source">
                <span className="bi-source__text"><span className="subheading">{x.card.title}</span><span className="caption secondary">{x.note}</span></span>
                <Icon name="arrow" size={14} />
              </Link>
            ))}
          </div>
        </Block>
      ) : <p className="caption muted">Related battle analyses will appear here as they are researched.</p>}
      <Sealed count={v.related.hidden} what="link" />
      <Link to={{ name: 'battles' }} className="bi-next"><span className="subheading">All battle analyses</span><Icon name="arrow" size={16} /></Link>
    </>
  );
}
