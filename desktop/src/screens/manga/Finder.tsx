import { useEffect, useRef, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { findMoment, finderContext, warmFinder, type ArchiveAnswer, type Confidence, type MatchItem, type MomentResult } from '@/features/manga/finder';
import { BASIS_COPY, citeLabel, KIND_COPY, lookingFor, nextHistory, showArchiveAnswer, understoodChips } from '@/features/manga/qa/present';
import { isBookmarked, viewTrail } from '@/features/manga/progress';
import { selectTrail, useMangaTrail } from '@/features/manga/store';
import { useUser } from '@/store/user';

import { Link, navigate } from '../../router/router';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';

import { chapterRoute, Numeral, SealMark } from './kit';

const EXAMPLES = [
  'When does Naruto meet Killer Bee?',
  'Who dies first, Jiraiya or Itachi?',
  'When does Naruto’s father die?',
  'Find the chapter where Sasuke discovers what Itachi did',
  'Which chapter shows Naruto talking to his mother?',
  'Where does Kakashi fight Obito?',
  'When does Naruto use Sage Mode for the first time?',
  'Find the scene where Sakura punches Sasori\'s puppet',
];

const CONFIDENCE: Record<Confidence, { label: string; tone: string; note: string }> = {
  high: { label: 'Strong match', tone: 'canon', note: 'Names, wording and the kind of event all line up with one chapter.' },
  good: { label: 'Good match', tone: 'accent', note: 'Most of what you described lines up with this chapter.' },
  possible: { label: 'Possible match', tone: 'estimate', note: 'Part of your description matches. Check the alternatives below.' },
  ambiguous: { label: 'Several chapters fit', tone: 'speculation', note: 'More than one moment fits your description about equally well.' },
};

/**
 * AI Chapter Finder (mobile FinderScreen): describe a moment, get the
 * chapters where it happens and why they matched. The shared `findChapters`
 * filters by spoiler setting before retrieval and runs on this computer.
 * Ctrl+Enter or Enter searches; Shift+Enter starts a new line.
 */
export function MangaFinderScreen({ initialQuery }: { initialQuery?: string }) {
  const progress = useUser((s) => s.progress);
  const store = useMangaTrail();
  const trail = selectTrail(store);
  const version = useContentVersion();
  const [q, setQ] = useState(initialQuery ?? '');
  const [busy, setBusy] = useState(false);
  const key = `${JSON.stringify(progress)}|${version}`;
  const [answer, setAnswer] = useState<{ key: string; r: MomentResult } | null>(null);
  const result = answer?.key === key ? answer.r : null;
  // The last few questions, so "who killed him?" knows who "him" is. Cleared by a new search.
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const searches = viewTrail(trail, progress, () => true).recentSearches;
  // Build the reader's index in the background so the first question is as fast as the rest.
  useEffect(() => {
    const stop = (task: (() => void) | { cancel: () => void }) => typeof task === 'function' ? task : task.cancel;
    return stop(warmFinder(progress));
  }, [progress, version]);

  const run = async (text: string) => {
    const v = text.trim();
    if (v.length < 2) return;
    const id = ++seq.current;
    setBusy(true); setError(null);
    try {
      const r = await findMoment(v, progress, finderContext(), { history });
      if (id !== seq.current) return;
      setAnswer({ key, r });
      setHistory((h) => nextHistory(h, v, r.archive));
      store.pushSearch(v, progress);
      navigate({ name: 'manga-finder', q: v }, { replace: true });
    } catch {
      if (id === seq.current) setError('The search could not run. Check the wording and try again.');
    } finally {
      if (id === seq.current) setBusy(false);
    }
  };

  useEffect(() => {
    if (initialQuery) void run(initialQuery); else input.current?.focus();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (text: string) => { setQ(text); void run(text); };

  return (
    <div className="page manga page--narrow finder">
      <header className="page-head">
        <h1 className="title">Find any moment in Naruto</h1>
        <p className="body secondary page-head__lead">Describe a scene, conversation, battle or revelation. SHINOBI will find the chapters where it happens.</p>
        <form className="finder__input" onSubmit={(e) => { e.preventDefault(); void run(q); }}>
          <textarea ref={input} value={q} onChange={(e) => setQ(e.target.value)} rows={2} placeholder="The scene where…" aria-label="Describe the moment you are looking for"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void run(q); } }} />
          <Button type="submit" icon="search" disabled={busy || q.trim().length < 2}>{busy ? 'Searching…' : 'Find chapters'}</Button>
        </form>
        {error ? <p className="small estimate" role="status">{error}</p> : null}
      </header>

      {!result && !busy ? (
        <div className="finder__idle">
          {searches.length ? (
            <section className="panel">
              <div className="panel__head"><span className="label muted">Your recent searches</span><button type="button" className="text-btn" onClick={store.clearSearches}>Clear</button></div>
              {searches.slice(0, 5).map((s) => <Suggestion key={s.query} text={s.query} onClick={() => pick(s.query)} />)}
            </section>
          ) : null}
          <section className="panel">
            <span className="label muted">Try asking</span>
            {EXAMPLES.map((e) => <Suggestion key={e} text={e} onClick={() => pick(e)} />)}
          </section>
          <p className="caption muted">Searches cover the chapters your spoiler setting allows. Matching runs on this computer, so it works offline.</p>
        </div>
      ) : null}

      {result ? <Results r={result} trail={trail} followUp={history.length > 0} onAsk={pick} onReset={() => { setAnswer(null); setQ(''); setHistory([]); navigate({ name: 'manga-finder' }, { replace: true }); input.current?.focus(); }}
        onToggle={(m) => store.toggleBookmark({ kind: 'result', chapter: m.chapter, query: result.query, savedAt: Date.now() })} /> : null}
    </div>
  );
}

