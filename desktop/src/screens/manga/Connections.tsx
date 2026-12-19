import type { ChapterEvent } from '@/database/manga/schema';
import { keyOf, relation, sources, verification, type RecordLink } from '@/features/manga/reader/story';
import { openExternal } from '../../platform/external';
import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { chapterRoute } from './kit';
import { Fold, Heading, Plate, Portrait, type PageProps } from './Story';

function More({ nav, id, label, count }: { nav: PageProps['nav']; id: string; label: string; count: number }) {
  const open = nav.expanded.has(id);
  return (
    <button className="cr-inline cr-more" aria-expanded={open} onClick={() => nav.toggle(id)}>
      {open ? 'Show fewer ' + label : 'Show all ' + count + ' ' + label}
      <Icon name={open ? 'up' : 'down'} size={15} />
    </button>
  );
}

function MomentLinks({ events, nav }: { events: ChapterEvent[]; nav: PageProps['nav'] }) {
  return (
    <div className="cr-backlinks">
      {events.map((e) => (
        <button key={e.id} onClick={() => nav.jump(e.id)} title={'Return to ' + e.title}>
          <Icon name="up" size={12} />
          {e.title}
        </button>
      ))}
    </div>
  );
}

export function Explore({ reader, nav }: PageProps) {
  if (!reader.sections.includes('Explore')) return null;
  const entry = (item: RecordLink, line: string) => (
    <Link className="cr-tile" to={recordRoute(item.ref)}>
      <Portrait item={item} reader={reader} wide />
      <div>
        <small>{line}</small>
        <strong>{item.name}</strong>
      </div>
      <Icon name="arrow" size={16} />
    </Link>
  );
  return (
    <section tabIndex={-1} data-section="Explore" data-anchor="Explore" className="cr-section">
      <Heading name="Explore" kanji="縁" />
      {reader.groups.map((group) => (
        <div key={group.group} className="cr-group">
          <h3>
            {group.label} <small>{group.members.length}</small>
          </h3>
          <ul className="cr-roster">
            {group.members
              .slice(0, group.members.length > 10 && !nav.expanded.has(group.group) ? 8 : undefined)
              .map((p, i) => (
                <li key={i}>
                  {p.ref ? (
                    <Link to={recordRoute(p.ref)} aria-label={'Open ' + p.name + ' in the character archive'}>
                      <Portrait reader={reader} item={p} />
                      <strong>{p.name}</strong>
                      <Icon name="arrow" size={15} />
                    </Link>
                  ) : (
                    <strong>{p.name}</strong>
                  )}
                  {p.moments.length > 0 && <MomentLinks events={p.moments} nav={nav} />}
                </li>
              ))}
          </ul>
          {group.members.length > 10 && (
            <More nav={nav} id={group.group} label="characters" count={group.members.length} />
          )}
        </div>
      ))}
      {reader.techniques.length > 0 && (
        <div className="cr-group">
          <h3>Techniques</h3>
          <div className="cr-tiles">
            {reader.techniques.map((t) => (
              <div key={t.ref.id}>
                {entry(t, 'Technique archive')}
                {t.moments.length > 0 && <MomentLinks events={t.moments} nav={nav} />}
              </div>
            ))}
          </div>
        </div>
      )}
      {reader.places.length > 0 && (
        <div className="cr-group">
          <h3>Places</h3>
          <div className="cr-tiles">
            {reader.places.map((place) => (
              <div key={place.ref.id}>
                {entry(place, 'Location archive')}
                <Link className="cr-inline" to={{ name: 'world', focus: place.ref.id }}>
                  <Icon name="pin" size={15} />
                  Show on World Atlas
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
      {reader.affiliations.length > 0 && (
        <div className="cr-group">
          <h3>Clans &amp; organizations</h3>
          <div className="cr-tiles">
            {reader.affiliations.map((g) => (
              <div key={keyOf(g.ref)}>{entry(g, 'Linked to ' + g.members.join(', '))}</div>
            ))}
          </div>
        </div>
      )}
      {reader.battles.length > 0 && (
        <div className="cr-group">
          <h3>Battle Intelligence</h3>
          {reader.battles.map((b) => (
            <Link className="cr-battle" key={b.id} to={{ name: 'battle', id: b.id }}>
              <div>
                {[b.sides.a[0], b.sides.b[0]].map((p, i) =>
                  p?.ref ? (
                    <Portrait key={i} item={p} reader={reader} />
                  ) : (
                    <span className="cr-jp" key={i}>
                      {b.kanji}
                    </span>
                  ),
                )}
              </div>
              <div>
                <small>Battle analysis citing this chapter</small>
                <strong>{b.title}</strong>
              </div>
              <Icon name="arrow" size={17} />
            </Link>
          ))}
        </div>
      )}
      {reader.timeline.length > 0 && (
        <div className="cr-group">
          <h3>Living Timeline</h3>
          {reader.timeline.map((t) => (
            <Link to={recordRoute(t.ref)} key={keyOf(t.ref)} className="cr-inline">
              <Icon name="history" size={17} />
              {t.name}
              <Icon name="arrow" size={14} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function Context({ reader, nav, view }: PageProps) {
  const { ch, connections, related } = reader;
  const c = ch.content;
  if (!reader.sections.includes('Context')) return null;
  return (
    <section tabIndex={-1} data-section="Context" data-anchor="Context" className="cr-section">
      <Heading name="Context" kanji="意" />
      {c && (
        <div className="cr-meaning">
          <h3>Why this chapter matters</h3>
          <Plate name="context" reader={reader} view={view} />
          <p>{c.significance.canon}</p>
          {c.significance.interpretation && (
            <>
              <span className="cr-eyebrow">Editorial reading</span>
              <p>{c.significance.interpretation}</p>
            </>
          )}
        </div>
      )}
      {related.length > 0 && (
        <div className="cr-group">
          <h3>Related chapters</h3>
          {related.slice(0, related.length > 6 && !nav.expanded.has('related') ? 4 : undefined).map((r) => (
            <Link key={r.chapter} to={chapterRoute(r.chapter)} className="cr-related">
              <b>{r.chapter}</b>
              <div>
                <small>{relation[r.kind] ?? r.kind}</small>
                <strong>{r.title}</strong>
                <p>{r.note}</p>
              </div>
              <Icon name="arrow" size={16} />
            </Link>
          ))}
          {related.length > 6 && <More nav={nav} id="related" label="related chapters" count={related.length} />}
        </div>
      )}
      {connections.length > 0 && (
        <div className="cr-group">
          <h3>Connections to this chapter</h3>
          <p className="cr-note">
            These records use Chapter {ch.number} as evidence. A passage can also describe events from other chapters.
          </p>
          {connections.slice(0, connections.length > 8 && !nav.expanded.has('records') ? 6 : undefined).map((g) => (
            <Fold
              className="cr-connection"
              key={keyOf(g.ref)}
              nav={nav}
              id={'cite-' + keyOf(g.ref)}
              title={
                <>
                  <Portrait reader={reader} item={g} />
                  <span>
                    <strong>{g.name}</strong>
                    <small>{g.topics.join(' · ')}</small>
                  </span>
                  <small>
                    {g.references.length} {g.references.length === 1 ? 'citation' : 'citations'}
                  </small>
                </>
              }
            >
              {g.references.map((r) => (
                <div key={r.id}>
                  <span className="cr-eyebrow">
                    {r.where}
                    {r.verification === 'needs-review' ? ' · Needs review' : ''}
                  </span>
                  <p>{r.text}</p>
                </div>
              ))}
              <Link to={recordRoute(g.ref)}>
                Open {g.name} <Icon name="arrow" size={14} />
              </Link>
            </Fold>
          ))}
          {connections.length > 8 && <More nav={nav} id="records" label="records" count={connections.length} />}
        </div>
      )}
      {c && (
        <Fold
          nav={nav}
          id="sources"
          className="cr-sources"
          title={
            <>
              <span>Sources &amp; verification</span>
              <small>{verification(c)}</small>
            </>
          }
        >
          <p>
            {verification(c) === 'Editor verified'
              ? 'Checked by ' + c.provenance.verifiedBy + ' on ' + c.provenance.lastVerifiedAt + '.'
              : 'This breakdown is provisional. An editor still needs to check it against Chapter ' + ch.number + '.'}
          </p>
          {sources(c).map((s, i) => (
            <div key={i}>
              {s.url ? (
                <button className="cr-inline" onClick={() => void openExternal(s.url!)}>
                  {s.name} <Icon name="link" size={14} />
                </button>
              ) : (
                <strong>{s.name}</strong>
              )}
              <small>{s.usedFor}</small>
            </div>
          ))}
        </Fold>
      )}
    </section>
  );
}
