import { memo, useMemo } from 'react';

import { arcLabel, arcOf, chapterOf, kindOf, parseCitations, refEnd, refLabel, refSpoken, SERIES, seriesOfGates, type CitedSegment, type RefLike } from '@/boruto/content/chapters';
import type { BorutoGate } from '@/boruto/content/schema';
import type { BorutoProgress } from '@/boruto/content/spoilers';

import { useReadingFold } from '../useReadingFold';
import { Link } from '../../router/router';
import { Icon } from '../../ui/Icon';

import { KindTag, SeriesBadge, useChapterPeek } from './Peek';

/**
 * A paragraph whose written chapter citations are links (phone: CitedText).
 * The text reads as written; a citation is tinted and underlined and opens
 * the chapter panel with the sentence it supports.
 */
export const CitedText = memo(function CitedText({ text, gates, from, className }: { text: string; gates: readonly (BorutoGate | undefined)[]; from?: string; className?: string }) {
  const peek = useChapterPeek();
  const series = seriesOfGates(gates);
  const segments = useMemo(() => parseCitations(text, series), [text, series]);
  if (segments.length === 1 && !('refs' in segments[0]!)) return <p className={className}>{text}</p>;
  return (
    <p className={className}>
      {segments.map((s, i) => ('refs' in s ? (
        <button key={i} type="button" className="b-cite" onClick={() => peek({ refs: s.refs, from, quote: sentenceBefore(segments, i) })}
          aria-label={`${s.refs.map(refSpoken).join('; ')}. Opens the chapter reference.`}>{s.text}</button>
      ) : s.text))}
    </p>
  );
});

function sentenceBefore(segments: CitedSegment[], i: number): string {
  const before = segments.slice(0, i).map((s) => s.text).join('');
  const parts = before.split(/(?<=[.!?])\s+/);
  return (parts[parts.length - 1] ?? before).trim();
}

const OPEN_ROWS = 6;

/**
 * A record's chapter references grouped by series and arc (arc named only
 * once safe), each saying why it is cited (phone: ChapterReferences).
 * References beyond progress are counted, never listed.
 */
export const ChapterReferences = memo(function ChapterReferences({ refs, hidden, from, progress }: {
  refs: readonly RefLike[]; hidden: number; from: string; progress: BorutoProgress;
}) {
  const peek = useChapterPeek();
  const [all, toggleAll] = useReadingFold('chapters');
  const groups = useMemo(() => {
    const sorted = [...refs].sort((a, b) => (a.series === b.series ? a.from - b.from || refEnd(a) - refEnd(b) : a.series === 'manga' ? -1 : 1));
    const out: { key: string; label: string; series: RefLike['series']; rows: RefLike[] }[] = [];
    for (const r of sorted) {
      const ch = chapterOf(r.series, r.from);
      const arc = ch ? arcOf(ch) : undefined;
      const key = arc?.id ?? r.series;
      const last = out[out.length - 1];
      if (last && last.key === key) last.rows.push(r);
      else out.push({ key, series: r.series, label: arc ? arcLabel(arc, progress) : SERIES[r.series].short, rows: [r] });
    }
    return out;
  }, [refs, progress]);

  if (!refs.length && !hidden) return null;
  const folds = refs.length > OPEN_ROWS + 2;
  let budget = folds && !all ? OPEN_ROWS : Number.POSITIVE_INFINITY;

  return (
    <div className="b-stack" style={{ gap: 18 }}>
      <div className="b-refgroups">
        {groups.map((g) => {
          if (budget <= 0) return null;
          const rows = g.rows.slice(0, budget);
          budget -= rows.length;
          return (
            <section key={g.key} className="b-stack" style={{ gap: 8 }} aria-label={g.label}>
              <div className="b-grouphead">
                <SeriesBadge series={g.series} />
                <h4 className="b-label b-muted b-clamp1" style={{ flex: 1 }}>{g.label}</h4>
                <span className="b-mono-sm b-faint">{g.rows.length}</span>
              </div>
              <ul className="b-refbox" data-series={g.series}>
                {rows.map((r, i) => (
                  <li key={`${r.from}-${r.to ?? ''}-${i}`}>
                    <button type="button" className="b-refrow" onClick={() => peek({ refs: [r], from })} aria-label={`${refSpoken(r)}: ${r.note ?? ''}`}>
                      <span className="b-refrow__label" data-series={r.series}>{refLabel(r)}</span>
                      <span className="b-refrow__text">
                        <span className="b-small b-ice">{r.note}</span>
                        {kindOf(r) !== 'moment' || r.precision === 'volume' ? (
                          <span className="b-tags"><KindTag kind={kindOf(r)} />{r.precision === 'volume' ? <span className="b-mono-sm b-muted">By volume</span> : null}</span>
                        ) : null}
                      </span>
                      <Icon name="arrow" size={13} className="b-row__go" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {folds ? (
        <button type="button" className="b-fold" aria-expanded={all} onClick={toggleAll}>
          {all ? 'Show fewer' : `Show all ${refs.length} references`}<Icon name={all ? 'up' : 'down'} size={13} />
        </button>
      ) : null}
      {hidden > 0 ? <HiddenLine text={`${hidden} more ${hidden === 1 ? 'reference' : 'references'} beyond your progress`} /> : null}
    </div>
  );
});

/** "N more … beyond your progress · Settings": the spoiler note, linking to the Boruto spoiler settings. */
export function HiddenLine({ text }: { text: string }) {
  return (
    <Link to={{ name: 'boruto', page: { screen: 'spoilers' } }} className="b-hidden" aria-label={`${text}. Open spoiler settings.`}>
      <Icon name="lock" size={13} /><span className="b-small b-muted">{text}</span><span className="b-mono-sm b-accent">Settings</span>
    </Link>
  );
}
