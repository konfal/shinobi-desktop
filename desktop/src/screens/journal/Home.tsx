import { useState } from 'react';

import { getVisibleEntity } from '@/database/repository';
import type { JournalStore } from '@/features/journal/data/store';
import { previewLine } from '@/features/journal/model/blocks';
import { KIND_LABEL } from '@/features/journal/model/canonical';
import { formatWhen, greeting, plural } from '@/features/journal/model/format';
import { DOC_KIND_LABEL, DOC_STATUS_LABEL, INVESTIGATION_STATUS_LABEL, type Activity } from '@/features/journal/model/types';
import { getSyncEngine, journalIdentity, useJournalQuery } from '@/features/journal/state/journal';
import { useUser } from '@/store/user';

import type { Route } from '../../router/routes';
import { Icon, type IconName } from '../../ui/Icon';
import { Action, Chips, CreateSheet, Empty, go, IconBtn, JournalPage, Notice, Row, Seal, Section, Tag, WithJournal } from './kit';

const VERB: Record<Activity['verb'], string> = {
  saved: 'Saved', annotated: 'Annotated', created: 'Started', updated: 'Edited', completed: 'Completed', published: 'Marked published',
  restored: 'Restored a version of', deleted: 'Removed', converted: 'Converted', imported: 'Imported',
};

/** SHINOBI Journal home (mobile /journal). */
export function JournalHome() {
  return <WithJournal>{(store) => <Home store={store} />}</WithJournal>;
}

