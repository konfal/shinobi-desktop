import { useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { getVisibleEntity, listCharacters } from '@/database/repository';
import type { Character } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { compareAppearances, difference, distribution, formatPct, scopeFor, type ComparisonRow, type Scope } from '@/features/appearances/model';
import { pickerOrder } from '@/features/appearances/order';
import { MAX_SELECTED, seriesColor } from '@/features/appearances/palette';
import { DEFAULT_SELECTION, useAppearances } from '@/features/appearances/store';
import { appearanceIndex } from '@/features/appearances/useAppearanceData';
import { normalize } from '@/features/search/search';
import { useUser } from '@/store/user';
import { markFor } from '@/utils/mark';

import { Link } from '../../router/router';
import { Art } from '../../ui/Art';
import { Button } from '../../ui/Button';
import { Chip, EditorialLabel, SectionHeader } from '../../ui/Editorial';
import { SidePanel } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Character Appearances (mobile /appearances), which replaced the Shinobi
 * Arena: how many manga chapters each selected character appears in, counted
 * once per chapter from the Manga Archive's breakdowns at the reader's
 * spoiler setting, then where those chapters fall. Same model and selection
 * as the phone (src/features/appearances).
 */
export function AppearancesScreen() {
  const version = useContentVersion();
  const progress = useUser((s) => s.progress);
  const stored = useAppearances((s) => s.selected);
  const { remove, clear } = useAppearances.getState();
  const [picking, setPicking] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const visible = (id: string) => getVisibleEntity({ kind: 'character', id }, progress) as Character | undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- re-filtered when the snapshot changes
  const selection = useMemo(() => (stored ?? [...DEFAULT_SELECTION]).filter((id) => !!visible(id)), [stored, progress, version]);
  const index = appearanceIndex();
  const scope = useMemo(() => scopeFor(index, progress), [index, progress]);
  const comparison = useMemo(() => compareAppearances(index, selection, progress, scope), [index, selection, progress, scope]);
  const colorOf = (id: string) => seriesColor(Math.max(0, selection.indexOf(id)));
  const recorded = comparison.rows.filter((r) => r.count > 0);
  const max = Math.max(1, ...recorded.map((r) => r.count));
  const leader = comparison.leader;
  const steadiest = [...recorded].sort((a, b) => b.arcsPresent - a.arcsPresent || a.longestAbsence - b.longestAbsence)[0];

  return (
    <div className="page appearances">
      <header className="page-head">
        <EditorialLabel accent={elements.lightning.secondary}>Appearances · 登場</EditorialLabel>
        <h1 className="title">Character Appearances</h1>
        <p className="body secondary page-head__lead">
          How many manga chapters each shinobi appears in, and where in the story. Each chapter counts once, however often they are on the page; mentions and the anime don&apos;t count.
        </p>
      </header>

      <section aria-label="Characters being compared">
        <div className="appear-tray">
          <span className="label muted">{`Comparing ${selection.length} of ${MAX_SELECTED}`}</span>
          <div className="appear-tray__chips">
            {selection.map((id) => {
              const c = visible(id);
              if (!c) return null;
              return (
                <span key={id} className="appear-chip" style={{ borderColor: colorOf(id) }}>
                  <Art entity={{ kind: 'character', id }} placement="thumbnail" element={c.element} mark={markFor(c.nameJp, elements[c.element].kanji, 1)} className="appear-chip__art" />
                  <span className="small">{c.name}</span>
                  <button type="button" className="icon-btn" aria-label={`Remove ${c.name}`} title={`Remove ${c.name}`} onClick={() => { if (expanded === id) setExpanded(null); remove(id, selection); }}>
                    <Icon name="close" size={14} />
                  </button>
                </span>
              );
            })}
            <Button variant="ghost" icon={selection.length < MAX_SELECTED ? 'plus' : undefined} onClick={() => setPicking(true)}>{selection.length < MAX_SELECTED ? 'Add characters' : 'Full · change'}</Button>
            {selection.length ? <button type="button" className="text-btn" onClick={() => { setExpanded(null); clear(); }}>Clear all</button> : null}
          </div>
        </div>
      </section>

      {!selection.length ? (
        <div className="panel">
          <span className="bodyStrong">Nobody selected</span>
          <p className="small secondary">Add two or more characters to compare how often they appear in the manga.</p>
          <Button icon="plus" onClick={() => setPicking(true)}>Choose characters</Button>
        </div>
      ) : (
        <>
          <section>
            <SectionHeader index="01" kanji="回数" title="Chapters appeared in"
              caption={scope.last ? `Chapters 1–${scope.last}${scope.revealed.length < 700 ? ' (your spoiler setting)' : ''}. Select a row for details.` : undefined} />
            <ol className="appear-chart" aria-label="Chapters appeared in, most first">
              {comparison.rows.map((row) => {
                const c = visible(row.id);
                if (!c) return null;
                const open = expanded === row.id;
                const gap = row.rank === null ? 'No appearance recorded in the chapter breakdowns or as a debut'
                  : row.behindLeader === 0 ? (row.tied ? 'Joint most chapters' : 'Most chapters')
                    : `${row.behindLeader} fewer than ${leader ? visible(leader.id)?.name : 'the leader'}${row.pctOfLeaderBehind !== null ? ` · ${formatPct(row.pctOfLeaderBehind)} fewer` : ''}`;
                return (
                  <li key={row.id}>
                    <button type="button" className="appear-row" aria-expanded={open} onClick={() => setExpanded(open ? null : row.id)}
                      title={row.count ? `${c.name}: ${plural(row.count, 'chapter')} (ch. ${row.first}–${row.last})` : c.name}>
                      <span className="label muted appear-row__rank">{row.rank === null ? '—' : String(row.rank).padStart(2, '0')}</span>
                      <Art entity={{ kind: 'character', id: row.id }} placement="thumbnail" element={c.element} mark={markFor(c.nameJp, elements[c.element].kanji, 1)} className="appear-row__art" />
                      <span className="appear-row__body">
                        <span className="appear-row__top">
                          <span className="subheading">{c.name}</span>
                          {row.count ? <span className="appear-row__value"><b>{row.count}</b><span className="caption muted">{row.count === 1 ? 'chapter' : 'chapters'}</span></span> : <span className="caption muted">not recorded</span>}
                        </span>
                        <span className="appear-row__track">{row.count ? <i style={{ background: colorOf(row.id), transform: `scaleX(${row.count / max})` }} /> : null}</span>
                        <span className={`caption ${row.behindLeader === 0 && row.count ? 'accent' : 'secondary'}`}>{gap}</span>
                      </span>
                      <Icon name={open ? 'up' : 'down'} size={14} />
                    </button>
                    {open ? <Details row={row} rows={comparison.rows} scope={scope} name={(id) => visible(id)?.name ?? id} colorOf={colorOf} /> : null}
                  </li>
                );
              })}
            </ol>
          </section>

          {recorded.length ? (
            <>
              <section>
                <SectionHeader index="02" kanji="軌跡" title="Through the story"
                  caption={`Each mark is a chapter they appear in.${steadiest && recorded.length > 1 ? ` Steadiest presence: ${visible(steadiest.id)?.name} — in ${steadiest.arcsPresent} of ${scope.arcs.length} arcs, never away more than ${steadiest.longestAbsence} chapters.` : ''}`} />
                <div className="appear-strips">
                  {recorded.map((r) => <Strip key={r.id} row={r} scope={scope} name={visible(r.id)?.name ?? r.id} tint={colorOf(r.id)} />)}
                  <div className="appear-axis caption muted" aria-hidden="true"><span>{`Ch. ${scope.revealed[0]}`}</span><span>{`Ch. ${scope.last}`}</span></div>
                </div>
              </section>
              <section>
                <SectionHeader index="03" kanji="編" title="Arc by arc" caption="Chapters appeared in during each story arc. Darker cells: a larger share of the arc." />
                <div className="appear-arcs" role="table" aria-label="Appearances by arc">
                  <div role="row" className="appear-arcs__row appear-arcs__row--head" style={{ gridTemplateColumns: `minmax(180px, 1.4fr) repeat(${recorded.length}, minmax(64px, 120px))` }}>
                    <span role="columnheader" />
                    {recorded.map((r) => <span key={r.id} role="columnheader" className="caption secondary"><i style={{ background: colorOf(r.id) }} />{visible(r.id)?.name.split(' ')[0]}</span>)}
                  </div>
                  {scope.arcs.map(({ arc, revealed }, i) => (
                    <div key={arc.id} role="row" className="appear-arcs__row" style={{ gridTemplateColumns: `minmax(180px, 1.4fr) repeat(${recorded.length}, minmax(64px, 120px))` }}>
                      <span role="rowheader" className="appear-arcs__arc"><span className="small">{arc.title}</span><span className="caption muted">{revealed.length === 1 ? `Ch. ${revealed[0]}` : `Ch. ${revealed[0]}–${revealed[revealed.length - 1]}`}</span></span>
                      {recorded.map((r) => {
                        const a = r.byArc[i];
                        const share = a && a.of ? a.count / a.of : 0;
                        return (
                          <span key={r.id} role="cell" className="appear-arcs__cell" title={`${visible(r.id)?.name}: ${a?.count ?? 0} of ${a?.of ?? 0} chapters`}>
                            <i style={{ background: colorOf(r.id), opacity: a?.count ? 0.12 + share * 0.6 : 0 }} />
                            <span className={a?.count ? 'small' : 'small muted'}>{a?.count ? a.count : '·'}</span>
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : null}
        </>
      )}

      <section>
        <SectionHeader kanji="出典" title="About these numbers" />
        <div className="panel appear-about">
          <div className="chips">
            <Chip tone={scope.covered === scope.revealed.length ? 'canon' : 'estimate'}>{`${scope.covered} of ${scope.revealed.length} ${scope.revealed.length === 1 ? 'chapter has' : 'chapters have'} a breakdown`}</Chip>
            <Chip tone={scope.verified === scope.covered ? 'canon' : 'estimate'}>{scope.verified ? `${scope.verified} checked against the printed chapter` : 'Breakdowns in editor review'}</Chip>
          </div>
          <p className="small secondary">
            Counted from the Manga Archive&apos;s chapter breakdowns: a character counts for a chapter when the breakdown lists them as appearing on the page.
            Breakdowns are written from cross-checked chapter summaries and are still in editor review, and they list the characters each chapter centres on —
            brief cameos and single flashback panels can be missing. Read the counts as recorded appearances, not an official tally.
          </p>
          <p className="caption muted">Only chapters you can open at your spoiler setting are counted. An appearance under another name counts for the real character only once the story reveals who it is.</p>
          <Link to={{ name: 'manga' }} className="caption accent">Manga Archive — chapter breakdowns</Link>
        </div>
      </section>

      <Picker open={picking} onClose={() => setPicking(false)} selection={selection} />
    </div>
  );
}

function Details({ row, rows, scope, name, colorOf }: { row: ComparisonRow; rows: ComparisonRow[]; scope: Scope; name: (id: string) => string; colorOf: (id: string) => string }) {
  const others = rows.filter((r) => r.id !== row.id && r.rank !== null);
  return (
    <div className="appear-details">
      {row.count ? (
        <dl className="appear-facts">
          <div><dt className="caption muted">Span</dt><dd className="small">{row.first === row.last ? `Ch. ${row.first}` : `Ch. ${row.first}–${row.last}`}</dd></div>
          <div><dt className="caption muted">Share</dt><dd className="small">{`${formatPct(row.share * 100)} of ${scope.covered} chapters`}</dd></div>
          <div><dt className="caption muted">Arcs</dt><dd className="small">{`${row.arcsPresent} of ${scope.arcs.length}`}</dd></div>
          <div><dt className="caption muted">Longest absence</dt><dd className="small">{plural(row.longestAbsence, 'chapter')}</dd></div>
        </dl>
      ) : (
        <p className="small secondary">Neither SHINOBI&apos;s chapter breakdowns nor {name(row.id)}&apos;s recorded debut place them in any chapter you can see. That is a gap in the records, not proof of absence.</p>
      )}
      {row.count && others.length ? (
        <ul className="appear-vs">
          {others.map((o) => {
            const d = difference(row.count, o.count);
            return (
              <li key={o.id} className="small secondary">
                <i style={{ background: colorOf(o.id) }} />
                <span>{d.gap === 0 ? `Same as ${name(o.id)}` : `${d.gap > 0 ? `${d.gap} more` : `${-d.gap} fewer`} than ${name(o.id)}${d.pct !== null ? ` (${d.gap > 0 ? '+' : '−'}${formatPct(d.pct)})` : ''}`}</span>
                <b className="small">{o.count}</b>
              </li>
            );
          })}
        </ul>
      ) : null}
      <div className="row-actions">
        <Link to={{ name: 'record', ref: { kind: 'character', id: row.id } }} className="chip chip--button">Profile</Link>
        {row.count ? <Link to={{ name: 'manga-browse', params: { character: row.id } }} className="chip chip--button">{`Chapters with ${name(row.id).split(' ')[0]}`}</Link> : null}
      </div>
    </div>
  );
}

function Strip({ row, scope, name, tint }: { row: ComparisonRow; scope: Scope; name: string; tint: string }) {
  // 140 bins keep the strip crisp at any window width; each bin's shade is the share of its chapters they appear in.
  const bins = useMemo(() => distribution(row.chapters, scope, 140), [row.chapters, scope]);
  return (
    <div className="appear-strip" aria-label={`${name} appears in ${row.count} of ${scope.covered} chapters, from chapter ${row.first} to chapter ${row.last}.`} role="img">
      <span className="appear-strip__label"><span className="caption">{name}</span><span className="caption muted">{`${row.count} / ${scope.covered}`}</span></span>
      <span className="appear-strip__bar">
        {bins.map((b) => <i key={b.from} title={b.from === b.to ? `Ch. ${b.from}` : `Ch. ${b.from}–${b.to}: ${Math.round(b.share * (b.to - b.from + 1))} of ${b.to - b.from + 1}`} style={{ background: tint, opacity: b.share ? 0.25 + b.share * 0.75 : 0 }} />)}
      </span>
    </div>
  );
}

function Picker({ open, onClose, selection }: { open: boolean; onClose: () => void; selection: string[] }) {
  const progress = useUser((s) => s.progress);
  const toggle = useAppearances((s) => s.toggle);
  const [q, setQ] = useState('');
  // No counts or ordering by appearances in the picker: the numbers are revealed on the comparison itself.
  const items = useMemo(() => {
    const n = normalize(q);
    return pickerOrder(listCharacters(progress)).filter((c) => !n || normalize(`${c.name} ${c.romaji ?? ''}`).includes(n));
  }, [q, progress]);
  const full = selection.length >= MAX_SELECTED;
  return (
    <SidePanel open={open} onClose={onClose} title={full ? `Compare characters · full (${MAX_SELECTED})` : `Compare characters · ${selection.length} of ${MAX_SELECTED}`} width={480}>
      <label className="field field--search">
        <Icon name="search" size={16} />
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search characters" aria-label="Search characters" />
      </label>
      <div className="row-list appear-pick">
        {items.length ? items.map((c) => {
          const at = selection.indexOf(c.id);
          const on = at >= 0;
          return (
            <button key={c.id} type="button" role="checkbox" aria-checked={on} disabled={!on && full} className="entity-line" onClick={() => toggle(c.id, selection)}
              aria-label={c.name}>
              <Art entity={{ kind: 'character', id: c.id }} placement="thumbnail" element={c.element} mark={markFor(c.nameJp, elements[c.element].kanji, 1)} className="entity-line__art" />
              <span className="entity-line__text"><span className="bodyStrong">{c.name}</span></span>
              <span className="appear-check" style={on ? { background: seriesColor(at), borderColor: seriesColor(at) } : undefined}>{on ? <Icon name="check" size={14} /> : null}</span>
            </button>
          );
        }) : <p className="small muted">No characters match — or they lie beyond your spoiler setting.</p>}
      </div>
    </SidePanel>
  );
}
