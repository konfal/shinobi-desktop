import { useMemo, useState } from 'react';

import { backupSchema, type JournalStore } from '@/features/journal/data/store';
import { KIND_LABEL, liveLabel } from '@/features/journal/model/canonical';
import { exportHtml, exportInvestigation, exportMarkdown, exportPlainText, exportThread, type ExportContext, type ExportManifest } from '@/features/journal/model/export';
import { fileSlug, plural } from '@/features/journal/model/format';
import { PLATFORMS } from '@/features/journal/model/platforms';
import type { JournalAttachment } from '@/features/journal/model/types';
import { useJournalQuery } from '@/features/journal/state/journal';
import { useUser } from '@/store/user';

import { Action, AttachmentThumb, Chips, Empty, JournalPage, Notice, Row, Section, useConfirm, WithJournal } from './kit';
import { attachmentBase64, attachmentDataUri, chooseTextFile, downloadFile, printHtml, restoreBackupFiles, saveAttachmentFile } from './media';

/**
 * Export and backup (mobile /journal/export/[id] and /journal/backup).
 * The phone's share sheet becomes the clipboard and Save-as files; PDF is made
 * through the system print dialog (Save as PDF).
 */
function useExportContext(store: JournalStore): ExportContext {
  const progress = useUser((s) => s.progress);
  return useMemo(() => ({
    attachment: (id) => store.getAttachment(id),
    refLabel: (k) => liveLabel(k, progress),
    kindLabel: (k) => KIND_LABEL[k],
    imageName: (a) => `${a.id.slice(0, 8)}.${a.mime.split('/')[1] ?? 'jpg'}`,
  }), [store, progress]);
}

const imageName = (a: JournalAttachment) => `${a.id.slice(0, 8)}.${a.mime.split('/')[1] ?? 'jpg'}`;

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

function Manifest({ m }: { m: ExportManifest }) {
  return (
    <Notice tone={m.warnings.length ? 'warn' : 'ok'}>
      <span className="j-pre">{[
        `${m.format}: ${m.posts != null ? `${plural(m.posts, 'post')}, ` : ''}${plural(m.words, 'word')}`,
        `${plural(m.images.included, 'image')}${m.images.included ? ' (exported separately — text formats cannot carry images)' : ''}${m.images.missing ? `, ${m.images.missing} missing` : ''}`,
        `${plural(m.references.total, 'canonical reference')}${m.references.unavailable ? `, ${m.references.unavailable} no longer in the archive` : ''}`,
        ...m.warnings,
      ].join('\n')}</span>
    </Notice>
  );
}

export function JournalExport({ id, type }: { id: string; type?: string }) {
  return <WithJournal>{(store) => (type === 'investigation' ? <InvestigationExport key={id} store={store} id={id} /> : <DocumentExport key={id} store={store} id={id} />)}</WithJournal>;
}