function Home({ store }: { store: JournalStore }) {
  const [creating, setCreating] = useState(false);
  const counts = useJournalQuery((s) => s.counts(), [], { references: 0, collections: 0, documents: 0, investigations: 0, attachments: 0, byKind: {} });
  const recent = useJournalQuery((s) => s.recentWork(6), [], []);
  const pinned = useJournalQuery((s) => s.listCollections({ pinned: true }).map((c) => ({ c, n: s.collectionCount(c.id) })), [], []);
  const discoveries = useJournalQuery((s) => s.listReferences({ sort: 'saved' }).slice(0, 6), [], []);
  const drafts = useJournalQuery((s) => s.listDocuments({ statuses: ['draft', 'in_progress'] }).slice(0, 5), [], []);
  const activity = useJournalQuery((s) => s.activity(8), [], []);
  const pending = useJournalQuery((s) => s.pendingCount(), [], 0);
  const progress = useUser((s) => s.progress);
  const bookmarks = useUser((s) => s.saved).filter((r) => !!getVisibleEntity(r, progress) && !store.referenceByKey(r));
  // Sync only ever runs for an account's own Journal file, never the guest's (as on mobile).
  const synced = !!journalIdentity() && getSyncEngine()?.getStatus().state !== 'disabled';
  const isEmpty = counts.references + counts.collections + counts.documents + counts.investigations === 0;

  const importBookmarks = () => {
    store.batch(() => {
      for (const r of bookmarks) {
        const e = getVisibleEntity(r, progress);
        if (e) store.saveReference({ key: r, label: e.name, subtitle: e.tagline });
      }
    });
  };

  const tiles: { label: string; kanji: string; icon: IconName; to: Route; count?: number; caption: string }[] = [
    { label: 'Library', kanji: '蔵', icon: 'bookmark', to: { name: 'journal-library' }, count: counts.references, caption: 'Saved records & notes on them' },
    { label: 'Collections', kanji: '集', icon: 'folder', to: { name: 'journal-collections' }, count: counts.collections, caption: 'Archives by topic' },
    { label: 'Investigations', kanji: '調', icon: 'search', to: { name: 'journal-investigations' }, count: counts.investigations, caption: 'Research workspaces' },
    { label: 'Writing Studio', kanji: '筆', icon: 'note', to: { name: 'journal-studio' }, caption: 'Notes, threads, essays' },
    { label: 'Dispatches', kanji: '便', icon: 'share', to: { name: 'journal-dispatches' }, count: counts.documents, caption: 'Everything you have written' },
  ];

  return (
    <JournalPage label={`Journal · ${greeting()}`} kanji="記録帳" title="Your Journal" wide
      caption="Explore the world. Collect knowledge. Develop ideas. Create something worth sharing."
      right={<>
        <IconBtn icon="search" label="Search the Journal" onPress={() => go({ name: 'journal-search' })} />
        <Action icon="plus" label="Create" primary onPress={() => setCreating(true)} />
      </>}>
      <div className="j-tiles">
        {tiles.map((t) => (
          <button key={t.label} type="button" className="j-tile" onClick={() => go(t.to)} aria-label={`${t.label}${t.count != null ? `, ${t.count}` : ''}. ${t.caption}`}>
            <span className="j-tile__top"><span className="jp-small j-paper">{t.kanji}</span>{t.count != null ? <span className="caption muted">{t.count}</span> : null}</span>
            <span className="subheading">{t.label}</span>
            <span className="caption secondary j-clamp1">{t.caption}</span>
          </button>
        ))}
        <button type="button" className="j-tile j-tile--new" onClick={() => setCreating(true)} aria-label="Create something new">
          <Icon name="plus" size={20} />
          <span className="subheading">New</span>
          <span className="caption secondary">Note, thread, essay, collection…</span>
        </button>
      </div>

      {isEmpty ? (
        <>
          <Empty kanji="記" title="A personal space in the shinobi world"
            body="Save characters, chapters, places and events from anywhere in SHINOBI, gather them into collections, investigate a question, and write threads and essays connected to the records themselves. Everything is kept on this computer and works offline."
            action={{ label: 'Start something', onPress: () => setCreating(true) }} />
          {bookmarks.length ? (
            <div className="j-stack-2 j-center">
              <span className="small secondary">{`You have ${plural(bookmarks.length, 'bookmark')} from browsing. Bring them into your Library?`}</span>
              <Action label={`Import ${plural(bookmarks.length, 'bookmark')}`} icon="bookmark" onPress={importBookmarks} />
            </div>
          ) : null}
        </>
      ) : null}

      <div className="j-columns">
        <div className="j-col">
          {recent.length ? (
            <Section title="Continue working" kanji="続">
              <div className="j-list">
                {recent.map((r) => r.type === 'document' ? (
                  <Row key={r.item.id} title={r.item.title || 'Untitled'} pinned={r.item.pinned} subtitle={previewLine(r.item.content, r.item.kind, 90) || 'Empty so far'}
                    meta={`${DOC_KIND_LABEL[r.item.kind]} · ${DOC_STATUS_LABEL[r.item.status]} · edited ${formatWhen(r.item.updatedAt)}`} onPress={() => go({ name: 'journal-doc', id: r.item.id })} />
                ) : r.type === 'investigation' ? (
                  <Row key={r.item.id} title={r.item.title} pinned={r.item.pinned} subtitle={r.item.question || r.item.description}
                    meta={`Investigation · ${INVESTIGATION_STATUS_LABEL[r.item.status]} · ${formatWhen(r.item.updatedAt)}`} onPress={() => go({ name: 'journal-investigation', id: r.item.id })} />
                ) : (
                  <Row key={r.item.id} title={r.item.title} pinned={r.item.pinned} subtitle={r.item.description} meta={`Collection · ${formatWhen(r.item.updatedAt)}`}
                    onPress={() => go({ name: 'journal-collection', id: r.item.id })} />
                ))}
              </div>
            </Section>
          ) : null}
          {drafts.length ? (
            <Section title="Unfinished scrolls" kanji="稿" action={{ label: 'All', onPress: () => go({ name: 'journal-dispatches' }) }}>
              <div className="j-list">
                {drafts.map((d) => (
                  <Row key={d.id} title={d.title || 'Untitled'} subtitle={`${DOC_KIND_LABEL[d.kind]}${d.kind === 'thread' ? ` · ${plural(d.content.posts.length, 'post')}` : ` · ${plural(d.wordCount, 'word')}`}`}
                    meta={`${DOC_STATUS_LABEL[d.status]} · edited ${formatWhen(d.updatedAt)}`} onPress={() => go({ name: 'journal-doc', id: d.id })} />
                ))}
              </div>
            </Section>
          ) : null}
          <Section title="Quick actions" kanji="速">
            <Chips<'note' | 'thread' | 'essay' | 'more'> options={[{ key: 'note', label: '+ Field Note' }, { key: 'thread', label: '+ Thread' }, { key: 'essay', label: '+ Essay' }, { key: 'more', label: 'More…' }]}
              value={null} onChange={(k) => { if (k === 'more') { setCreating(true); return; } go({ name: 'journal-doc', id: store.createDocument({ kind: k }).id }); }} />
          </Section>
        </div>
        <div className="j-col">
          {pinned.length ? (
            <Section title="Pinned collections" kanji="印">
              <div className="j-pins">
                {pinned.map(({ c, n }) => (
                  <button key={c.id} type="button" className="j-pin" style={{ borderTopColor: c.accent ?? 'var(--c-paper)' }} onClick={() => go({ name: 'journal-collection', id: c.id })} aria-label={`${c.title}, ${plural(n, 'item')}`}>
                    <Seal /><span className="subheading j-clamp2">{c.title}</span><span className="caption muted">{plural(n, 'item')}</span>
                  </button>
                ))}
              </div>
            </Section>
          ) : null}
          {discoveries.length ? (
            <Section title="Recent discoveries" kanji="発見" action={{ label: 'Library', onPress: () => go({ name: 'journal-library' }) }}>
              <div className="j-list">
                {discoveries.map((r) => (
                  <Row key={r.id} title={r.label} subtitle={r.annotation || r.subtitle} meta={`Saved ${formatWhen(r.createdAt)}`} pinned={r.pinned}
                    left={<Tag label={KIND_LABEL[r.key.kind]} tint="var(--c-canon)" />} onPress={() => go({ name: 'journal-reference', id: r.id })} />
                ))}
              </div>
            </Section>
          ) : null}
          {activity.length ? (
            <Section title="Activity" kanji="記">
              <div className="j-activity">
                {activity.map((a) => (
                  <div key={a.id} className="j-activity__row"><span className="caption muted">{formatWhen(a.at)}</span><span className="small secondary">{`${VERB[a.verb]} `}<span className="small j-text">{a.title}</span></span></div>
                ))}
              </div>
            </Section>
          ) : null}
        </div>
      </div>

      <div className="j-stack-3 j-foot">
        <Notice tone="info">
          {synced
            ? `Everything is saved on this computer as you write and works offline. Sync is on: this Journal is also kept in your account and on your other devices.${pending ? ` ${plural(pending, 'change')} waiting to upload.` : ''}`
            : 'Everything is saved on this computer as you write and works offline, and nothing leaves this computer. To keep your Journal in your account and on your other devices, turn on sync in Account. Use Backup to keep a copy elsewhere.'}
        </Notice>
        <div><Action label="Export & backup" icon="share" onPress={() => go({ name: 'journal-backup' })} /></div>
      </div>
      <CreateSheet visible={creating} onClose={() => setCreating(false)} />
    </JournalPage>
  );
}
