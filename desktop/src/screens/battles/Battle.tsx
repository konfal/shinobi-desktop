import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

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
import { Block, EntityChip, EntityChips, EVIDENCE, Figure, InsightToggle, Kicker, ranges, ReviewState, Sealed, Sources as SourceLine, Stage } from './kit';

const SECTIONS: { id: BattleSection; label: string; kanji: string; purpose: string }[] = [
  { id: 'overview', label: 'Overview', kanji: '概', purpose: 'What the fight is, who is in it and why' },
  { id: 'progression', label: 'Progression', kanji: '流', purpose: 'The fight moment by moment' },
  { id: 'tactics', label: 'Tactics', kanji: '策', purpose: 'Decisions, reads and counters' },
  { id: 'abilities', label: 'Abilities', kanji: '術', purpose: 'How the techniques met' },
  { id: 'impact', label: 'Impact', kanji: '果', purpose: 'What it settled and what it changed' },
  { id: 'sources', label: 'Sources', kanji: '典', purpose: 'The chapters behind every line' },
  { id: 'related', label: 'Related', kanji: '繋', purpose: 'Where to go next in SHINOBI' },
];
const isSection = (s?: string): s is BattleSection => SECTIONS.some((x) => x.id === s);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mainEl = () => document.getElementById('main');

/**
 * One battle analysis (mobile /battles/[id]). The shared view model gates
 * every line at its latest cited chapter; this screen only lays it out.
 * The open section is in the URL (replaced, so Back leaves the battle), and
 * the reading position is kept on the history entry so Back from a linked
 * record returns to the same place.
 */
