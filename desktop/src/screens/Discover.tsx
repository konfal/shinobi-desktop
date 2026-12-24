import { CATEGORIES, childrenOf, experiences, featuresIn, getCategory, type CategoryId, type Feature } from '@/features/directory/registry';


import { useDesktopDiscovery } from '../app/discoveryStore';
import { elementStyle } from '../design/theme';
import { desktopFeatures, desktopRouteFor } from '../lib/features';
import { Link } from '../router/router';
import { Chip, EditorialLabel, SectionHeader } from '../ui/Editorial';
import { Icon } from '../ui/Icon';

/**
 * Every SHINOBI experience, from the shared feature registry. Each card says
 * honestly where it lives today: on the desktop (and opens), or in SHINOBI on
 * mobile while its desktop version is built. Nothing here is a dead control.
 */
export function DiscoverScreen({ category }: { category?: CategoryId }) {
  const shown = category ? [getCategory(category)] : CATEGORIES;
  const total = experiences().length;
  const onDesk = desktopFeatures().length;
  return (
    <div className="page">
      <header className="page-head">
        <EditorialLabel>Discover · 発見</EditorialLabel>
        <h1 className="title">Everything in SHINOBI</h1>
        <p className="body secondary page-head__lead">
          {`${total} experiences built around one spoiler-safe archive. ${onDesk} are already on the desktop; the others are in SHINOBI on your phone and are being brought to the desktop one by one.`}
        </p>
        <nav className="tabs" aria-label="Areas">
          <Link to={{ name: 'discover' }} className="tab" aria-current={!category ? 'page' : undefined}>All</Link>
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={{ name: 'discover', category: c.id }} className="tab" aria-current={category === c.id ? 'page' : undefined}>
              <span className="jp-small" aria-hidden="true">{c.kanji}</span>{c.title}
            </Link>
          ))}
        </nav>
      </header>

      {shown.map((c, i) => (
        <section key={c.id} className="discover-section" style={elementStyle(c.element)} aria-labelledby={`cat-${c.id}`}>
          <SectionHeader index={String(i + 1).padStart(2, '0')} kanji={c.kanji} title={c.title} caption={c.purpose} id={`cat-${c.id}`} />
          <div className="feature-grid">
            {featuresIn(c.id).map((f) => <FeatureCard key={f.id} feature={f} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function FeatureCard({ feature: f }: { feature: Feature }) {
  const opened = useDesktopDiscovery((s) => s.opened.includes(f.id));
  const to = desktopRouteFor(f);
  const children = childrenOf(f.id);
  const body = (
    <>
      <div className="feature-card__top">
        <span className="feature-card__kanji" aria-hidden="true">{f.kanji}</span>
        <div className="feature-card__badges">
          {f.status === 'partial' ? <Chip tone="estimate">In progress</Chip> : null}
          {to ? (opened ? <Chip tone="accent">On desktop</Chip> : <Chip tone="accent">New on desktop</Chip>) : <Chip>On mobile</Chip>}
        </div>
      </div>
      <h3 className="subheading">{f.name}</h3>
      <p className="small accent-2">{f.tagline}</p>
      <p className="small secondary feature-card__desc">{f.description}</p>
      {f.statusNote ? <p className="caption muted">{f.statusNote}</p> : null}
      {children.length ? (
        <ul className="feature-card__children" aria-label={`Inside ${f.name}`}>
          {children.map((ch) => <li key={ch.id} className="caption secondary">{ch.name}</li>)}
        </ul>
      ) : null}
      <span className="feature-card__foot caption">
        {to ? <>Open <Icon name="arrow" size={14} /></> : 'Coming to desktop — open it in SHINOBI on your phone'}
      </span>
    </>
  );
  return to ? (
    <Link to={to} className="feature-card" style={elementStyle(f.element)} data-desktop="true">{body}</Link>
  ) : (
    <article className="feature-card" style={elementStyle(f.element)} data-desktop="false">{body}</article>
  );
}
