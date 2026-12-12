import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { describeBorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';
import { describeProgress } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';
import { borutoAccess } from '@/universe/access';

import { navigate } from '../../router/router';
import { Button } from '../../ui/Button';
import { StarField } from '../ui/Celestial';
import { switchUniverse } from '../universe';

/**
 * The one place the desktop enforces the narrative dependency
 * (universe/access): Boruto opens only while Naruto spoiler protection is
 * off. Every way in (selector, switcher, links, typed URLs) renders through
 * here. Nothing is changed for the reader: the gate explains and lets them
 * decide, exactly as the phone's NarutoDependencyGate does.
 *
 * Once Boruto has been drawn in this window it stays mounted: if protection
 * comes back on, the page is hidden (inert, not destroyed) under a "paused"
 * gate, so the reader's place survives.
 */
/**
 * Whether Boruto has been open in this window's session. On the phone the
 * Naruto settings open over a still-mounted Boruto, so protection coming back
 * on is seen as "paused". On the desktop the Naruto settings replace the page,
 * so the gate also remembers, for the session, that Boruto was open: coming
 * back then shows "paused", not the first-entry "closed".
 */
let enteredThisSession = false;

export function BorutoGate({ children }: { children: ReactNode }) {
  const access = borutoAccess(useUser((s) => s.progress));
  if (access.open) enteredThisSession = true;
  // Kept while this gate stays mounted (across Boruto pages): the page itself survives a pause.
  const [opened, setOpened] = useState(access.open);
  if (access.open && !opened) setOpened(true);
  const hidden = opened && !access.open;

  // The page stays mounted while paused (display: none keeps its state); its scroll position is kept too.
  const scroll = useRef(0);
  useLayoutEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    if (hidden) return () => undefined;
    main.scrollTop = scroll.current;
    return () => { scroll.current = main.scrollTop; };
  }, [hidden]);

  if (!access.open && !opened) return <DependencyGate paused={enteredThisSession} />;
  return (
    <>
      <div className="b-root" inert={hidden || undefined} aria-hidden={hidden || undefined}>{children}</div>
      {hidden ? <DependencyGate paused /> : null}
    </>
  );
}

function DependencyGate({ paused }: { paused: boolean }) {
  const naruto = useUser((s) => s.progress);
  const setProtection = useUser((s) => s.setProtection);
  const boruto = useBoruto((s) => s.spoilers);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);

  return (
    <section className="b-gate" data-paused={paused || undefined} aria-labelledby="b-gate-title">
      <StarField className="b-gate__sky" density={0.00012} />
      <div className="b-gate__body">
        <span className="b-gate__kanji" aria-hidden="true">渦</span>
        <span className="b-mono b-accent">Boruto universe · {paused ? 'paused' : 'closed'}</span>
        <h1 className="b-title" id="b-gate-title" tabIndex={-1} ref={heading}>
          {paused ? 'Naruto spoiler protection is back on' : 'Boruto begins after Naruto ends'}
        </h1>
        <p className="b-body b-ice">
          {paused
            ? 'Boruto openly shows how Naruto ends, so it is hidden while Naruto spoiler protection is on. Nothing has been lost: your Boruto progress and the exact screen you left are kept.'
            : 'Boruto openly reveals how Naruto ends: who survives, who becomes Hokage, who marries whom. To enter, Naruto spoiler protection must be off.'}
        </p>
        <div className="b-panel b-gate__state">
          <div><span className="b-mono-sm b-faint">Naruto spoiler protection</span><p className="b-strong">On · {describeProgress(naruto)}</p></div>
          <div><span className="b-mono-sm b-faint">Boruto spoiler protection</span><p className="b-strong">{describeBorutoProgress(boruto)}</p></div>
          <p className="b-small b-muted">
            Turning Naruto protection off only lets spoilers show. Your Naruto position is kept (turn protection on again to return to it) and nothing is marked as read. Boruto keeps its own settings.
          </p>
        </div>
        <div className="b-gate__actions">
          <Button icon="arrow" onClick={() => setProtection(false)} aria-describedby="b-gate-hint">
            {paused ? 'Turn Naruto protection off and continue' : 'Turn Naruto protection off and enter'}
          </Button>
          <span id="b-gate-hint" hidden>Shows Naruto spoilers everywhere in the app; your reading position is kept</span>
          <Button variant="ghost" iconAfter="arrow" onClick={() => navigate({ name: 'settings' })}>Naruto spoiler settings</Button>
          <Button variant="quiet" icon="back" onClick={() => switchUniverse('naruto')}>Go to the Naruto universe</Button>
        </div>
      </div>
    </section>
  );
}