function Suggestion({ text, onClick }: { text: string; onClick: () => void }) {
  return <button type="button" className="suggestion" onClick={onClick}><span>{text}</span><Icon name="arrow" size={15} /></button>;
}

function Results({ r, trail, onToggle, onReset, onAsk, followUp }: {
  r: MomentResult; trail: ReturnType<typeof selectTrail>; onToggle: (m: MatchItem) => void; onReset: () => void; onAsk: (q: string) => void; followUp: boolean;
}) {
  const u = r.understood;
  const archive = showArchiveAnswer(r.query, r.archive) ? r.archive : null;
  const understood = lookingFor(u);
  if (!r.best) {
    return (
      <section className="finder__none" aria-live="polite">
        {archive ? <AnswerPanel a={archive} onAsk={onAsk} /> : <h2 className="heading">No reliable match</h2>}
        {(archive ? [] : r.notices).map((n) => <p key={n} className="body secondary">{n}</p>)}
        <p className="small muted">SHINOBI only answers with chapters its records support, so it never guesses a chapter number.</p>
        <Button variant="ghost" onClick={onReset}>New search</Button>
      </section>
    );
  }
  const conf = r.confidence ? CONFIDENCE[r.confidence] : null;
  const best = r.best;
  const saved = isBookmarked(trail, { kind: 'result', chapter: best.chapter, query: r.query });
  return (
    <section className="finder__results" aria-live="polite">
      {archive ? <AnswerPanel a={archive} onAsk={onAsk} /> : null}
      {followUp && archive ? <p className="caption muted">Follow-up questions use your previous question for “he”, “she” or “that”. Start a new search to reset.</p> : null}
      {archive ? <h2 className="subheading">Chapters</h2> : null}
      {understood.length && !archive ? <div className="chips"><span className="caption muted">Looking for</span>{understood.map((x) => <span key={x} className="chip">{x}</span>)}</div> : null}
      {conf ? <p className="confidence" data-tone={conf.tone}><span className="small">{conf.label}</span><span className="caption muted">{conf.note}</span></p> : null}
      {r.clarification ? (
        <div className="panel">
          <p className="bodyStrong">{r.clarification.question}</p>
          {r.clarification.options.map((o) => <Link key={o.chapter} to={chapterRoute(o.chapter)} className="suggestion"><span>{o.label}</span><Icon name="arrow" size={15} /></Link>)}
        </div>
      ) : null}
      <article className="best-match">
        <Link to={chapterRoute(best.chapter, best.eventId)} className="best-match__head">
          <span className="numeral" data-size="hero">{best.chapter}</span>
          <span><span className="heading">{best.title ?? 'Untitled'}</span><span className="caption muted">{best.arcTitle}</span></span>
        </Link>
        <div className="best-match__matched">
          <span className="caption paper">{best.matchedKind === 'event' ? 'Matching event' : best.matchedKind === 'evidence' ? 'Matching record' : best.matchedKind === 'summary' ? 'Matching summary' : 'Matching title'}</span>
          <span className="bodyStrong">{best.matchedHeading}</span>
          {best.matchedText && best.matchedText !== best.matchedHeading ? <span className="body secondary">{best.matchedText}</span> : null}
        </div>
        <p className="small">{best.why}</p>
        <div className="row-actions">
          <Button onClick={() => navigate(chapterRoute(best.chapter, best.eventId))} iconAfter="arrow">Open chapter</Button>
          <Button variant="ghost" aria-pressed={saved} onClick={() => onToggle(best)}>{saved ? <><SealMark /> Saved</> : 'Save result'}</Button>
        </div>
      </article>
      {r.groups.map((g) => <MatchGroup key={g.kind} title={g.label} items={g.items} />)}
      {r.candidates.length ? <MatchGroup title={u.wantsAll ? `All ${r.candidates.length + 1} matching chapters, in story order` : 'Other candidates'} items={r.candidates} /> : null}
      {r.notices.map((n) => <p key={n} className="caption muted">{n}</p>)}
      <Button variant="quiet" icon="undo" onClick={onReset}>New search</Button>
    </section>
  );
}

