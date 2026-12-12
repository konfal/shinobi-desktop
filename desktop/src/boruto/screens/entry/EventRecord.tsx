import { useMemo, type ReactNode } from 'react';

import { atlasIdOf } from '@/boruto/atlas/model';
import { continuityLabel, episodeLabel, neighbours, readArticle, referenceLine, spoilerLevel, TIER_LABEL, tierOf, type VisibleArticle, type VisibleRole } from '@/boruto/content/chronicle';
import { CATEGORY_LABEL, type Verification } from '@/boruto/content/chronicle/schema';
import { CHRONICLE_SOURCES } from '@/boruto/content/chronicle/sources';
import { ERA_LABEL, KIND_LABEL, type Connection } from '@/boruto/content/repository';
import type { BorutoEntry, BorutoGate, GatedText } from '@/boruto/content/schema';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../../router/router';
import type { Route } from '../../../router/routes';
import { Icon } from '../../../ui/Icon';
import { ChapterReferences, CitedText, HiddenLine } from '../../chapters/References';
import { entryRoute, LinkGroup, LinkRow } from '../../ui/Cards';
import { BLinkButton, MonoTag, Panel, SectionHeader } from '../../ui/Kit';
import { BorutoImage } from '../../ui/Picture';

import { hiddenText } from './Dossier';
import { useReadProgress } from './progress';
import { EntryHeader } from './Header';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/**
 * An event's full record in the Chronicle (phone: chronicle/EventRecord):
 * what happened, who was there, why, what it changed and where to read it.
 * Everything comes trimmed to the reader (readArticle). The record sheet
 * and "On this page" stand beside the article on the desktop.
 */