function DocumentExport({ store, id }: { store: JournalStore; id: string }) {
  const doc = useJournalQuery((s) => s.getDocument(id), [id], undefined);
  const ctx = useExportContext(store);
  const [numbered, setNumbered] = useState(true);
  const [platform, setPlatform] = useState(doc?.platform ?? 'x');
  const [msg, setMsg] = useState<string | null>(null);
  if (!doc) return <JournalPage label="Export" title="Not found"><Empty kanji="無" title="Document not found" body="" /></JournalPage>;

  const copy = async (text: string, what: string) => setMsg((await copyText(text)) ? `${what} copied.` : 'The clipboard is not available.');
  const saveImage = async (a: JournalAttachment) => setMsg((await saveAttachmentFile(a, imageName(a))) ? 'Image saved.' : 'This image file is missing.');
  const saveText = (text: string, ext: 'md' | 'txt' | 'html', mime: string) => { downloadFile(`${fileSlug(doc.title)}.${ext}`, text, mime); setMsg(`${ext.toUpperCase()} file saved.`); };
  const html = async () => {
    const atts = new Map<string, string | null>();
    for (const aId of [...doc.content.posts.flatMap((p) => p.attachments), ...doc.content.blocks.filter((b) => b.attachmentId).map((b) => b.attachmentId!)]) {
      const a = store.getAttachment(aId);
      atts.set(aId, a ? await attachmentDataUri(a) : null);
    }
    return exportHtml(doc, ctx, (a) => atts.get(a.id) ?? null);
  };
  const pdf = async () => {
    try {
      const { html: page, manifest } = await html();
      await printHtml(page);
      setMsg(`Sent to the print dialog — choose “Save as PDF”.${manifest.warnings.length ? ` ${manifest.warnings.join(' ')}` : ''}`);
    } catch (e) { setMsg(`The PDF could not be made: ${e instanceof Error ? e.message : String(e)}`); }
  };
  const htmlFile = async () => { const { html: page } = await html(); saveText(page, 'html', 'text/html;charset=utf-8'); };

  if (doc.kind === 'thread') {
    const t = exportThread(doc, ctx, { numbered, platformId: platform });
    return (
      <JournalPage label="Export · Thread" kanji="出" title={doc.title || 'Untitled thread'} caption="Copy posts in order and attach the images yourself. SHINOBI does not post to any platform." wide>
        <Chips options={PLATFORMS.map((p) => ({ key: p.id, label: p.short }))} value={platform} onChange={setPlatform} />
        <label className="j-switch"><span className="bodyStrong">Number the posts (1/n)</span><input type="checkbox" role="switch" checked={numbered} onChange={(e) => setNumbered(e.target.checked)} /></label>
        <Manifest m={t.manifest} />
        {msg ? <Notice tone="ok">{msg}</Notice> : null}
        <div className="j-actions">
          <Action label="Copy whole thread" icon="copy" primary onPress={() => { void copy(t.full, 'The whole thread'); }} />
          <Action label="Text file" icon="share" onPress={() => saveText(t.full, 'txt', 'text/plain;charset=utf-8')} />
          <Action label="Markdown" icon="share" onPress={() => saveText(exportMarkdown(doc, ctx).text, 'md', 'text/markdown;charset=utf-8')} />
          <Action label="PDF" icon="share" onPress={() => { void pdf(); }} />
        </div>
        <Section title="Posts in order">
          <div className="j-list">
            {t.posts.map((p, i) => (
              <div key={i} className="j-work">
                <span className="label muted">{`Post ${i + 1}`}</span>
                <p className="body j-pre j-select">{p.text}</p>
                {p.images.length ? (
                  <div className="j-thumbs">
                    {p.images.map((a) => (
                      <div key={a.id} className="j-stack-1">
                        <AttachmentThumb id={a.id} size={84} />
                        <Action label="Save" onPress={() => { void saveImage(a); }} />
                        {a.alt ? <Action label="Copy alt" onPress={() => { void copy(a.alt, 'Alt text'); }} /> : null}
                      </div>
                    ))}
                  </div>
                ) : null}
                <div><Action label="Copy post" icon="copy" onPress={() => { void copy(p.text, `Post ${i + 1}`); }} /></div>
              </div>
            ))}
          </div>
        </Section>
      </JournalPage>
    );
  }

  const md = exportMarkdown(doc, ctx);
  const images = [...new Set(doc.content.blocks.filter((b) => b.type === 'image' && b.attachmentId).map((b) => b.attachmentId!))].map((x) => store.getAttachment(x)).filter((a): a is JournalAttachment => !!a);
  return (
    <JournalPage label={`Export · ${doc.kind === 'essay' ? 'Essay' : 'Field Note'}`} kanji="出" title={doc.title || 'Untitled'}>
      <Manifest m={md.manifest} />
      {msg ? <Notice tone="ok">{msg}</Notice> : null}
      <div className="j-actions">
        <Action label="Copy clean text" icon="copy" primary onPress={() => { void copy(exportPlainText(doc, ctx), 'Text'); }} />
        <Action label="Copy Markdown" icon="copy" onPress={() => { void copy(md.text, 'Markdown'); }} />
        <Action label="Markdown file" icon="share" onPress={() => saveText(md.text, 'md', 'text/markdown;charset=utf-8')} />
        <Action label="PDF (with images)" icon="share" onPress={() => { void pdf(); }} />
        <Action label="HTML file (with images)" icon="share" onPress={() => { void htmlFile(); }} />
      </div>
      {images.length ? (
        <Section title={`Images · ${images.length}`}>
          <div className="j-list">{images.map((a) => <Row key={a.id} title={a.caption || 'Image'} subtitle={a.alt || 'No description'} left={<AttachmentThumb id={a.id} size={48} />} right={<Action label="Save" onPress={() => { void saveImage(a); }} />} />)}</div>
        </Section>
      ) : null}
    </JournalPage>
  );
}