function MatchGroup({ title, items }: { title: string; items: MatchItem[] }) {
  return (
    <section className="match-group">
      <h2 className="subheading">{title}</h2>
      {items.map((m) => (
        <Link key={m.chapter} to={chapterRoute(m.chapter, m.eventId)} className="match-item">
          <Numeral n={m.chapter} />
          <span className="match-item__text">
            <span className="bodyStrong">{m.title ?? 'Untitled'}</span>
            <span className="small secondary">{m.matchedHeading}</span>
            {m.role === 'referenced' ? <span className="caption estimate">Recalled here rather than shown</span> : null}
          </span>
        </Link>
      ))}
    </section>
  );
}

/**
 * The archive's answer: what was understood, the answer itself, and every
 * statement with the stored text it rests on. Citations open the chapter.
 */
function AnswerPanel({ a, onAsk }: { a: ArchiveAnswer; onAsk: (q: string) => void }) {
  const kind = KIND_COPY[a.kind];
  const chips = understoodChips(a);
  return (
    <article className="archive-answer" aria-label={kind.label}>
      {chips.length ? <div className="chips"><span className="caption muted">Understood</span>{chips.map((c) => <span key={c.text} className="chip" data-kind={c.kind}>{c.text}</span>)}</div> : null}
      <p className="confidence" data-tone={kind.tone}><span className="small">{kind.label}</span></p>
      <h2 className="heading">{a.headline}</h2>
      {a.statements.map((st, i) => (
        <div key={i} className="archive-answer__statement" data-basis={st.basis}>
          <span className="caption muted">{BASIS_COPY[st.basis]}</span>
          <p className="body secondary">{st.text}</p>
          {st.cites.length ? (
            <div className="archive-answer__cites">
              {st.cites.map((c, j) => c.record
                ? <span key={j} className="chip">{citeLabel(c)}</span>
                : <Link key={j} to={chapterRoute(c.chapter, c.eventId)} className="chip chip--link">{citeLabel(c)}</Link>)}
            </div>
          ) : null}
        </div>
      ))}
      {a.clarification?.options.length ? <div>{a.clarification.options.map((o) => <Suggestion key={o.query} text={o.label} onClick={() => onAsk(o.query)} />)}</div> : null}
      {a.related.characters.length ? (
        <div className="chips">
          <span className="caption muted">Characters</span>
          {a.related.characters.slice(0, 6).map((c) => <Link key={c.key} to={{ name: 'record', ref: { kind: 'character', id: c.key.slice('character:'.length) } }} className="chip chip--link">{c.label}</Link>)}
        </div>
      ) : null}
      {a.kind !== 'answer' && a.alternatives.length ? (
        <div><span className="caption muted">You could ask instead</span>{a.alternatives.slice(0, 3).map((x) => <Suggestion key={x} text={x} onClick={() => onAsk(x)} />)}</div>
      ) : null}
      {a.notices.map((n) => <p key={n} className="caption muted">{n}</p>)}
    </article>
  );
}
