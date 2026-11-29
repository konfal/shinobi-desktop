import { useEffect, useRef } from 'react';

import type { EntityRef } from '@/database/types';
import { useUser } from '@/store/user';

import { Button, LinkButton } from '../../ui/Button';
import { EmptyState } from '../../ui/States';

/** Calls `onEnd` once when the reader scrolls near the end of the page (mobile marks an event or era as read the same way). */
export function useReadAtEnd(onEnd: () => void, enabled: boolean, margin = 300) {
  const cb = useRef(onEnd);
  useEffect(() => { cb.current = onEnd; });
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('.app__content');
    if (!el || !enabled) return;
    const check = () => { if (el.scrollTop + el.clientHeight > el.scrollHeight - margin) cb.current(); };
    el.addEventListener('scroll', check, { passive: true });
    return () => el.removeEventListener('scroll', check);
  }, [enabled, margin]);
}

/** Bookmark (Saved records), shared with the rest of the archive. */
export function RecordActions({ entity }: { entity: EntityRef }) {
  const saved = useUser((s) => s.saved.some((x) => x.kind === entity.kind && x.id === entity.id));
  const toggleSaved = useUser((s) => s.toggleSaved);
  return (
    <div className="row-actions">
      <Button variant={saved ? 'ghost' : 'primary'} icon={saved ? 'bookmarkFilled' : 'bookmark'} aria-pressed={saved} onClick={() => toggleSaved(entity)}>
        {saved ? 'Saved' : 'Save'}
      </Button>
    </div>
  );
}

/** A history record that is beyond the reader's setting, or does not exist — without saying which. */
export function SealedRecord({ exists }: { exists: boolean }) {
  return (
    <div className="page">
      <EmptyState kanji={exists ? '護' : '迷'} title={exists ? 'Sealed at your spoiler setting' : 'This record isn’t in the archive'}
        action={<div className="row-actions">
          <LinkButton to={{ name: 'timeline' }} variant="ghost" icon="back">The Living Timeline</LinkButton>
          {exists ? <LinkButton to={{ name: 'settings' }} variant="quiet" icon="lock">Spoiler protection</LinkButton> : null}
        </div>}>
        {exists ? 'It opens once you have read far enough.' : 'It may have been renamed or removed.'}
      </EmptyState>
    </div>
  );
}