export function BattleScreen({ id, section: raw }: { id: string; section?: string }) {
  const { progress } = useBattles();
  const open = useBattleHistory((s) => s.open);
  const remember = useBattleHistory((s) => s.setSection);
  const section: BattleSection = isSection(raw) ? raw : 'overview';
  const [activePhase, setActivePhase] = useState<string | null>(null);
  const [returnTo, setReturnTo] = useState<number | null>(null);
  const pendingPhase = useRef<string | null>(null);

  const battle = battleById(id);
  const view = useMemo(() => (battle ? battleView(battle, progress, lookup, chapterTitle) : null), [battle, progress]);

  useEffect(() => { if (view) open(id); }, [id, !!view]); // eslint-disable-line react-hooks/exhaustive-deps -- record a genuine open once
  useEffect(() => { if (view) remember(id, section); }, [id, section, !!view]); // eslint-disable-line react-hooks/exhaustive-deps
  useKeptPosition(!!view);

  // A jump to a phase from another section lands once Progression has rendered.
  useEffect(() => {
    setReturnTo(null);
    if (section === 'progression' && pendingPhase.current) {
      const p = pendingPhase.current;
      pendingPhase.current = null;
      requestAnimationFrame(() => scrollToId(`bi-phase-${p}`));
    }
  }, [section]);

  const choose = (s: BattleSection) => {
    navigate({ name: 'battle', id, section: s }, { replace: true });
    // Keep the reader's place: the start of the section, just under the pinned tabs.
    const main = mainEl();
    const bar = document.getElementById('bi-tabs');
    if (main && bar && bar.getBoundingClientRect().top <= main.getBoundingClientRect().top + 1) {
      requestAnimationFrame(() => document.getElementById('bi-panel')?.scrollIntoView({ block: 'start' }));
    }
  };

  /** Jump within Progression (to a phase or a moment), remembering where the reader was so they can go back. */
  const jump = (target: string, phase?: boolean) => {
    if (section !== 'progression') {
      if (phase) pendingPhase.current = target;
      choose('progression');
      return;
    }
    const main = mainEl();
    if (main) setReturnTo(main.scrollTop);
    scrollToId(phase ? `bi-phase-${target}` : `bi-moment-${target}`);
  };
  const goBack = () => {
    const main = mainEl();
    if (main && returnTo != null) main.scrollTo({ top: returnTo, behavior: reducedMotion() ? 'auto' : 'smooth' });
    setReturnTo(null);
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

  const theme = elements[battle.element];
  const end = view.phases.length && view.phases.every((p) => p.to != null) ? Math.max(...view.phases.map((p) => p.to!)) : null;
  const i = SECTIONS.findIndex((s) => s.id === section);
  const prev = SECTIONS[i - 1];
  const next = SECTIONS[i + 1];
  const o = view.outcome;
  const count: Partial<Record<BattleSection, number>> = {
    progression: view.progression.items.length,
    tactics: view.tactics.items.length,
    abilities: view.interactions.items.length,
    impact: (o.result ? 1 : 0) + o.immediate.length + o.later.length + o.characters.length,
    sources: view.sources.manga.length,
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1 + SECTIONS.length, Home: 0, End: SECTIONS.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const n = SECTIONS[keys[e.key]! % SECTIONS.length]!;
    choose(n.id);
    requestAnimationFrame(() => document.getElementById(`bi-tab-${n.id}`)?.focus());
  };

  return (
    <div className="page bi bi-battle" style={{ ['--bi-tint' as string]: theme.secondary, ['--bi-glow' as string]: theme.glow, ['--bi-atmo' as string]: theme.atmosphere[0] }}>
      <header className="bi-battle__head">
        <div className="bi-battle__title">
          <Kicker kanji={battle.kanji}>Battle analysis</Kicker>
          <h1 className="bi-battle__h1">{view.title}</h1>
          <p className="bi-battle__meta">
            <span>{view.card.series}</span><span>{view.card.arc}</span><span>{end === battle.span.from ? `Chapter ${end}` : end ? `Chapters ${battle.span.from}–${end}` : `From chapter ${battle.span.from}`}</span>
          </p>
          <div className="bi-tags">{battle.types.map((t) => <span key={t} className="bi-tag">{TYPE_LABEL[t]}</span>)}</div>
          <p className="bi-battle__premise">{view.card.teaser}</p>
          <ReviewState reviewed={view.review.reviewed} label={view.review.label} />
        </div>
        <div className="bi-battle__stage"><Stage card={view.card} size={148} /></div>
      </header>

      <div className="bi-tabs" id="bi-tabs" role="tablist" aria-label="Analysis sections" onKeyDown={onTabKey}>
        {SECTIONS.map((s) => (
          <button key={s.id} id={`bi-tab-${s.id}`} type="button" role="tab" className="bi-tab" aria-selected={s.id === section} aria-controls="bi-panel"
            tabIndex={s.id === section ? 0 : -1} onClick={() => choose(s.id)} title={s.purpose}>
            <span className="jp-small bi-tab__kanji" aria-hidden="true">{s.kanji}</span>
            <span>{s.label}</span>
            {count[s.id] ? <span className="bi-tab__count" aria-label={`, ${count[s.id]}`}>{count[s.id]}</span> : null}
          </button>
        ))}
      </div>

      <div className="bi-battle__body" data-section={section}>
        <div className="bi-panel" id="bi-panel" role="tabpanel" aria-labelledby={`bi-tab-${section}`}>
          <header className="bi-panel__head">
            <h2 className="bi-panel__title">{SECTIONS[i]!.label}</h2>
            <p className="bi-meta">{SECTIONS[i]!.purpose}</p>
          </header>
          {section === 'overview' ? <Overview v={view} /> : null}
          {section === 'progression' ? (
            <Progression v={view} active={activePhase} onActive={setActivePhase} onJump={jump} returnTo={returnTo} onReturn={goBack} />
          ) : null}
          {section === 'tactics' ? <Tactics v={view} /> : null}
          {section === 'abilities' ? <Abilities v={view} /> : null}
          {section === 'impact' ? <Impact v={view} /> : null}
          {section === 'sources' ? <Sources v={view} /> : null}
          {section === 'related' ? <Related v={view} /> : null}
          <nav className="bi-pager" aria-label="Other sections">
            {prev ? (
              <button type="button" className="bi-next" data-dir="prev" onClick={() => choose(prev.id)}>
                <Icon name="back" size={18} /><span className="bi-next__text"><span className="bi-meta">Previous</span><span className="bi-next__label">{prev.label}</span></span>
              </button>
            ) : <span />}
            {next ? (
              <button type="button" className="bi-next" data-dir="next" onClick={() => choose(next.id)}>
                <span className="bi-next__text"><span className="bi-meta">{`Next · ${next.purpose}`}</span><span className="bi-next__label">{next.label}</span></span><Icon name="arrow" size={18} />
              </button>
            ) : <Link to={{ name: 'battles' }} className="bi-next" data-dir="next"><span className="bi-next__text"><span className="bi-meta">Done here</span><span className="bi-next__label">All battle analyses</span></span><Icon name="arrow" size={18} /></Link>}
          </nav>
        </div>
        <aside className="bi-battle__aside" aria-label="Battle at a glance">
          {view.phases.length ? (
            <nav className="bi-aside-card bi-phases" aria-label="Phases of the battle">
              <h2 className="bi-aside-card__title">Phases</h2>
              <ol>
                {view.phases.map((p, n) => {
                  const current = section === 'progression' && activePhase === p.id;
                  return (
                    <li key={p.id}>
                      <button type="button" className="bi-phaselink" aria-current={current ? 'step' : undefined} onClick={() => jump(p.id, true)}>
                        <span className="bi-phaselink__n">{String(n + 1).padStart(2, '0')}</span>
                        <span className="bi-phaselink__text">
                          <span className="bi-phaselink__title">{p.title}</span>
                          <span className="bi-meta">{`${p.where} · ${chapterSpan(p.from, p.to)}`}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              {section === 'progression' && returnTo != null ? (
                <button type="button" className="bi-return" onClick={goBack}><Icon name="undo" size={14} />Back to where you were</button>
              ) : null}
            </nav>
          ) : null}
          <Legend />
        </aside>
      </div>
    </div>
  );
}

function chapterSpan(from: number, to: number | null) {
  return to == null ? `From Ch. ${from}` : to === from ? `Ch. ${from}` : `Ch. ${from}–${to}`;
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
}

/**
 * Keeps the reading position on the current history entry (replaceState, no
 * navigation), so returning with Back from a record or chapter this battle
 * links to lands where the reader left. A fresh visit has no saved position.
 */
function useKeptPosition(ready: boolean) {
  useEffect(() => {
    const main = mainEl();
    if (!main || !ready) return;
    const saved = (window.history.state as { biScroll?: number } | null)?.biScroll;
    // The shell scrolls a new page to the top after this effect; restore after it.
    // (Its effect runs after this one in the same commit; a zero timer lands after both, even in a hidden window.)
    const restore = saved ? window.setTimeout(() => { main.scrollTop = saved; }, 0) : 0;
    let t = 0;
    const save = () => {
      window.clearTimeout(t);
      window.history.replaceState({ ...(window.history.state as object | null), biScroll: Math.round(main.scrollTop) }, '', window.location.href);
    };
    const onScroll = () => { window.clearTimeout(t); t = window.setTimeout(save, 150); };
    // A click or key that may leave the page saves at once, before the link changes the history entry.
    main.addEventListener('scroll', onScroll, { passive: true });
    main.addEventListener('pointerdown', save, { capture: true });
    main.addEventListener('keydown', save, { capture: true });
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(restore);
      main.removeEventListener('scroll', onScroll);
      main.removeEventListener('pointerdown', save, { capture: true });
      main.removeEventListener('keydown', save, { capture: true });
    };
  }, [ready]);
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function Claim({ c, lead }: { c: ClaimView; lead?: boolean }) {
  return (
    <div className="bi-claim" data-lead={lead || undefined}>
      <p className="bi-text">{c.text}</p>
      <SourceLine refs={c.refs} confidence={c.confidence} />
    </div>
  );
}

function Name({ p }: { p: PersonView }) {
  return p.ref ? <EntityChip to={p.ref} label={p.name} /> : <span className="bi-chip" data-plain><span className="bi-chip__label">{p.name}</span></span>;
}

function People({ people }: { people: PersonView[] }) {
  if (!people.length) return null;
  return <div className="chips" role="group" aria-label="Who">{people.map((p) => <Name key={p.id} p={p} />)}</div>;
}

function Legend() {
  return (
    <section className="bi-aside-card bi-legend">
      <h2 className="bi-aside-card__title">How to read the marks</h2>
      {Object.values(EVIDENCE).map((e) => (
        <p key={e.label} className="bi-legend__row" data-tone={e.tone}><i className="bi-dot" aria-hidden="true" /><span><b>{e.label}</b>{` — ${e.explain}`}</span></p>
      ))}
      <p className="bi-legend__row"><span className="bi-chapter" aria-hidden="true">595</span><span>Chapter numbers open the chapter in the Manga Archive.</span></p>
      <p className="bi-legend__row"><span className="bi-chip" aria-hidden="true"><span className="bi-chip__label">Kamui</span><Icon name="arrow" size={12} /></span><span>Outlined names open their archive record.</span></p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

const ROLE = { principal: 'Principal', ally: 'Support', 'third-party': 'Present' } as const;

function Overview({ v }: { v: BattleView }) {
  const element = v.battle.element;
  const bySide = (s: 'a' | 'b' | 'third') => v.people.filter((p) => p.side === s);
  const placed = new Set(v.people.map((p) => p.id));
  const loose = v.objectives.filter((x) => !placed.has(x.person.id));
  const side = (s: 'a' | 'b', label: string) => (
    <div className="bi-camp" data-side={s}>
      <h4 className="bi-camp__label">{label}</h4>
      {bySide(s).map((p) => {
        const goals = v.objectives.filter((x) => x.person.id === p.id);
        return (
          <div key={p.id} className="bi-fighter" data-principal={p.role === 'principal' || undefined}>
            <Figure person={p} element={element} size={p.role === 'principal' ? 64 : 48} />
            <div className="bi-fighter__text">
              <div className="bi-fighter__name"><Name p={p} /><span className="bi-meta">{ROLE[p.role]}</span></div>
              {goals.map((g) => (
                <div key={g.text} className="bi-goal">
                  <span className="bi-goal__label">Wants</span>
                  <p className="bi-text bi-text--sm">{g.text}</p>
                  <SourceLine refs={g.refs} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
  const third = bySide('third');
  return (
    <>
      <section className="bi-lead-claim" aria-label="The battle">
        <span className="bi-label bi-seal">The battle</span>
        <Claim c={v.overview.premise} lead />
      </section>

      <Block title="Who is involved, and what each side wants" kanji="陣">
        <div className="bi-camps">
          {side('a', 'Side A')}
          <div className="bi-camps__axis" aria-hidden="true"><span className="jp-small">対</span></div>
          {side('b', 'Side B')}
        </div>
        {third.length ? (
          <div className="bi-third">
            <span className="bi-label">Also present</span>
            <div className="chips">{third.map((p) => <Name key={p.id} p={p} />)}</div>
          </div>
        ) : null}
        {loose.map((g) => (
          <div key={g.text} className="bi-goal"><span className="bi-goal__label">{g.person.name}</span><p className="bi-text bi-text--sm">{g.text}</p><SourceLine refs={g.refs} /></div>
        ))}
      </Block>

      {v.overview.context.length ? (
        <Block title="Why they fight" kanji="因">
          <ol className="bi-reasons">
            {v.overview.context.map((c, n) => (
              <li key={c.text}><span className="bi-reasons__n" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span><Claim c={c} /></li>
            ))}
          </ol>
        </Block>
      ) : null}

      {v.overview.conditions.length ? (
        <Block title="Conditions on the battlefield" kanji="場" note="What shapes the fight before a single move is made.">
          <div className="bi-conditions">{v.overview.conditions.map((c) => <div key={c.text} className="bi-condition-card"><Claim c={c} /></div>)}</div>
        </Block>
      ) : null}

      {v.overview.significance.length ? (
        <section className="bi-callout" aria-label="Why it matters">
          <span className="bi-label bi-seal">Why it matters</span>
          {v.overview.significance.map((c) => <Claim key={c.text} c={c} />)}
        </section>
      ) : null}
      <Sealed count={v.overview.hidden} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Progression                                                         */
/* ------------------------------------------------------------------ */

const STRONG = new Set(['turning-point', 'decisive', 'resolution']);

function Progression({ v, active, onActive, onJump, returnTo, onReturn }: {
  v: BattleView; active: string | null; onActive: (id: string) => void; onJump: (target: string, phase?: boolean) => void; returnTo: number | null; onReturn: () => void;
}) {
  const a = v.card.sides.a.map((p) => p.name).join(' & ');
  const b = v.card.sides.b.map((p) => p.name).join(' & ');
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const items = v.progression.items;
  const allOpen = items.length > 0 && items.every((x) => opened.has(x.id));
  const setOne = (id: string, on: boolean) => setOpened((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });
  const phases = v.phases.map((ph) => ({ ph, items: items.filter((x) => x.phase === ph.id) })).filter((x) => x.items.length);
  const withBalance = items.filter((x) => x.balance);

  // Which phase is being read: the last phase whose top has passed under the pinned bars.
  useEffect(() => {
    const main = mainEl();
    if (!main) return;
    const els = phases.map((x) => document.getElementById(`bi-phase-${x.ph.id}`)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting || e.boundingClientRect.top < (e.rootBounds?.top ?? 0));
      const current = [...els].reverse().find((el) => seen.get(el.id));
      onActive((current ?? els[0]!).id.replace('bi-phase-', ''));
    }, { root: main, rootMargin: '-140px 0px -55% 0px', threshold: 0 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [v.battle.id, phases.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {/* Narrow windows: the phases navigator pinned under the tabs (wide windows have it in the aside). */}
      <nav className="bi-phasestrip" aria-label="Jump to a phase">
        {phases.map(({ ph }, n) => (
          <button key={ph.id} type="button" className="bi-phasestrip__item" aria-current={active === ph.id ? 'step' : undefined} onClick={() => onJump(ph.id, true)}>
            <span className="bi-phasestrip__n">{String(n + 1).padStart(2, '0')}</span>
            <span className="bi-phasestrip__title">{ph.title}</span>
          </button>
        ))}
        {returnTo != null ? <button type="button" className="bi-return bi-return--inline" onClick={onReturn}><Icon name="undo" size={14} />Back to where you were</button> : null}
      </nav>
      <div className="bi-progress-tools__row">
        <p className="bi-meta">{`${items.length} moments across ${phases.length} ${phases.length === 1 ? 'phase' : 'phases'}`}</p>
        <button type="button" className="bi-toggle-all" aria-pressed={allOpen} onClick={() => setOpened(allOpen ? new Set() : new Set(items.map((x) => x.id)))}>
          <Icon name={allOpen ? 'up' : 'down'} size={14} />{allOpen ? 'Collapse every “Why it mattered”' : 'Expand every “Why it mattered”'}
        </button>
      </div>

      {withBalance.length >= 2 ? <Momentum items={items} a={a} b={b} onJump={(id) => onJump(id)} /> : null}

      {phases.map(({ ph, items: list }, n) => (
        <section key={ph.id} id={`bi-phase-${ph.id}`} className="bi-phase" aria-labelledby={`bi-phase-h-${ph.id}`}>
          <header className="bi-phase__head">
            <span className="bi-phase__n" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
            <div>
              <h3 className="bi-phase__title" id={`bi-phase-h-${ph.id}`}><span className="sr-only">{`Phase ${n + 1}: `}</span>{ph.title}</h3>
              <p className="bi-meta">{`${ph.where} · ${chapterSpan(ph.from, ph.to)} · ${list.length} ${list.length === 1 ? 'moment' : 'moments'}`}</p>
            </div>
          </header>
          <ol className="bi-steps">
            {list.map((x) => {
              const strong = STRONG.has(x.kind);
              return (
                <li key={x.id} id={`bi-moment-${x.id}`} className="bi-step" data-strong={strong || undefined} data-reveal={x.kind === 'reveal' || undefined}>
                  <i className="bi-step__node" aria-hidden="true" />
                  <article className="bi-step__card">
                    {/* 1. The moment itself */}
                    <span className="bi-kind" data-kind={strong ? 'strong' : x.kind === 'reveal' ? 'reveal' : undefined}>{KIND_LABEL[x.kind]}</span>
                    <h4 className="bi-step__title">{x.title}</h4>
                    <p className="bi-text">{x.what}</p>
                    {x.balance ? <Balance side={x.balance} a={a} b={b} /> : null}
                    {/* 2. Why it mattered, unfolding in place */}
                    <InsightToggle label="Why it mattered" open={opened.has(x.id)} onToggle={(on) => setOne(x.id, on)}>
                      <p className="bi-text">{x.why}</p>
                    </InsightToggle>
                    {/* 3. Where it is shown, and how firmly; 4. the techniques involved */}
                    <footer className="bi-step__foot">
                      <SourceLine refs={x.refs} confidence={x.confidence} />
                      <EntityChips mark="術" markLabel="Techniques" items={x.abilities.map((ab) => ({ key: ab.id, to: ab.ref, label: ab.name }))} />
                    </footer>
                  </article>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <Sealed count={v.progression.hidden} what="moment" />
    </>
  );
}

/**
 * Where the analysis says the advantage sits after each moment, read left to
 * right. Only the editors' own a / even / b marks; a moment without one is an
 * empty column, never a guessed value. No scores.
 */
function Momentum({ items, a, b, onJump }: { items: BattleView['progression']['items']; a: string; b: string; onJump: (id: string) => void }) {
  const rows = [{ key: 'a', label: a }, { key: 'even', label: 'Even' }, { key: 'b', label: b }] as const;
  return (
    <section className="bi-momentum" aria-labelledby="bi-momentum-h">
      <header className="bi-momentum__head">
        <h3 className="bi-block__title" id="bi-momentum-h">How the advantage shifted</h3>
        <p className="bi-meta">The analysis’s reading after each moment. Blank columns are moments with no clear edge. Select one to go to it.</p>
      </header>
      <div className="bi-momentum__grid" style={{ ['--cols' as string]: items.length }}>
        {rows.map((r) => <span key={r.key} className="bi-momentum__row" data-row={r.key}>{r.label}</span>)}
        <div className="bi-momentum__plot" role="list">
          {items.map((x, n) => (
            <button key={x.id} type="button" role="listitem" className="bi-momentum__col" data-at={x.balance ?? 'none'} onClick={() => onJump(x.id)}
              title={`${n + 1}. ${x.title}`}
              aria-label={`Moment ${n + 1}, ${x.title}: ${x.balance === 'even' ? 'even' : x.balance ? `advantage ${x.balance === 'a' ? a : b}` : 'no clear advantage'}. Go to it.`}>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Who holds the advantage after this moment: a track between the two sides, with words, not colour alone. */
function Balance({ side, a, b }: { side: 'a' | 'b' | 'even'; a: string; b: string }) {
  const label = side === 'even' ? 'Even' : `Advantage: ${side === 'a' ? a : b}`;
  return (
    <div className="bi-balance" data-at={side}>
      <span className="bi-balance__end">{a}</span>
      <span className="bi-balance__track" aria-hidden="true"><i /></span>
      <span className="bi-balance__end">{b}</span>
      <span className="bi-balance__label">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tactics                                                             */
/* ------------------------------------------------------------------ */

const CATEGORY_ORDER: TacticCategory[] = ['strategy', 'information', 'adaptation', 'counter', 'limitation', 'decisive'];
const CATEGORY_KANJI: Record<TacticCategory, string> = { strategy: '策', information: '知', adaptation: '変', counter: '返', limitation: '限', decisive: '決' };
const CATEGORY_PURPOSE: Record<TacticCategory, string> = {
  strategy: 'The plans each side brought or formed',
  information: 'What was known, worked out or hidden',
  adaptation: 'How a side changed course when the plan failed',
  counter: 'Answers to a specific threat — and when they would stop working',
  limitation: 'What held a technique or a fighter back',
  decisive: 'The choices that settled it',
};

function Tactics({ v }: { v: BattleView }) {
  const [cat, setCat] = useState<TacticCategory | 'all'>('all');
  const present = CATEGORY_ORDER.filter((c) => v.tactics.items.some((t) => t.category === c));
  const shown = cat === 'all' ? present : present.filter((c) => c === cat);
  return (
    <>
      {present.length > 1 ? (
        <div className="bi-segments" role="group" aria-label="Show tactics by kind">
          <button type="button" className="bi-segment" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>All<span className="bi-tab__count">{v.tactics.items.length}</span></button>
          {present.map((c) => (
            <button key={c} type="button" className="bi-segment" aria-pressed={cat === c} onClick={() => setCat(c)}>
              <span className="jp-small" aria-hidden="true">{CATEGORY_KANJI[c]}</span>{CATEGORY_LABEL[c]}<span className="bi-tab__count">{v.tactics.items.filter((t) => t.category === c).length}</span>
            </button>
          ))}
        </div>
      ) : null}
      {shown.map((c) => (
        <Block key={c} title={CATEGORY_LABEL[c]} kanji={CATEGORY_KANJI[c]} note={CATEGORY_PURPOSE[c]}>
          <div className="bi-cards">
            {v.tactics.items.filter((t) => t.category === c).map((t) => (
              <article key={t.id} className="bi-card bi-tactic" data-cat={c}>
                <h4 className="bi-card__title">{t.title}</h4>
                <p className="bi-text bi-text--sm">{t.explanation}</p>
                {t.condition ? (
                  <div className="bi-condition"><span className="bi-label">Holds only if</span><p className="bi-text bi-text--sm">{t.condition}</p></div>
                ) : null}
                <footer className="bi-card__foot">
                  <People people={t.people} />
                  <EntityChips mark="術" markLabel="Techniques" items={t.abilities.map((ab) => ({ key: ab.id, to: ab.ref, label: ab.name }))} />
                  <SourceLine refs={t.refs} confidence={t.confidence} />
                </footer>
              </article>
            ))}
          </div>
        </Block>
      ))}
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
      {v.interactions.items.map((x) => {
        const steps = [
          { label: 'How it works', text: x.mechanics },
          x.conditions ? { label: 'Conditions', text: x.conditions } : null,
          x.limitations ? { label: 'Limitations', text: x.limitations } : null,
          { label: 'Result', text: x.result },
        ].filter((s): s is { label: string; text: string } => !!s);
        const right = x.opponent?.name ?? x.against.label;
        return (
          <article key={x.id} className="bi-matchup" aria-labelledby={`bi-mu-${x.id}`}>
            <h3 className="bi-matchup__title" id={`bi-mu-${x.id}`}>{x.title}</h3>
            <div className="bi-matchup__versus">
              <div className="bi-plateau" data-side="a">
                <span className="bi-meta">{`${x.user.name} uses`}</span>
                {x.unlisted ? <span className="bi-chip" data-plain><span className="bi-chip__label">{x.ability.name}</span></span> : <EntityChip to={x.ability.ref} label={x.ability.name} />}
              </div>
              <div className="bi-matchup__link">
                {x.diagram ? <Diagram kind={x.diagram} left={x.user.name} right={right} /> : <span className="bi-matchup__arrow" aria-hidden="true"><i /><Icon name="arrow" size={18} /></span>}
              </div>
              <div className="bi-plateau" data-side="b">
                <span className="bi-meta">{x.counter?.ref ? `against ${right}’s` : 'against'}</span>
                {x.counter?.ref ? <EntityChip to={x.counter.ref} label={x.counter.name} /> : <span className="bi-chip" data-plain><span className="bi-chip__label">{x.against.label}</span></span>}
              </div>
            </div>
            <ol className="bi-mechanic">
              {steps.map((s, n) => (
                <li key={s.label}>
                  <span className="bi-mechanic__n" aria-hidden="true">{n + 1}</span>
                  <div><h4 className="bi-label">{s.label}</h4><p className="bi-text bi-text--sm">{s.text}</p></div>
                </li>
              ))}
            </ol>
            <div className="bi-callout bi-callout--quiet"><span className="bi-label bi-seal">Why it matters</span><p className="bi-text bi-text--sm">{x.significance}</p></div>
            <SourceLine refs={x.refs} confidence={x.confidence} />
          </article>
        );
      })}
      <Sealed count={v.interactions.hidden} what="interaction" />
      {v.related.abilities.length ? (
        <Block title="Every technique examined" kanji="術" note="Each opens its archive record.">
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
        <span>{left}</span>
        {kind === 'shared-dimension' ? <span className="bi-tint">one shared space</span> : null}
        <span>{right}</span>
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
      <section className="bi-result" aria-label="Result">
        <span className={`bi-label ${o.result ? 'bi-seal' : ''}`}>Result</span>
        {o.result ? <Claim c={o.result} lead /> : <p className="bi-text">You have not reached the end of this battle yet. Its outcome opens at the chapter where it is decided.</p>}
      </section>
      {o.immediate.length || o.later.length ? (
        <div className="bi-chain" data-single={!(o.immediate.length && o.later.length) || undefined}>
          {o.immediate.length ? (
            <Block title="Immediately after" kanji="即" note="Within the same fight and its aftermath.">
              {o.immediate.map((c) => <div key={c.text} className="bi-effect"><Claim c={c} /></div>)}
            </Block>
          ) : null}
          {o.immediate.length && o.later.length ? <span className="bi-chain__arrow" aria-hidden="true"><Icon name="arrow" size={22} /></span> : null}
          {o.later.length ? (
            <Block title="Later in the story" kanji="後" note="Where this battle’s outcome resurfaces.">
              {o.later.map((c) => <div key={c.text} className="bi-effect"><Claim c={c} /></div>)}
            </Block>
          ) : null}
        </div>
      ) : null}
      {o.characters.length ? (
        <Block title="What it changed for them" kanji="変">
          <div className="bi-changed-grid">
            {o.characters.map((c) => (
              <div key={c.text} className="bi-changed">
                <div className="bi-changed__who"><Figure person={c.person} element={v.battle.element} size={48} /><Name p={c.person} /></div>
                <Claim c={c} />
              </div>
            ))}
          </div>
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
      <section className="bi-research">
        <ReviewState reviewed={v.review.reviewed} label={v.review.label} />
        <div className="bi-research__method"><h3 className="bi-label">How this was researched</h3><p className="bi-text bi-text--sm">{v.review.method}</p></div>
        {v.review.limitations.length ? (
          <div className="bi-research__limits">
            <h3 className="bi-label">Known limits</h3>
            <ul className="bi-limits">{v.review.limitations.map((l) => <li key={l} className="bi-text bi-text--sm">{l}</li>)}</ul>
          </div>
        ) : null}
      </section>
      <Block title="Manga chapters" kanji="典" note="Each claim in this analysis cites one or more of these. Select a chapter to read its summary in the Manga Archive.">
        <div className="bi-sourcegrid">
          {v.sources.manga.map((s) => {
            const m = VERIFY[s.verification];
            const inner = (
              <>
                <span className="bi-source__n"><span className="bi-meta">Ch.</span>{s.chapter ?? '—'}</span>
                <span className="bi-source__text">
                  {s.title ? <span className="bi-source__title">{s.title}</span> : null}
                  <span className="bi-text bi-text--sm">{s.evidence}</span>
                  <span className="bi-review" data-tone={m.tone}><i className="bi-dot" aria-hidden="true" /><span className="bi-meta">{m.label}</span></span>
                </span>
              </>
            );
            if (s.chapter == null) return <div key={s.id} className="bi-source">{inner}</div>;
            return (
              <Link key={s.id} to={{ name: 'manga-chapter', n: s.chapter }} className="bi-source" aria-label={`Chapter ${s.chapter}${s.title ? `, ${s.title}` : ''}. ${m.label}`}>
                {inner}
                <Icon name="arrow" size={16} />
              </Link>
            );
          })}
        </div>
        <Sealed count={v.sources.hidden} what="chapter" />
      </Block>
      {v.sources.anime.length ? (
        <Block title="Anime adaptation" kanji="映" note="Which episodes adapt the chapters above. The anime adds material of its own that this analysis does not cover.">
          <table className="bi-eps">
            <thead><tr><th scope="col">Episode</th><th scope="col">Adapts</th></tr></thead>
            <tbody>
              {v.sources.anime.map((a) => (
                <tr key={`${a.episode.series}:${a.episode.episode}`}>
                  <td>{`${SERIES_LABEL[a.episode.series]} ep. ${a.episode.episode}`}</td>
                  <td>{`Ch. ${ranges(a.chapters)}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {v.sources.anime.some((a) => a.verification !== 'verified') ? <p className="bi-meta">Episode mapping from a secondary source; not yet checked against the broadcast by an editor.</p> : null}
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
      {battles.length ? (
        <Block title="Related battles" kanji="戦">
          <div className="bi-sourcegrid">
            {battles.map((x) => (
              <Link key={x.card.id} to={{ name: 'battle', id: x.card.id }} className="bi-source">
                <span className="bi-row__faces" aria-hidden="true">
                  {[...x.card.sides.a.slice(0, 1), ...x.card.sides.b.slice(0, 1)].map((p) => <Figure key={p.id} person={p} element={x.card.element} size={44} />)}
                </span>
                <span className="bi-source__text"><span className="bi-source__title">{x.card.title}</span><span className="bi-text bi-text--sm">{x.note}</span></span>
                <Icon name="arrow" size={16} />
              </Link>
            ))}
          </div>
        </Block>
      ) : <p className="bi-meta">Related battle analyses will appear here as they are researched.</p>}
      {v.related.entities.length ? (
        <Block title="In the archive" kanji="録" note="Records this battle leans on, and why.">
          <div className="bi-sourcegrid">
            {v.related.entities.map((e) => (
              <Link key={`${e.ref.kind}:${e.ref.id}`} to={recordRoute(e.ref)} className="bi-source">
                <span className="bi-source__text"><span className="bi-source__title">{e.name}</span><span className="bi-text bi-text--sm">{e.reason}</span></span>
                <Icon name="arrow" size={16} />
              </Link>
            ))}
          </div>
        </Block>
      ) : null}
      {v.related.events.length ? (
        <Block title="On the timeline" kanji="歴"><div className="chips">{v.related.events.map((e) => <EntityChip key={e.ref.id} to={e.ref} label={e.name} />)}</div></Block>
      ) : null}
      {v.related.abilities.length ? (
        <Block title="Techniques" kanji="術"><div className="chips">{v.related.abilities.map((a) => <EntityChip key={a.ref.id} to={a.ref} label={a.name} />)}</div></Block>
      ) : null}
      <Sealed count={v.related.hidden} what="link" />
    </>
  );
}
