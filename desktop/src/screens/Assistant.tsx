import { useEffect, useMemo, useRef, useState } from 'react';

import { content, useContentVersion } from '@/database/contentStore';
import { getVisibleEntity } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import { answer, NOT_FOUND, type Answer, type Label } from '@/features/assistant/assistant';
import { useUser } from '@/store/user';

import { Link } from '../router/router';
import { recordRoute } from '../router/routes';
import { Art } from '../ui/Art';
import { Button } from '../ui/Button';
import { EditorialLabel } from '../ui/Editorial';
import { Icon } from '../ui/Icon';
import { markOf } from '../lib/entities';

const SAMPLES = [
  'Why did Itachi join Akatsuki?',
  'What differentiates Sage Mode from Six Paths Sage Mode?',
  'Explain the relationship between Indra and Sasuke.',
  'Could Minato defeat Pain?',
  'Explain the history of the Uchiha clan.',
  'Explain the Rasengan.',
  'Who is Kakashi Hatake?',
];

const LABEL: Record<Label, { text: string; tone: string }> = {
  canon: { text: 'Canon', tone: 'canon' },
  open: { text: 'Unresolved', tone: 'estimate' },
  theory: { text: 'Fan theory', tone: 'speculation' },
  speculation: { text: 'Not canon', tone: 'speculation' },
  note: { text: 'Note', tone: 'muted' },
};

interface Turn { q: string; a: Answer }

/**
 * Ask the Archive (mobile AssistantScreen): answers quoted from the archive
 * at the reader's setting, each with its source, through the shared
 * `answer()`. A conversation column with the question bar pinned below it.
 */
export function AssistantScreen() {
  const version = useContentVersion();
  const progress = useUser((s) => s.progress);
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const samples = useMemo(() => SAMPLES.filter((q) => answer(q, content().snapshot, progress).intent !== 'none').slice(0, 4), [progress, version]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { field.current?.focus(); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [turns.length]);

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setTurns((t) => [...t, { q: text, a: answer(text, content().snapshot, progress) }].slice(-12));
    setInput('');
  };

  return (
    <div className="page page--narrow assistant">
      <header className="page-head">
        <EditorialLabel>Assistant · 問答</EditorialLabel>
        <h1 className="title">Ask the archive</h1>
        <p className="small secondary">Answers are quoted from the archive at your spoiler setting, each with its source. Nothing is invented: if the archive doesn’t cover it, you’ll be told.</p>
      </header>
      {!turns.length ? (
        <div className="chips">{samples.map((q) => <button key={q} type="button" className="choice" aria-pressed={false} onClick={() => ask(q)}>{q}</button>)}</div>
      ) : null}
      <div className="turns" aria-live="polite">
        {turns.map((t, i) => (
          <section key={i} className="turn">
            <p className="turn__q">{t.q}</p>
            {t.a.intent === 'none' ? <p className="body secondary">{NOT_FOUND}</p> : (
              <>
                {t.a.passages.map((p, k) => (
                  <div key={k} className="passage" data-tone={LABEL[p.label].tone}>
                    <p className="body">{p.text}</p>
                    <p className="caption muted"><span data-tone={LABEL[p.label].tone}>{LABEL[p.label].text}</span>{` · ${p.sourceName}`}</p>
                  </div>
                ))}
                <Links refs={t.a.links} />
              </>
            )}
          </section>
        ))}
        <div ref={end} />
      </div>
      <form className="ask-bar" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
        <label className="field"><input ref={field} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a character, jutsu, clan or event…" aria-label="Question" /></label>
        <Button type="submit" icon="arrow" disabled={!input.trim()}>Ask</Button>
        {turns.length ? <Button variant="quiet" onClick={() => setTurns([])}>Clear</Button> : null}
      </form>
    </div>
  );
}

function Links({ refs }: { refs: EntityRef[] }) {
  const progress = useUser((s) => s.progress);
  const items = refs.map((r) => ({ r, e: getVisibleEntity(r, progress) })).filter((x) => !!x.e);
  if (!items.length) return null;
  return (
    <div className="chips">
      {items.map(({ r, e }) => (
        <Link key={`${r.kind}:${r.id}`} to={recordRoute(r)} className="entity-chip entity-chip--thumb">
          <Art entity={r} placement="thumbnail" element={e!.element} mark={markOf(e!)} className="entity-chip__art" />
          {e!.name}<Icon name="arrow" size={12} />
        </Link>
      ))}
    </div>
  );
}
