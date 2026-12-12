import { useMemo, useState } from 'react';

import { borutoEntry } from '@/boruto/content/catalogue';
import type { Continuity, Dimension, DossierParagraph } from '@/boruto/content/dossiers/schema';
import { visibleDossier, type VisibleDossier } from '@/boruto/content/dossiers/view';
import type { BorutoGate } from '@/boruto/content/schema';
import { useBoruto } from '@/boruto/store';

import { Icon } from '../../../ui/Icon';
import { ChapterReferences, CitedText, HiddenLine } from '../../chapters/References';
import { MonoTag, SectionHeader } from '../../ui/Kit';

/**
 * The long-form part of a Boruto page (phone: screens/Dossier): the
 * dossier's sections in the editor's order. Each opens with its first two
 * blocks and folds the rest behind "Continue reading".
 */
const INDEX: Record<Dimension, string> = {
  background: 'ORIGIN', origin: 'ORIGIN', biography: 'LIFE', history: 'HISTORY', personality: 'MIND', appearance: 'LOOK',
  abilities: 'POWER', capabilities: 'USES', mechanics: 'MECH', limitations: 'COST', variations: 'FORMS', users: 'USERS',
  relationships: 'BONDS', evolution: 'ARC', objectives: 'AIMS', structure: 'ORDER', membership: 'RANKS', operations: 'OPS',
  resources: 'MEANS', significance: 'ROLE', mysteries: 'OPEN',
};

const CONTINUITY: Record<Continuity, string | undefined> = {
  manga: undefined, tbv: undefined, anime: 'Anime', 'anime-only': 'Anime only', 'anime-expanded': 'Anime-expanded', novel: 'Novel', movie: 'Film', databook: 'Databook',
};

const OPEN_BLOCKS = 2;
const MIN_FOLDED = 2;

export const hiddenText = (count: number) => `${count} more ${count === 1 ? 'passage' : 'passages'} beyond your progress`;

/** The sections a dossier shows, for the page's "On this page" list. */
export function useDossierSections(id: string) {
  const spoilers = useBoruto((s) => s.spoilers);
  return useMemo(() => visibleDossier(id, spoilers)?.sections.map((s, i) => ({ key: `d-${i}`, label: s.section.title })) ?? [], [id, spoilers]);
}

export function DossierBody({ id }: { id: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const d = useMemo(() => visibleDossier(id, spoilers), [id, spoilers]);
  const entry = borutoEntry(id);
  if (!d || (!d.sections.length && !d.hidden)) return null;
  const ctx: Ctx = { from: entry?.name ?? '', gates: [entry?.gate] };
  return (
    <>
      {d.sections.map((s, i) => <Section key={`${s.section.dimension}-${i}`} anchor={`d-${i}`} s={s} ctx={{ ...ctx, gates: [...ctx.gates, s.section.gate] }} />)}
      {!d.sections.length && d.hidden ? <HiddenLine text={hiddenText(d.hidden)} /> : null}
    </>
  );
}

interface Ctx { from: string; gates: (BorutoGate | undefined)[] }

function Section({ s, ctx, anchor }: { s: VisibleDossier['sections'][number]; ctx: Ctx; anchor: string }) {
  const [open, setOpen] = useState(false);
  type Block = { kind: 'p'; p: DossierParagraph } | { kind: 'part'; heading: string; gate?: BorutoGate; text: DossierParagraph[] };
  const blocks: Block[] = [...s.text.map((p) => ({ kind: 'p' as const, p })), ...s.parts.map((x) => ({ kind: 'part' as const, heading: x.heading, gate: x.gate, text: x.text }))];
  const folds = blocks.length - OPEN_BLOCKS >= MIN_FOLDED;
  const shown = folds && !open ? blocks.slice(0, OPEN_BLOCKS) : blocks;
  const timeline = s.parts.length > 1;
  return (
    <section className="b-esec" id={anchor} aria-labelledby={`${anchor}-h`}>
      <SectionHeader index={INDEX[s.section.dimension]} title={s.section.title} id={`${anchor}-h`} />
      <div className="b-prose">
        {shown.map((b, i) => (b.kind === 'p'
          ? <Paragraph key={i} p={b.p} ctx={ctx} />
          : <Part key={i} heading={b.heading} text={b.text} rail={timeline} last={i === shown.length - 1 && (!folds || open)} ctx={{ ...ctx, gates: [...ctx.gates, b.gate] }} />))}
      </div>
      {folds ? (
        <button type="button" className="b-fold" aria-expanded={open} onClick={() => setOpen((o) => !o)}
          aria-label={open ? `Show less of ${s.section.title}` : `Continue reading ${s.section.title}`}>
          {open ? 'Show less' : `Continue reading · ${blocks.length - OPEN_BLOCKS} more`}<Icon name={open ? 'up' : 'down'} size={13} />
        </button>
      ) : null}
      {s.hidden > 0 ? <HiddenLine text={hiddenText(s.hidden)} /> : null}
    </section>
  );
}

function Part({ heading, text, rail, last, ctx }: { heading: string; text: DossierParagraph[]; rail: boolean; last: boolean; ctx: Ctx }) {
  return (
    <div className="b-part" data-rail={rail || undefined} data-last={last || undefined}>
      {rail ? <span className="b-part__node" aria-hidden="true" /> : null}
      <div className="b-prose">
        <h3 className="b-subheading">{heading}</h3>
        {text.map((p, i) => <Paragraph key={i} p={p} ctx={ctx} />)}
      </div>
    </div>
  );
}

function Paragraph({ p, ctx }: { p: DossierParagraph; ctx: Ctx }) {
  const label = p.continuity ? CONTINUITY[p.continuity] : undefined;
  const gates = [...ctx.gates, p.gate];
  if (!p.interpretation && !label) return <CitedText className="b-body b-ice" text={p.text} gates={gates} from={ctx.from} />;
  return (
    <div className="b-stack" style={{ gap: 6 }}>
      <span className="b-tags">
        {label ? <MonoTag tone="warning">{label}</MonoTag> : null}
        {p.interpretation ? <MonoTag>Reading</MonoTag> : null}
      </span>
      <CitedText className={`b-body b-ice${p.interpretation ? ' b-reading' : ''}`} text={p.text} gates={gates} from={ctx.from} />
      {p.interpretation ? <span className="b-sr">An interpretation of the story, not something it states.</span> : null}
    </div>
  );
}

/** Where to read about this subject: every chapter the page rests on, by series and arc. */
export function DossierSources({ id }: { id: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const d = useMemo(() => visibleDossier(id, spoilers), [id, spoilers]);
  if (!d || (!d.chapters.length && !d.chaptersHidden)) return null;
  const partial = d.chapters.some((r) => r.status !== 'listed');
  return (
    <section className="b-esec" id="refs" aria-labelledby="refs-h">
      <SectionHeader index="REF" title="Where to read it" id="refs-h" lead="The manga chapters this page rests on. Choose one to see the chapter." />
      <ChapterReferences refs={d.chapters} hidden={d.chaptersHidden} from={borutoEntry(id)?.name ?? ''} progress={spoilers} />
      <p className="b-small b-faint">
        {partial
          ? 'Checked against the published chapter listings. Chapters marked “from reviews” are known only from secondary accounts so far.'
          : 'Checked against the published chapter listings.'}
      </p>
    </section>
  );
}

export function hasDossierSources(id: string, spoilers: Parameters<typeof visibleDossier>[1]) {
  const d = visibleDossier(id, spoilers);
  return !!d && (d.chapters.length > 0 || d.chaptersHidden > 0);
}