function InvestigationExport({ store, id }: { store: JournalStore; id: string }) {
  const inv = useJournalQuery((s) => s.getInvestigation(id), [id], undefined);
  const items = useJournalQuery((s) => s.investigationItems(id), [id], []);
  const ctx = useExportContext(store);
  const [msg, setMsg] = useState<string | null>(null);
  if (!inv) return <JournalPage label="Export" title="Not found"><Empty kanji="無" title="Investigation not found" body="" /></JournalPage>;
  const out = exportInvestigation(inv, items, { ...ctx, documentTitle: (d) => store.getDocument(d)?.title || null });
  const images = items.filter((i) => i.kind === 'image' && i.target).map((i) => store.getAttachment(i.target!)).filter((a): a is JournalAttachment => !!a);
  return (
    <JournalPage label="Export · Investigation" kanji="出" title={inv.title} caption="A summary with the research question, references, notes, images and your working area — provenance labels included.">
      <Manifest m={out.manifest} />
      {msg ? <Notice tone="ok">{msg}</Notice> : null}
      <div className="j-actions">
        <Action label="Copy summary" icon="copy" primary onPress={() => { void copyText(out.text).then((ok) => setMsg(ok ? 'Summary copied.' : 'The clipboard is not available.')); }} />
        <Action label="Markdown file" icon="share" onPress={() => { downloadFile(`${fileSlug(inv.title)}.md`, out.text, 'text/markdown;charset=utf-8'); setMsg('Markdown file saved.'); }} />
      </div>
      {images.length ? (
        <Section title={`Image manifest · ${images.length}`}>
          <div className="j-list">
            {images.map((a) => <Row key={a.id} title={`images/${imageName(a)}`} subtitle={a.caption || a.alt || undefined} left={<AttachmentThumb id={a.id} size={44} />}
              right={<Action label="Save" onPress={() => { void saveAttachmentFile(a, imageName(a)).then((ok) => setMsg(ok ? 'Image saved.' : 'Missing file')); }} />} />)}
          </div>
        </Section>
      ) : null}
      <Section title="Preview"><pre className="small secondary j-pre j-select">{out.text}</pre></Section>
    </JournalPage>
  );
}

/** Backup and restore (mobile /journal/backup). */
export function JournalBackup() {
  return <WithJournal>{(store) => <Backup store={store} />}</WithJournal>;
}

