import { useMemo, type ReactNode } from 'react';

import { content, useContentVersion } from '@/database/contentStore';
import type { Claim } from '@/database/content/mysteries';
import { getVisibleEntity } from '@/database/repository';
import { elements } from '@/design-system/tokens';
import { viewMysteries } from '@/features/mysteries/mysteries';
import { useUser } from '@/store/user';

import { elementStyle } from '../design/theme';
import { Link } from '../router/router';
import { recordRoute } from '../router/routes';
import { Art } from '../ui/Art';
import { LinkButton } from '../ui/Button';
import { EditorialLabel } from '../ui/Editorial';
import { Icon } from '../ui/Icon';
import { EmptyState } from '../ui/States';

const KIND = {
  established: { label: 'Established in the story', tone: 'canon' },
  open: { label: 'Unresolved', tone: 'estimate' },
  theories: { label: 'Fan theory or interpretation — not canon', tone: 'speculation' },
} as const;

function useMysteries() {
  const version = useContentVersion();
  const progress = useUser((s) => s.progress);
  return useMemo(() => viewMysteries(content().snapshot, progress), [progress, version]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Mystery Archives index (mobile MysteriesScreen): every open file with its counts. */
export function MysteriesScreen() {
  const views = useMysteries();
  return (
    <div className="page">
      <header className="page-head">
        <EditorialLabel>Mystery Archives · 秘録</EditorialLabel>
        <h1 className="title">Open files</h1>
        <p className="body secondary page-head__lead">Each file keeps three things apart: what the story establishes, what it leaves open, and what fans have theorised.</p>
      </header>
      {views.length ? (
        <div className="file-grid">
          {views.map((v) => (
            <Link key={v.mystery.id} to={{ name: 'mystery', id: v.mystery.id }} className="file-card" style={elementStyle(v.mystery.element)}>
              <span className="file-card__kanji" aria-hidden="true">{v.mystery.kanji}</span>
              <span className="file-card__text">
                <span className="subheading">{v.mystery.title}</span>
                <span className="caption muted">{`${v.established.length} established · ${v.open.length} open · ${v.theories.length} theories${v.hidden ? ` · ${v.hidden} sealed` : ''}`}</span>
              </span>
              <Icon name="arrow" size={16} />
            </Link>
          ))}
        </div>
      ) : <EmptyState kanji="秘" title="No files are open at your spoiler setting yet" />}
    </div>
  );
}

/** One mystery file (mobile MysteryScreen): context, then the three kinds of claim kept apart, then related records. */
export function MysteryScreen({ id }: { id: string }) {
  const progress = useUser((s) => s.progress);
  const v = useMysteries().find((x) => x.mystery.id === id);
  if (!v) {
    return <div className="page"><EmptyState kanji="封" title="This file is sealed at your spoiler setting" action={<LinkButton to={{ name: 'mysteries' }} variant="ghost">All files</LinkButton>} /></div>;
  }
  const related = v.related.map((r) => ({ r, e: getVisibleEntity(r, progress) })).filter((x) => !!x.e);
  return (
    <article className="page mystery" style={elementStyle(v.mystery.element)}>
      <div className="mystery__banner">
        <Art entity={v.mystery.anchor[0]!} placement="banner" element={v.mystery.element} mark={v.mystery.kanji} eager credit className="mystery__art" />
        <div className="hero__veil" aria-hidden="true" />
      </div>
      <header className="page-head">
        <EditorialLabel accent={elements[v.mystery.element].secondary}>Mystery Archives</EditorialLabel>
        <h1 className="title">{v.mystery.title}</h1>
        {v.context.map((c) => <p key={c.text} className="body secondary page-head__lead">{c.text}</p>)}
      </header>
      <div className="mystery__columns">
        <ClaimBlock kind="established" items={v.established} />
        <ClaimBlock kind="open" items={v.open} />
        <ClaimBlock kind="theories" items={v.theories} />
      </div>
      {v.hidden ? <p className="caption muted">{`${v.hidden} more line${v.hidden > 1 ? 's' : ''} sealed until you read further.`}</p> : null}
      {related.length ? (
        <Block title="In the archive">
          <div className="chips">{related.map(({ r, e }) => <Link key={`${r.kind}:${r.id}`} to={recordRoute(r)} className="entity-chip">{e!.name}</Link>)}</div>
        </Block>
      ) : null}
    </article>
  );
}

function ClaimBlock({ kind, items }: { kind: keyof typeof KIND; items: Claim[] }) {
  if (!items.length) return null;
  const m = KIND[kind];
  return (
    <Block title={m.label} tone={m.tone}>
      {items.map((c) => (
        <div key={c.text} className="claim" data-tone={m.tone}>
          <p className="body">{c.text}</p>
          {c.cites?.length ? <p className="caption muted">{c.cites.map((x) => (x.chapter ? `Ch. ${x.chapter}${x.chapterTitle ? ` · ${x.chapterTitle}` : ''}` : x.work ?? '')).join(' · ')}</p> : null}
        </div>
      ))}
    </Block>
  );
}

function Block({ title, tone, children }: { title: string; tone?: string; children: ReactNode }) {
  return <section className="claim-block"><span className="label" data-tone={tone}>{title}</span>{children}</section>;
}
