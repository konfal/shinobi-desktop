import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { activeMasks, getChapter, listChapters, relatedChapters, type Chapter } from '@/database/manga/archive';
import type { ChapterEvent, EventRole, Involvement, RelatedKind } from '@/database/manga/schema';
import { isPointRevealed } from '@/database/manga/visibility';
import { getVisibleEntity } from '@/database/repository';
import type { EntityRef, ReaderProgress } from '@/database/types';
import { askChapter, SUGGESTED_QUESTIONS, type ChapterAnswer } from '@/features/manga/ask';
import { parseJump } from '@/features/manga/browse';
import '@/features/manga/finder';
import { isBookmarked } from '@/features/manga/progress';
import { selectTrail, useMangaTrail } from '@/features/manga/store';
import { useUser } from '@/store/user';

import { Link, navigate } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Button, LinkButton } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';

import { arcRoute, chapterRoute, ChapterRow, Counter, DepthTag, Numeral, SealMark } from './kit';
import { SaveToJournal } from '../../ui/SaveToJournal';

const ROLE: Record<EventRole, string> = {
  introduced: 'Begins here', occurs: 'Happens here', continues: 'Continues from earlier', resolved: 'Concludes here', referenced: 'Recalled, not shown',
};
const INVOLVEMENT: Record<Involvement, string> = {
  appears: 'Appear in the chapter', mentioned: 'Mentioned', discussed: 'Discussed', historicallyReferenced: 'Referred to from the past',
};
const RELATED: Record<string, string> = {
  continuation: 'Continues in', 'earlier-context': 'Earlier context', 'later-consequence': 'Later consequence', 'same-event': 'Same event',
  'same-character': 'Same character', 'same-battle': 'Same battle', 'same-revelation': 'Same revelation', thematic: 'Same theme',
} satisfies Partial<Record<RelatedKind | 'earlier-context' | 'later-consequence', string>>;

/**
 * A chapter as an editorial page (mobile ChapterScreen). Everything comes
 * from the shared `getChapter`, which has already removed whatever lies
 * beyond the reader's setting and masks names not yet revealed.
 *
 * Desktop: a reading column beside a chapter rail (previous / next, jump,
 * the arc's chapter list, bookmark). ← and → change chapter; the reading
 * position of each chapter is remembered, as on mobile.
 */