function Backup({ store }: { store: JournalStore }) {
  const counts = useJournalQuery((s) => s.counts(), [], { references: 0, collections: 0, documents: 0, investigations: 0, attachments: 0, byKind: {} });
  const [msg, setMsg] = useState<{ tone: 'ok' | 'warn' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const { ask, dialog } = useConfirm();

  const exportBackup = async (withImages: boolean) => {
    setBusy(true);
    try {
      const backup = store.exportBackup();
      let missing = 0;
      if (withImages) {
        const files: Record<string, string> = {};
        for (const a of store.listAttachments()) {
          if (a.source !== 'device') continue;
          const b64 = await attachmentBase64(a);
          if (b64) files[a.id] = b64; else missing += 1;
        }
        backup.files = files;
      }
      downloadFile(`shinobi-journal-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backup), 'application/json');
      setMsg({
        tone: missing ? 'warn' : 'ok',
        text: `Backup created: every reference, collection, note, dispatch, investigation and version, with their ids and links.${withImages ? ` ${plural(Object.keys(backup.files ?? {}).length, 'image')} included.` : ' Images not included (choose “with images” to include them).'}${missing ? ` ${missing} image files were missing and are not in the backup.` : ''} SHINOBI artwork is referenced, not copied.`,
      });
    } catch (e) {
      setMsg({ tone: 'error', text: `Backup failed: ${e instanceof Error ? e.message : String(e)}` });
    } finally { setBusy(false); }
  };

  const restore = async (mode: 'merge' | 'replace') => {
    try {
      const file = await chooseTextFile();
      if (!file) return;
      const parsed = backupSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) { setMsg({ tone: 'error', text: 'That file is not a SHINOBI Journal backup.' }); return; }
      const run = async () => {
        const res = store.importBackup(parsed.data, mode);
        let restored = 0;
        if (parsed.data.files) {
          const atts = (parsed.data.tables.j_attachments ?? []).map((a) => ({ id: String(a.id), uri: String(a.uri), mime: String(a.mime) }));
          const { written, remap } = await restoreBackupFiles(parsed.data.files, atts);
          for (const [aid, r] of Object.entries(remap)) store.relinkAttachmentFile(aid, r.uri, r.thumbUri);
          restored = written;
        }
        setMsg({ tone: 'ok', text: `Restored: ${res.added} added, ${res.updated} updated, ${res.skipped} already up to date.${restored ? ` ${plural(restored, 'image')} restored.` : ''}` });
      };
      if (mode === 'replace') ask('Replace your Journal?', 'Everything currently in the Journal is replaced by the backup. Export a backup of the current Journal first if you may need it.', 'Replace', () => { void run(); });
      else await run();
    } catch (e) {
      setMsg({ tone: 'error', text: `Restore failed: ${e instanceof Error ? e.message : String(e)}` });
    }
  };

  return (
    <JournalPage label="Journal · Backup" kanji="控" title="Export & backup"
      caption={`${plural(counts.references, 'reference')}, ${plural(counts.collections, 'collection')}, ${plural(counts.documents, 'document')}, ${plural(counts.investigations, 'investigation')}, ${plural(counts.attachments, 'image')}.`}>
      {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
      <Section title="Back up">
        <div className="j-list">
          <Row title="Backup — data only" subtitle="A small JSON file: everything you wrote, saved and organised, with ids and links intact." right={<Action label="Export" disabled={busy} onPress={() => { void exportBackup(false); }} />} />
          <Row title="Backup — with images" subtitle="Larger: also embeds your pictures (base64) so the backup is complete." right={<Action label="Export" disabled={busy} onPress={() => { void exportBackup(true); }} />} />
        </div>
      </Section>
      <Section title="Restore">
        <div className="j-list">
          <Row title="Merge a backup" subtitle="Adds what is missing; keeps the newer copy of anything in both." right={<Action label="Choose file" onPress={() => { void restore('merge'); }} />} />
          <Row title="Replace with a backup" subtitle="Makes the Journal exactly the backup. Asks first." right={<Action label="Choose file" danger onPress={() => { void restore('replace'); }} />} />
        </div>
      </Section>
      <Notice tone="info">The Journal lives on this computer. Cloud sync is built but needs a sign-in SHINOBI does not have yet, so a backup file is the way to keep a copy elsewhere or move between devices — backups from the phone app restore here, and the other way round.</Notice>
      {dialog}
    </JournalPage>
  );
}
