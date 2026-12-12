import { useMemo } from 'react';

import { borutoEntry } from '@/boruto/content/catalogue';
import type { Continuity, Dimension, DossierParagraph } from '@/boruto/content/dossiers/schema';
import { visibleDossier } from '@/boruto/content/dossiers/view';
import type { BorutoGate } from '@/boruto/content/schema';
import { useBoruto } from '@/boruto/store';

import { KIND_LABEL, type Connection } from '@/boruto/content/repository';
import { Link } from '../../../router/router';
import { entryRoute } from '../../ui/Cards';
import { isSequence } from './reading';
import { Icon } from '../../../ui/Icon';
import { ChapterReferences, CitedText, HiddenLine } from '../../chapters/References';
import { MonoTag, SectionHeader } from '../../ui/Kit';

const INDEX: Record<Dimension, string> = {
  background: 'ORIGIN', origin: 'ORIGIN', biography: 'LIFE', history: 'HISTORY', personality: 'MIND', appearance: 'LOOK',
  abilities: 'POWER', capabilities: 'USES', mechanics: 'MECH', limitations: 'COST', variations: 'FORMS', users: 'USERS',
  relationships: 'BONDS', evolution: 'ARC', objectives: 'AIMS', structure: 'ORDER', membership: 'RANKS', operations: 'OPS',
  resources: 'MEANS', significance: 'ROLE', mysteries: 'OPEN',
};

const CONTINUITY: Record<Continuity, string | undefined> = {
  manga: undefined, tbv: undefined, anime: 'Anime', 'anime-only': 'Anime only', 'anime-expanded': 'Anime-expanded', novel: 'Novel', movie: 'Film', databook: 'Databook',
};

export const hiddenText = (count: number) => `${count} more ${count === 1 ? 'passage' : 'passages'} beyond your progress`;

interface Ctx { from: string; gates: (BorutoGate | undefined)[]; links: Connection[] }

export function DossierBody({ id, links }: { id: string; links: Connection[] }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const d = useMemo(() => visibleDossier(id, spoilers), [id, spoilers]);
  const entry = borutoEntry(id);
  if (!d || (!d.sections.length && !d.hidden)) return null;
  return (
    <>
      {d.sections.map(({ section, text, parts, hidden }, i) => {
        const anchor = 'd-' + section.dimension;
        const ctx = { from: entry?.name ?? '', gates: [entry?.gate, section.gate], links };
        const sequence = isSequence(section.dimension);
        return (
          <section key={i} className="b-esec" id={anchor} data-topic={section.dimension} aria-labelledby={anchor + '-h'}>
            <SectionHeader index={INDEX[section.dimension]} title={section.title} id={anchor + '-h'} />
            {text.length > 0 && <Passages text={text} ctx={ctx} anchor={anchor} />}
            {parts.length > 0 && (
              <div className="b-story-parts" data-sequence={sequence || undefined}>
                {parts.map((part, j) => (
                  <div className="b-chapter" key={part.heading}>
                    {sequence && <span className="b-mono" aria-hidden="true">{String(j + 1).padStart(2, '0')}</span>}
                    <div>
                      <h3 className="b-subheading">{part.heading}</h3>
                      <Passages text={part.text} ctx={{ ...ctx, gates: [...ctx.gates, part.gate] }}
                        anchor={anchor + '-' + j} milestone={sequence} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {hidden > 0 && <HiddenLine text={hiddenText(hidden)} />}
          </section>
        );
      })}
      {!d.sections.length && d.hidden ? <HiddenLine text={hiddenText(d.hidden)} /> : null}
    </>
  );
}

function Passages({ text, ctx, anchor, milestone }: { text: DossierParagraph[]; ctx: Ctx; anchor: string; milestone?: boolean }) {
  return (
    <div className="b-prose">
      {text.map((p, i) => {
        const label = p.continuity && CONTINUITY[p.continuity];
        const related = ctx.links.filter(l => p.related?.includes(l.entry.id));
        const body = (
          <>
            {label && <MonoTag tone="warning">{label}</MonoTag>}
            <CitedText className="b-body b-ice" text={p.text} gates={[...ctx.gates, p.gate]} from={ctx.from} />
            {related.length > 0 && (
              <div className="b-related">
                {related.map(({ entry }) => (
                  <Link key={entry.id} to={entryRoute(entry.id)}>
                    <span className="b-mono">{KIND_LABEL[entry.kind]}</span>{entry.name}<Icon name="arrow" size={14} />
                  </Link>
                ))}
              </div>
            )}
          </>
        );
        if (p.interpretation && milestone && text.some(t => !t.interpretation)) return (
          <details key={i} className="b-insight" id={anchor + '-reading-' + i}>
            <summary><Icon name="down" size={16} />Explore the interpretation</summary>
            {body}
          </details>
        );
        return (
          <div key={i} className={p.interpretation ? 'b-insight' : 'b-passage'}>
            {p.topic && <h3 className="b-subheading">{p.topic}</h3>}
            {p.interpretation && <span className="b-mono b-accent">Interpretation</span>}
            {body}
          </div>
        );
      })}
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