export function MangaChapterScreen({ n }: { n: number }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const store = useMangaTrail();
  const trail = selectTrail(store);
  const access = getChapter(n, progress);
  const ok = access.status === 'ok';
  useEffect(() => { if (ok) store.explore(n); }, [n, ok]); // eslint-disable-line react-hooks/exhaustive-deps
  const ch = ok ? access.chapter : null;
  useReadingPosition(n, ok, trail.positions[n], store.rememberPosition);
  useChapterKeys(ch);

  if (access.status === 'not-found') return <div className="page"><EmptyState kanji="迷" title="No such chapter" action={<LinkButton to={{ name: 'manga' }}>Back to the archive</LinkButton>} /></div>;
  if (!ch) {
    return (
      <div className="page">
        <EmptyState kanji="護" title={`Chapter ${n} is beyond your spoiler setting`}
          action={<div className="row-actions"><LinkButton to={{ name: 'settings' }} variant="ghost" icon="lock">Spoiler protection</LinkButton><LinkButton to={{ name: 'manga' }} variant="quiet">Back to the archive</LinkButton></div>}>
          Nothing about this chapter is shown until you reach it.
        </EmptyState>
      </div>
    );
  }

  const c = ch.content;
  const marked = isBookmarked(trail, { kind: 'chapter', chapter: n });
  const related = relatedChapters(n, progress);

  return (
    <div className="page manga reader">
      <ReadingBar />
      <div className="reader__grid">
        <article className="reader__main">
          <header className="chapter-head">
            <div className="chapter-head__num"><Numeral n={n} size="hero" /><Counter n={n} /></div>
            <h1 className="title">{ch.title ?? 'Title not yet confirmed'}</h1>
            <Link to={arcRoute(ch.arcId)} className="chapter-head__arc small secondary">{`${ch.part === 'part-1' ? 'Part I' : 'Part II'}, ${ch.arcTitle}`} <Icon name="arrow" size={14} /></Link>
            <div className="chips">
              <DepthTag s={ch} />
              {ch.titleStatus === 'needs-review' ? <span className="caption estimate">Title awaiting confirmation</span> : null}
            </div>
          </header>

          {c ? <Authored ch={ch} progress={progress} /> : (
            <Section title="No written breakdown yet" kanji="未">
              <p className="body">{ch.evidence.length
                ? 'SHINOBI has not written this chapter up yet. The records below come from elsewhere in the app and cite this chapter as their source.'
                : 'SHINOBI has not written this chapter up yet, and no other record in the app cites it. Its title and place in the story are verified.'}</p>
            </Section>
          )}

          {related.length ? (
            <Section title="Related chapters" kanji="縁">
              <div className="related-list">
                {related.map((r) => (
                  <Link key={r.chapter} to={chapterRoute(r.chapter)} className="related-chapter">
                    <Numeral n={r.chapter} />
                    <span className="related-chapter__text">
                      <span className="caption accent-2">{RELATED[r.kind] ?? r.kind}</span>
                      <span className="related-chapter__title">{r.title ?? 'Untitled'}</span>
                      <span className="small secondary">{r.note}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </Section>
          ) : null}

          {ch.evidence.length ? (
            <Section title="What other SHINOBI records cite here" kanji="証" caption="Records elsewhere in the app that point to this chapter as their source. A citation supports the record; it does not mean the whole record happens here.">
              <div className="evidence-list">
                {ch.evidence.slice(0, 12).map((e) => (
                  <Link key={e.id} to={recordRoute(e.source)} className="evidence">
                    <span className="small">{e.text}</span>
                    <span className="caption muted">{`${e.sourceName}, ${e.where.toLowerCase()}${e.verification === 'needs-review' ? ', needs review' : ''}`}</span>
                  </Link>
                ))}
              </div>
              {ch.evidence.length > 12 ? <p className="caption muted">{`${ch.evidence.length - 12} more linked records`}</p> : null}
            </Section>
          ) : null}

          <Ask n={n} progress={progress} hasContent={!!c || ch.evidence.length > 0} />

          {c ? (
            <Section title="Sources and status" kanji="典">
              <p className="small secondary">{c.contentStatus === 'published'
                ? `Checked by an editor${c.provenance.lastVerifiedAt ? ` on ${c.provenance.lastVerifiedAt}` : ''}.`
                : 'This breakdown is waiting for an editor to check it against the chapter. Treat details as provisional.'}</p>
              {c.provenance.sources.map((s) => <p key={s.name} className="caption muted">{`${s.name}${s.usedFor ? ` — ${s.usedFor}` : ''}`}</p>)}
              <p className="caption muted">Written in SHINOBI’s own words. No manga pages or text are reproduced.</p>
            </Section>
          ) : null}
        </article>

        <aside className="reader__rail" aria-label="Chapter navigation">
          <ChapterRail ch={ch} marked={marked} onToggle={() => store.toggleBookmark({ kind: 'chapter', chapter: n, savedAt: Date.now() })} trail={trail} progress={progress} />
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Section({ title, kanji, caption, children }: { title: string; kanji?: string; caption?: string; children: ReactNode }) {
  return (
    <section className="reading-section">
      <h2 className="record-block__head"><span className="subheading">{title}</span>{kanji ? <span className="jp-small muted">{kanji}</span> : null}</h2>
      {caption ? <p className="caption muted">{caption}</p> : null}
      {children}
    </section>
  );
}

interface ChipData { key: string; label: string; to?: EntityRef }

function chipsFor(refs: EntityRef[], progress: ReaderProgress, masks?: Map<string, string>): ChipData[] {
  const out: ChipData[] = [];
  for (const r of refs) {
    const masked = r.kind === 'character' ? masks?.get(r.id) : undefined;
    if (masked) { out.push({ key: `mask-${r.id}`, label: masked }); continue; }
    const e = getVisibleEntity(r, progress);
    if (e) out.push({ key: `${r.kind}-${r.id}`, label: e.name, to: r });
  }
  return out;
}

function Chips({ items }: { items: ChipData[] }) {
  return (
    <div className="chips">
      {items.map((p) => p.to
        ? <Link key={p.key} to={recordRoute(p.to)} className="entity-chip">{p.label}</Link>
        : <span key={p.key} className="entity-chip entity-chip--masked" title="Identity not yet revealed">{p.label}</span>)}
    </div>
  );
}

function Authored({ ch, progress }: { ch: Chapter; progress: ReaderProgress }) {
  const c = ch.content!;
  const moments = c.events.filter((e) => e.importance === 'critical');
  const order: Involvement[] = ['appears', 'discussed', 'mentioned', 'historicallyReferenced'];
  const people = order.map((inv) => [INVOLVEMENT[inv], c.characters.filter((x) => x.involvement === inv).flatMap((x): ChipData[] => {
    if (x.mask && !isPointRevealed(x.mask.revealedAt, progress)) return [{ key: `mask-${x.characterId}`, label: x.mask.shownAs }];
    return chipsFor([{ kind: 'character', id: x.characterId }], progress);
  })] as const).filter(([, l]) => l.length > 0);
  const placeIds = [...new Set([...c.locationIds, ...c.events.flatMap((e) => e.locationIds)])];
  const places = placeIds.flatMap((id) => {
    const village = getVisibleEntity({ kind: 'village', id }, progress);
    const loc = village ?? getVisibleEntity({ kind: 'location', id }, progress);
    return loc ? [{ key: id, label: loc.name, to: { kind: village ? 'village' : 'location', id } as EntityRef }] : [];
  });
  const techniques = chipsFor(c.jutsuIds.map((id) => ({ kind: 'jutsu', id }) as EntityRef), progress);

  return (
    <>
      <Section title="Overview" kanji="概"><p className="body reader__lead">{c.summary}</p></Section>
      <Section title="What happens" kanji="流" caption={c.events.length > 1 ? `${c.events.length} sequences, in the order the chapter tells them.` : undefined}>
        <ol className="events">{c.events.map((e, i) => <EventBlock key={e.id} e={e} index={i + 1} total={c.events.length} chapter={ch.number} progress={progress} />)}</ol>
      </Section>
      {moments.length && c.events.length > 1 ? (
        <Section title="Key moments" kanji="要">
          <ul className="moments">{moments.map((e) => <li key={e.id}><span className="bodyStrong">{e.title}</span>{e.consequence ? <span className="small secondary">{e.consequence}</span> : null}</li>)}</ul>
        </Section>
      ) : null}
      {people.length ? (
        <Section title="Characters" kanji="人">
          {people.map(([label, list]) => <div key={label} className="chip-group"><span className="small muted">{label}</span><Chips items={list} /></div>)}
        </Section>
      ) : null}
      {places.length ? <Section title="Places" kanji="地"><Chips items={places} /></Section> : null}
      {techniques.length ? <Section title="Techniques" kanji="術" caption="Techniques used or explicitly discussed in the chapter."><Chips items={techniques} /></Section> : null}
      {c.developments.length ? <Section title="What changes" kanji="変"><ul className="moments">{c.developments.map((d) => <li key={d}><span className="body">{d}</span></li>)}</ul></Section> : null}
      <Section title="Why this chapter matters" kanji="意">
        <p className="basis" data-basis="canon">What the story shows</p>
        <p className="body">{c.significance.canon}</p>
        {c.significance.interpretation ? <><p className="basis" data-basis="interpretation">Editorial reading</p><p className="body">{c.significance.interpretation}</p></> : null}
      </Section>
    </>
  );
}

function EventBlock({ e, index, total, chapter, progress }: { e: ChapterEvent; index: number; total: number; chapter: number; progress: ReaderProgress }) {
  const store = useMangaTrail();
  const saved = isBookmarked(selectTrail(store), { kind: 'event', chapter, eventId: e.id });
  const people = chipsFor(e.characterIds.map((id) => ({ kind: 'character', id }) as EntityRef), progress, activeMasks(e, progress));
  return (
    <li className="event">
      <div className="event__head">
        {total > 1 ? <span className="caption muted">{`${index} of ${total}`}</span> : null}
        <span className="caption" data-role={e.eventRole}>{ROLE[e.eventRole]}</span>
        <button type="button" className="icon-btn event__mark" aria-pressed={saved} aria-label={saved ? `Remove bookmark from “${e.title}”` : `Bookmark “${e.title}”`}
          title={saved ? 'Remove bookmark' : 'Bookmark this moment'}
          onClick={() => store.toggleBookmark({ kind: 'event', chapter, eventId: e.id, title: e.title, savedAt: Date.now() })}>
          {saved ? <SealMark /> : <Icon name="bookmark" size={16} />}
        </button>
      </div>
      <h3 className="subheading">{e.title}</h3>
      <p className="body">{e.description}</p>
      {e.consequence ? <p className="small secondary event__consequence">{e.consequence}</p> : null}
      {people.length ? <Chips items={people} /> : null}
    </li>
  );
}

function Ask({ n, progress, hasContent }: { n: number; progress: ReaderProgress; hasContent: boolean }) {
  const [q, setQ] = useState('');
  const [answer, setAnswer] = useState<{ q: string; a: ChapterAnswer } | null>(null);
  useEffect(() => { setAnswer(null); setQ(''); }, [n]);
  if (!hasContent) return null;
  const ask = (question: string) => {
    const v = question.trim();
    if (!v) return;
    setAnswer({ q: v, a: askChapter(n, v, progress) });
    setQ('');
  };
  return (
    <Section title="Ask about this chapter" kanji="問" caption="Answers come from this chapter's records and the chapters next to it, never from beyond your spoiler setting.">
      <div className="chips">{SUGGESTED_QUESTIONS.map((s) => <button key={s.q} type="button" className="choice" aria-pressed={false} onClick={() => ask(s.q)}>{s.q}</button>)}</div>
      <form className="field ask-field" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask your own question" aria-label="Ask a question about this chapter" />
        <button type="submit" className="icon-btn" aria-label="Ask"><Icon name="arrow" size={16} /></button>
      </form>
      {answer ? (
        <div className="answer" aria-live="polite">
          <p className="small muted">{answer.q}</p>
          {answer.a.unanswerable ? <p className="body secondary">{answer.a.unanswerable}</p> : null}
          {answer.a.parts.map((p, i) => (
            <div key={i} className="answer__part">
              <span className="caption" data-from={p.from === 'this' ? p.basis : 'other'}>
                {p.from === 'this' ? (p.basis === 'interpretation' ? 'Editorial reading' : p.basis === 'linked-record' ? 'Linked SHINOBI record' : 'From this chapter') : `From chapter ${p.chapter}`}
              </span>
              {p.from === 'other' ? <Link to={chapterRoute(p.chapter)} className="body answer__link">{p.text}</Link> : <p className="body">{p.text}</p>}
            </div>
          ))}
          {answer.a.suggestions.length ? <div className="chips">{answer.a.suggestions.slice(0, 3).map((s) => <button key={s} type="button" className="choice" aria-pressed={false} onClick={() => ask(s)}>{s}</button>)}</div> : null}
        </div>
      ) : null}
    </Section>
  );
}

function ChapterRail({ ch, marked, onToggle, trail, progress }: { ch: Chapter; marked: boolean; onToggle: () => void; trail: ReturnType<typeof selectTrail>; progress: ReaderProgress }) {
  const [jump, setJump] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const arcChapters = listChapters(progress).filter((c) => c.arcId === ch.arcId);
  // Centre the current chapter inside the list only (scrollIntoView would also scroll the page).
  useEffect(() => {
    const box = list.current;
    const cur = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box && cur) box.scrollTop = cur.offsetTop - box.clientHeight / 2 + cur.offsetHeight / 2;
  }, [ch.number]);
  const go = (e: FormEvent) => {
    e.preventDefault();
    const n = parseJump(jump);
    if (n === null) { setMsg('Enter a number from 1 to 700.'); return; }
    if (getChapter(n, progress).status === 'locked') { setMsg(`Chapter ${n} is beyond your spoiler setting.`); return; }
    setMsg(null); setJump('');
    navigate(chapterRoute(n));
  };
  return (
    <div className="chapter-rail">
      <div className="chapter-rail__nav">
        {ch.previous ? <Link to={chapterRoute(ch.previous)} className="rail-step" aria-label={`Previous chapter, ${ch.previous}`}><span className="caption muted">← Previous</span><Numeral n={ch.previous} size="mini" /></Link> : <span className="rail-step rail-step--off caption muted">First chapter</span>}
        {ch.next ? <Link to={chapterRoute(ch.next)} className="rail-step rail-step--next" aria-label={`Next chapter, ${ch.next}`}><span className="caption muted">Next →</span><Numeral n={ch.next} size="mini" /></Link>
          : <span className="rail-step rail-step--off caption muted">{ch.number === 700 ? 'The final chapter' : 'Next chapter is beyond your spoiler setting'}</span>}
      </div>
      <Button variant={marked ? 'ghost' : 'primary'} icon={marked ? 'bookmarkFilled' : 'bookmark'} aria-pressed={marked} onClick={onToggle}>{marked ? 'Bookmarked' : 'Bookmark chapter'}</Button>
      <SaveToJournal entity={{ kind: 'chapter', id: String(ch.number) }} />
      <form className="field" onSubmit={go}>
        <span className="manga-jump__hash" aria-hidden="true">#</span>
        <input value={jump} inputMode="numeric" onChange={(e) => { setJump(e.target.value); setMsg(null); }} placeholder="Jump to chapter" aria-label="Jump to another chapter by number" />
        <button type="submit" className="icon-btn" aria-label="Go to chapter"><Icon name="arrow" size={16} /></button>
      </form>
      {msg ? <p className="caption estimate" role="status">{msg}</p> : null}
      <div className="chapter-rail__arc">
        <Link to={arcRoute(ch.arcId)} className="label muted chapter-rail__arc-title">{ch.arcTitle}</Link>
        <div className="chapter-rail__list" ref={list}>
          {arcChapters.map((s) => <ChapterRow key={s.number} s={s} showArc={false} current={s.number === ch.number} explored={!!trail.explored[s.number]} bookmarked={isBookmarked(trail, { kind: 'chapter', chapter: s.number })} />)}
        </div>
      </div>
      <div className="row-actions">
        <LinkButton to={{ name: 'manga' }} variant="quiet" icon="back">Archive</LinkButton>
        <span className="caption muted"><kbd>←</kbd> <kbd>→</kbd> change chapter</span>
      </div>
    </div>
  );
}

/** Thin bar showing how far down the chapter page the reader is. */
function ReadingBar() {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = document.getElementById('main');
    if (!el) return;
    const on = () => { const span = Math.max(1, el.scrollHeight - el.clientHeight); if (bar.current) bar.current.style.transform = `scaleX(${el.scrollTop / span})`; };
    on();
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, []);
  return <div className="reading-bar" aria-hidden="true"><span ref={bar} /></div>;
}

/** Restores, then keeps, this chapter's scroll position (mobile `positions`). */
function useReadingPosition(n: number, ok: boolean, saved: number | undefined, remember: (n: number, y: number) => void) {
  const initial = useRef(saved);
  useEffect(() => {
    initial.current = saved;
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = document.getElementById('main');
    if (!el || !ok) return;
    // After the shell has reset the scroll for the new page.
    const raf = requestAnimationFrame(() => { if (initial.current) el.scrollTo({ top: initial.current }); });
    let t: ReturnType<typeof setTimeout> | undefined;
    const on = () => { clearTimeout(t); t = setTimeout(() => remember(n, Math.round(el.scrollTop)), 400); };
    el.addEventListener('scroll', on, { passive: true });
    return () => { cancelAnimationFrame(raf); clearTimeout(t); el.removeEventListener('scroll', on); };
  }, [n, ok, remember]);
}

/** ← / → open the previous / next chapter when the reader is not typing. */
function useChapterKeys(ch: Chapter | null) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!ch || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      if (e.key === 'ArrowLeft' && ch.previous) { e.preventDefault(); navigate(chapterRoute(ch.previous)); }
      if (e.key === 'ArrowRight' && ch.next) { e.preventDefault(); navigate(chapterRoute(ch.next)); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [ch]);
}