export function EventRecord({ entry }: { entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const saved = useBoruto((s) => s.saved.includes(entry.id));
  const explored = useBoruto((s) => s.explored.includes(entry.id));
  const toggleSaved = useBoruto((s) => s.toggleSaved);
  const toggleExplored = useBoruto((s) => s.toggleExplored);
  useReadProgress(entry.id);

  const v = useMemo(() => readArticle(entry, spoilers), [entry, spoilers]);
  const near = useMemo(() => neighbours(entry.id, spoilers), [entry.id, spoilers]);
  const refs = referenceLine(entry, spoilers);
  const tier = tierOf(entry);
  const category = v ? CATEGORY_LABEL[v.article.category] : 'Event';
  const go = (key: string) => document.getElementById(key)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const people = v ? v.people.length + v.others.length : 0;
  const toc = v ? [
    { key: 'happened', label: 'What happened', on: v.happened.length > 0 },
    { key: 'people', label: 'Who', on: people + v.groups.length + v.places.length > 0 },
    { key: 'causes', label: 'Causes', on: !!v.causes?.length || v.earlier.length > 0 },
    { key: 'after', label: 'Consequences', on: v.consequences.length + v.later.length > 0 },
    { key: 'matters', label: 'Why it matters', on: true },
    { key: 'refs', label: 'Manga & anime', on: v.chapters.length + v.chaptersHidden + v.episodes.length + v.other.length + v.differences.length > 0 },
    { key: 'sources', label: 'Sources', on: true },
  ].filter((t) => t.on) : [];

  return (
    <article className="b-page b-entry">
      <EntryHeader entry={entry} saved={saved} onSave={() => toggleSaved(entry.id)} label={`${tier === 'turning-point' ? 'Turning point' : 'Event'} · ${category}`}>
        <button type="button" className="b-btn" data-variant="ghost" aria-pressed={explored} onClick={() => toggleExplored(entry.id)}
          aria-label={explored ? 'Marked as explored. Select to undo.' : 'Mark as explored'}>
          <Icon name="check" size={16} />{explored ? 'Explored' : 'Mark explored'}
        </button>
      </EntryHeader>

      <div className="b-entry__body">
        <div className="b-entry__main">
          <section className="b-prose b-entry__overview" aria-label="Summary">
            {v ? v.summary.map((p, i) => <CitedText key={i} className={i === 0 ? 'b-lead' : 'b-body b-ice'} text={p.text} gates={[entry.gate, p.gate]} from={entry.name} />) : <p className="b-body b-ice">{entry.tagline}</p>}
          </section>
          {v ? <Article v={v} entry={entry} /> : null}
          <Footer entry={entry} near={near} />
        </div>

        <aside className="b-entry__aside" aria-label="Record">
          <section aria-label="Record sheet">
            <Panel className="b-specs">
              <MetaRow label="Era" value={entry.era ? ERA_LABEL[entry.era] : '—'} to={entry.era ? b({ screen: 'chronicle', era: entry.era }) : undefined} />
              <MetaRow label="When" value={entry.chronology?.when ?? '—'} />
              <MetaRow label="Importance" value={TIER_LABEL[tier]} />
              <MetaRow label="Continuity" value={continuityLabel(entry)} />
              {refs ? <MetaRow label="Chapters" value={refs} onClick={() => go('refs')} /> : null}
              <MetaRow label="Spoilers" value={spoilerLevel(entry)} />
            </Panel>
          </section>
          {toc.length ? (
            <nav aria-label="On this page" className="b-toc">
              <p className="b-label b-muted">On this page</p>
              <ol>{toc.map((t) => <li key={t.key}><a href={`#${t.key}`} onClick={(e) => { e.preventDefault(); go(t.key); }}>{t.label}</a></li>)}</ol>
            </nav>
          ) : null}
        </aside>
      </div>
    </article>
  );
}

const CAUSE_LABEL = { immediate: 'Immediate cause', 'long-term': 'Long-term cause', motivation: 'Motivation', circumstance: 'Circumstance' } as const;

interface Cite { from: string; gates: (BorutoGate | undefined)[] }

function Article({ v, entry }: { v: VisibleArticle; entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const cite: Cite = { from: entry.name, gates: [entry.gate] };
  return (
    <>
      <Section title="Background" index="01" kanji="前"><Paras list={v.background} cite={cite} /></Section>

      {v.happened.length ? (
        <Section title="What happened" index="02" kanji="事" id="happened">
          <ol className="b-beats">
            {v.happened.map((h, i) => (
              <li key={i}>
                <h3 className="b-subheading">{h.heading}</h3>
                <Paras list={h.text} cite={{ ...cite, gates: [...cite.gates, h.gate] }} />
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {v.people.length || v.others.length || v.groups.length || v.places.length ? (
        <Section title="Who and where" index="03" kanji="人" id="people">
          <div className="b-roles">
            {v.people.length || v.others.length ? <Label>People</Label> : null}
            {v.people.map((r) => <RoleRow key={r.connection.entry.id} role={r} />)}
            {v.others.map((o) => (
              <div key={o.name} className="b-role b-role--other"><span className="b-strong">{o.name}</span><span className="b-small b-muted">{o.role} · no Boruto entry yet</span></div>
            ))}
            {v.groups.length ? <Label>Groups</Label> : null}
            {v.groups.map((r) => <RoleRow key={r.connection.entry.id} role={r} />)}
            {v.places.length ? <Label>Places</Label> : null}
            {v.places.map((r) => <RoleRow key={r.connection.entry.id} role={r} place />)}
          </div>
        </Section>
      ) : null}

      {v.causes?.length || v.earlier.length ? (
        <Section title="Why it happened" index="04" kanji="因" id="causes">
          {(v.causes ?? []).map((k, i) => (
            <div key={i} className="b-cause">
              <div className="b-cause__head"><span className="b-mono-sm b-accent">{CAUSE_LABEL[k.kind]}</span>{k.interpretation ? <MonoTag tone="warning">Interpretation</MonoTag> : null}</div>
              <p className="b-body b-ice">{k.text}</p>
            </div>
          ))}
          {v.causes?.some((k) => k.interpretation) ? <p className="b-small b-faint">Points marked “Interpretation” are the Chronicle’s reading of the story, not something it states outright.</p> : null}
          <Related title="Led here" links={v.earlier} />
        </Section>
      ) : null}

      {v.consequences.length || v.later.length ? (
        <Section title="Consequences" index="05" kanji="果" id="after">
          <ul className="b-bullets">{v.consequences.map((p, i) => <li key={i}><CitedText className="b-body b-ice" text={p.text} gates={[...cite.gates, p.gate]} from={cite.from} /></li>)}</ul>
          <Related title="What it led to" links={v.later} />
        </Section>
      ) : null}

      <Section title="Why it matters" index="06" kanji="要" id="matters">
        <Panel glow className="b-prose b-matters"><Paras list={v.significance} cite={cite} /></Panel>
        {v.takeaways.length ? (
          <>
            <Label>Key facts</Label>
            <ol className="b-takeaways">{v.takeaways.map((t, i) => <li key={i}><span className="b-mono-sm b-glow" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span className="b-small b-ice">{t.text}</span></li>)}</ol>
          </>
        ) : null}
      </Section>

      {v.concepts.length ? (
        <Section title="Ideas to know" index="07" kanji="識">
          <div className="b-grid b-grid--two">
            {v.concepts.map((k) => {
              const body = <><span className="b-strong">{k.term}</span><span className="b-small b-muted">{k.text}</span></>;
              return k.id
                ? <Link key={k.term} to={entryRoute(k.id)} className="b-concept">{body}<Icon name="arrow" size={14} className="b-row__go" /></Link>
                : <div key={k.term} className="b-concept">{body}</div>;
            })}
          </div>
        </Section>
      ) : null}

      {v.related.length ? <Section title="Connected events" index="08" kanji="縁"><Related links={v.related} /></Section> : null}

      {v.chapters.length || v.chaptersHidden || v.episodes.length || v.other.length || v.differences.length ? (
        <Section title="In the manga and anime" index="09" kanji="巻" id="refs">
          {v.chapters.length || v.chaptersHidden ? <><Label>Manga</Label><ChapterReferences refs={v.chapters} hidden={v.chaptersHidden} from={entry.name} progress={spoilers} /></> : null}
          {v.episodes.length ? <Label>Anime</Label> : null}
          {v.episodes.map((r, i) => (
            <RefRow key={`e${i}`} title={episodeLabel(r)} note={r.note} status={r.status} extra={r.treatment === 'original' ? 'Anime-original' : r.treatment === 'expanded' ? 'Expanded in the anime' : 'Adaptation'} />
          ))}
          {v.other.length ? <Label>Other works</Label> : null}
          {v.other.map((r, i) => <RefRow key={`o${i}`} title={r.work} note={r.note} />)}
          {v.differences.length ? <><Label>Manga and anime differences</Label><Paras list={v.differences} small cite={cite} /></> : null}
        </Section>
      ) : null}

      <Section title="Sources" index="10" kanji="典" id="sources">
        <p className="b-small b-muted">Written for SHINOBI in its own words. References were checked against the published listings below, not against the chapters and episodes themselves.</p>
        <ul className="b-sources">
          {v.article.provenance.map((p, i) => {
            const s = CHRONICLE_SOURCES[p.source];
            return (
              <li key={i} className="b-source">
                <div className="b-cause__head"><span className="b-small">{s?.name ?? p.source}</span><Status status={p.status} /></div>
                <span className="b-small b-muted">{p.covers}</span>
                {s ? <span className="b-mono-sm b-faint">Checked {s.checked}</span> : null}
              </li>
            );
          })}
        </ul>
        {v.hidden > 0 ? <HiddenLine text={hiddenText(v.hidden)} /> : null}
      </Section>
    </>
  );
}

function Section({ title, index, kanji, children, id }: { title: string; index: string; kanji?: string; children: ReactNode; id?: string }) {
  return (
    <section className="b-esec" id={id} aria-labelledby={`${id ?? index}-h`}>
      <SectionHeader index={index} title={title} kanji={kanji} id={`${id ?? index}-h`} />
      {children}
    </section>
  );
}

const Label = ({ children }: { children: string }) => <h3 className="b-label b-muted b-esec__label">{children}</h3>;

function Paras({ list, small = false, cite }: { list: GatedText[]; small?: boolean; cite: Cite }) {
  return <>{list.map((p, i) => <CitedText key={i} className={small ? 'b-small b-ice' : 'b-body b-ice'} text={p.text} gates={[...cite.gates, p.gate]} from={cite.from} />)}</>;
}

function MetaRow({ label, value, to, onClick }: { label: string; value: string; to?: Route; onClick?: () => void }) {
  const inner = <><span className="b-mono-sm b-muted">{label}</span><span className="b-small">{value}</span>{to || onClick ? <Icon name="arrow" size={12} /> : null}</>;
  if (to) return <Link to={to} className="b-spec b-spec--link" aria-label={`${label}: ${value}`}>{inner}</Link>;
  if (onClick) return <button type="button" className="b-spec b-spec--link" onClick={onClick} aria-label={`${label}: ${value}`}>{inner}</button>;
  return <div className="b-spec">{inner}</div>;
}

function RoleRow({ role, place = false }: { role: VisibleRole; place?: boolean }) {
  const e = role.connection.entry;
  const onMap = place ? atlasIdOf(e) : undefined;
  const what = role.note?.role ?? role.connection.note ?? KIND_LABEL[e.kind];
  return (
    <div className="b-role">
      <Link to={entryRoute(e.id)} className="b-role__head" aria-label={`${e.name}. ${what}`}>
        <BorutoImage entry={e} placement="thumbnail" framed={false} className="b-role__art" decorative />
        <span className="b-stack" style={{ gap: 1, flex: 1, minWidth: 0 }}><span className="b-strong b-clamp1">{e.name}</span><span className="b-small b-accent b-clamp2">{what}</span></span>
        <Icon name="arrow" size={14} className="b-row__go" />
      </Link>
      {role.text.map((t, i) => <p key={i} className="b-small b-ice">{t.text}</p>)}
      {onMap ? <Link to={b({ screen: 'atlas', focus: onMap })} className="b-action" aria-label={`Show ${e.name} on the Atlas`}><span className="b-mono-sm">Show on the Atlas</span><Icon name="arrow" size={12} /></Link> : null}
    </div>
  );
}

function Related({ title, links }: { title?: string; links: Connection[] }) {
  if (!links.length) return null;
  return <LinkGroup label={title} count={title ? links.length : undefined}>{links.map((l) => <LinkRow key={l.entry.id} entry={l.entry} note={l.note} showType={l.entry.kind !== 'event'} />)}</LinkGroup>;
}

const STATUS: Record<Verification, { label: string; tone: 'accent' | 'muted' | 'warning' }> = {
  listed: { label: 'Checked', tone: 'accent' },
  partial: { label: 'Partly checked', tone: 'warning' },
  unverified: { label: 'Unverified', tone: 'warning' },
};
const Status = ({ status }: { status: Verification }) => <MonoTag tone={STATUS[status].tone}>{STATUS[status].label}</MonoTag>;

function RefRow({ title, note, status, extra }: { title: string; note: string; status?: Verification; extra?: string }) {
  return (
    <div className="b-source">
      <div className="b-cause__head"><span className="b-strong">{title}</span>{status ? <Status status={status} /> : null}</div>
      <span className="b-small b-ice">{note}</span>
      {extra ? <span className="b-mono-sm b-muted">{extra}</span> : null}
    </div>
  );
}

/** Previous / next readable event: they replace this record, so Back still leaves the Chronicle trail tidy (as on the phone). */
function Footer({ entry, near }: { entry: BorutoEntry; near: ReturnType<typeof neighbours> }) {
  const go = (id: string) => navigate(entryRoute(id), { replace: true });
  return (
    <nav className="b-eventnav" aria-label="Other events">
      <p className="b-mono-sm b-muted">Event {near.position} of {near.total} you can read</p>
      <div className="b-eventnav__steps">
        <Step dir="prev" entry={near.prev} onClick={near.prev ? () => go(near.prev!.id) : undefined} />
        <Step dir="next" entry={near.next} locked={!near.next && near.lockedAhead} onClick={near.next ? () => go(near.next!.id) : undefined} />
      </div>
      <BLinkButton action={{ label: 'Back to the Chronicle', to: b({ screen: 'chronicle', ...(entry.era ? { era: entry.era } : {}) }) }} variant="ghost" icon="back" />
    </nav>
  );
}

function Step({ dir, entry, locked, onClick }: { dir: 'prev' | 'next'; entry?: BorutoEntry; locked?: boolean; onClick?: () => void }) {
  const word = dir === 'prev' ? 'Previous' : 'Next';
  if (!entry) {
    return <div className="b-eventstep" data-dir={dir} data-empty><span className="b-mono-sm b-faint">{word}</span><span className="b-small b-faint">{locked ? 'Beyond your progress' : dir === 'prev' ? 'The beginning' : 'The latest event'}</span></div>;
  }
  return (
    <button type="button" className="b-eventstep" data-dir={dir} onClick={onClick} aria-label={`${word} event: ${entry.name}`}>
      <span className="b-mono-sm b-accent">{dir === 'prev' ? '← ' : ''}{word}{dir === 'next' ? ' →' : ''}</span>
      <span className="b-strong b-clamp2">{entry.name}</span>
    </button>
  );
}
