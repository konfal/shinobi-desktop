import { forwardRef, memo, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import { blankBlock, insertBlock, joinWithPrevious, listNumbers, moveBlock, removeBlock, setBlockType, splitBlock, updateBlock } from '@/features/journal/model/blocks';
import { wrapSelection } from '@/features/journal/model/inline';
import type { Block, BlockType, RefLink } from '@/features/journal/model/types';

import { Icon } from '../../ui/Icon';
import { AttachmentThumb, RefCard, TextButton } from './kit';

export interface BlockRequests {
  pickImages: (afterId: string | null) => void;
  pickReference: (afterId: string | null) => void;
  editAttachment: (blockId: string, attachmentId: string) => void;
  annotate: (blockId: string, ref: RefLink) => void;
}

export interface BlockEditorHandle { scrollTo: (id: string, focus?: boolean) => void; focused: () => string | null }

const TYPE_CHOICES: { type: BlockType; label: string; a11y: string; keys: string }[] = [
  { type: 'paragraph', label: '¶', a11y: 'Paragraph', keys: 'Ctrl+Alt+0' },
  { type: 'heading', label: 'H1', a11y: 'Heading', keys: 'Ctrl+Alt+1' },
  { type: 'subheading', label: 'H2', a11y: 'Subheading', keys: 'Ctrl+Alt+2' },
  { type: 'bullet', label: '•', a11y: 'Bulleted list', keys: 'Ctrl+Shift+8' },
  { type: 'numbered', label: '1.', a11y: 'Numbered list', keys: 'Ctrl+Shift+7' },
  { type: 'check', label: '☐', a11y: 'Checklist', keys: 'Ctrl+Shift+9' },
  { type: 'quote', label: '❝', a11y: 'Quote', keys: 'Ctrl+Shift+.' },
];
const SHORTCUT_TYPE: Record<string, BlockType> = { 'alt+0': 'paragraph', 'alt+1': 'heading', 'alt+2': 'subheading', 'shift+8': 'bullet', 'shift+7': 'numbered', 'shift+9': 'check', 'shift+.': 'quote', 'shift+>': 'quote' };

/** Grows a textarea to its content (with a CSS `field-sizing` fast path). */
function autosize(el: HTMLTextAreaElement | null) {
  if (!el || CSS.supports?.('field-sizing', 'content')) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * Notes and essays as blocks (desktop port of features/journal/editor/BlockEditor).
 * Enter starts a new block (lists continue; an empty item ends the list),
 * Backspace at the start joins with the block above, ↑/↓ at the edges move
 * between blocks, Alt+Shift+↑/↓ moves a block, Ctrl+B / Ctrl+I / Ctrl+K format.
 */
export const BlockEditor = forwardRef<BlockEditorHandle, {
  blocks: Block[]; onChange: (blocks: Block[], key?: string | null) => void; req: BlockRequests; minimal?: boolean; onPasteImages?: (files: File[], afterId: string | null) => void;
}>(function BlockEditor({ blocks, onChange, req, minimal, onPasteImages }, ref) {
  const [focused, setFocused] = useState<string | null>(null);
  const inputs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const rows = useRef<Record<string, HTMLDivElement | null>>({});
  const latest = useRef(blocks);
  useLayoutEffect(() => { latest.current = blocks; }, [blocks]);

  // Focus moves in the same commit as the edit that caused it, so fast typing never lands in the old block.
  const pending = useRef<{ id: string; cursor?: number } | null>(null);
  const applyFocus = useCallback(() => {
    const p = pending.current;
    if (!p) return;
    const input = inputs.current[p.id];
    if (!input) return;
    pending.current = null;
    input.focus({ preventScroll: true });
    const at = p.cursor ?? input.value.length;
    input.setSelectionRange(at, at);
    rows.current[p.id]?.scrollIntoView({ block: 'nearest' });
  }, []);
  useLayoutEffect(applyFocus);
  const focus = useCallback((id: string, cursor?: number) => {
    pending.current = { id, cursor };
    setFocused(id);
    applyFocus();
  }, [applyFocus]);

  useImperativeHandle(ref, () => ({
    scrollTo: (id, f = false) => { if (f) focus(id); else rows.current[id]?.scrollIntoView({ block: 'center', behavior: 'smooth' }); },
    focused: () => focused,
  }), [focus, focused]);

  const onText = useCallback((id: string, text: string) => {
    const b = latest.current.find((x) => x.id === id);
    if (!b) return;
    // Pasted text with line breaks becomes one block per paragraph (quotes keep their lines).
    if (text.includes('\n') && b.type !== 'quote') {
      const lines = text.split(/\n+/);
      const listType = b.type === 'bullet' || b.type === 'numbered' || b.type === 'check' ? b.type : 'paragraph';
      const extra = lines.slice(1).map((l) => blankBlock(listType, l));
      const i = latest.current.findIndex((x) => x.id === id);
      onChange([...latest.current.slice(0, i), { ...b, text: lines[0]! }, ...extra, ...latest.current.slice(i + 1)]);
      const last = extra[extra.length - 1];
      if (last) focus(last.id, last.text.length);
      return;
    }
    onChange(updateBlock(latest.current, id, { text }), `block:${id}`);
  }, [onChange, focus]);

  const format = useCallback((id: string, mark: 'bold' | 'italic' | 'link') => {
    const b = latest.current.find((x) => x.id === id);
    const el = inputs.current[id];
    if (!b || !el) return;
    const r = wrapSelection(b.text, el.selectionStart, el.selectionEnd, mark);
    onChange(updateBlock(latest.current, id, { text: r.text }));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(r.selection.start, r.selection.end); });
  }, [onChange]);

  const onKey = useCallback((id: string, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const b = latest.current.find((x) => x.id === id);
    if (!b) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.altKey && !e.shiftKey && ['b', 'i', 'k'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      format(id, e.key.toLowerCase() === 'b' ? 'bold' : e.key.toLowerCase() === 'i' ? 'italic' : 'link');
      return;
    }
    if (mod && (e.altKey || e.shiftKey)) {
      const t = SHORTCUT_TYPE[`${e.altKey ? 'alt' : 'shift'}+${e.key}`] ?? SHORTCUT_TYPE[`${e.altKey ? 'alt' : 'shift'}+${e.code.replace(/^(Digit|Numpad)/, '')}`];
      if (t) { e.preventDefault(); onChange(setBlockType(latest.current, id, t)); return; }
    }
    if (e.altKey && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      onChange(moveBlock(latest.current, id, e.key === 'ArrowUp' ? -1 : 1));
      requestAnimationFrame(() => el.focus());
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !mod && b.type !== 'quote') {
      e.preventDefault();
      const r = splitBlock(latest.current, id, el.selectionStart);
      onChange(r.blocks);
      focus(r.focus, 0);
      return;
    }
    if (e.key === 'Backspace' && el.selectionStart === 0 && el.selectionEnd === 0) {
      const r = joinWithPrevious(latest.current, id);
      if (r.blocks === latest.current) return;
      e.preventDefault();
      onChange(r.blocks);
      focus(r.focus, r.cursor);
      return;
    }
    const i = latest.current.findIndex((x) => x.id === id);
    const textOf = (j: number) => latest.current[j];
    if (e.key === 'ArrowUp' && el.selectionStart === 0 && el.selectionEnd === 0) {
      for (let j = i - 1; j >= 0; j--) if (inputs.current[textOf(j)!.id]) { e.preventDefault(); focus(textOf(j)!.id); return; }
    }
    if (e.key === 'ArrowDown' && el.selectionStart === el.value.length) {
      for (let j = i + 1; j < latest.current.length; j++) if (inputs.current[textOf(j)!.id]) { e.preventDefault(); focus(textOf(j)!.id, 0); return; }
    }
  }, [onChange, focus, format]);

  const register = useCallback((id: string, r: HTMLTextAreaElement | null) => { inputs.current[id] = r; autosize(r); }, []);
  const registerRow = useCallback((id: string, r: HTMLDivElement | null) => { rows.current[id] = r; }, []);
  const toggleCheck = useCallback((id: string) => {
    const b = latest.current.find((x) => x.id === id);
    if (b) onChange(updateBlock(latest.current, id, { checked: !b.checked }));
  }, [onChange]);
  const removeId = useCallback((id: string) => onChange(removeBlock(latest.current, id)), [onChange]);
  const add = (type: BlockType) => {
    const nb = blankBlock(type);
    onChange(insertBlock(latest.current, focused, nb));
    if (type !== 'divider') focus(nb.id);
  };

  const current = focused ? blocks.find((b) => b.id === focused) : undefined;
  const numbers = listNumbers(blocks);
  const textual = current && current.type !== 'image' && current.type !== 'reference' && current.type !== 'divider';

  return (
    <div className="j-blocks" onPaste={(e) => {
      const files = Array.from(e.clipboardData.files).filter((f) => f.type.startsWith('image/'));
      if (files.length && onPasteImages) { e.preventDefault(); onPasteImages(files, focused); }
    }}>
      {!minimal ? (
        <div className="j-formatbar" role="toolbar" aria-label="Formatting" data-idle={!current || undefined}>
          {TYPE_CHOICES.map((t) => (
            <button key={t.type} type="button" className="j-fmt small" disabled={!textual} aria-pressed={current?.type === t.type} title={`${t.a11y} (${t.keys})`}
              onMouseDown={(e) => e.preventDefault()} onClick={() => current && onChange(setBlockType(latest.current, current.id, t.type))}>{t.label}</button>
          ))}
          <i className="j-fmt-sep" />
          <button type="button" className="j-fmt small" disabled={!textual} title="Bold (Ctrl+B)" onMouseDown={(e) => e.preventDefault()} onClick={() => current && format(current.id, 'bold')}><strong>B</strong></button>
          <button type="button" className="j-fmt small" disabled={!textual} title="Italic (Ctrl+I)" onMouseDown={(e) => e.preventDefault()} onClick={() => current && format(current.id, 'italic')}><em>I</em></button>
          <button type="button" className="j-fmt" disabled={!textual} title="Link (Ctrl+K)" onMouseDown={(e) => e.preventDefault()} onClick={() => current && format(current.id, 'link')}><Icon name="link" size={15} /></button>
          <i className="j-fmt-sep" />
          <button type="button" className="j-fmt" title="Insert image (or paste / drop one)" onMouseDown={(e) => e.preventDefault()} onClick={() => req.pickImages(focused)}><Icon name="image" size={15} /></button>
          <button type="button" className="j-fmt" title="Insert reference" onMouseDown={(e) => e.preventDefault()} onClick={() => req.pickReference(focused)}><Icon name="spark" size={15} /></button>
          <button type="button" className="j-fmt small" title="Insert divider" onMouseDown={(e) => e.preventDefault()} onClick={() => add('divider')}>—</button>
          <i className="j-fmt-sep" />
          <button type="button" className="j-fmt" disabled={!current} title="Move block up (Alt+Shift+↑)" onMouseDown={(e) => e.preventDefault()} onClick={() => current && onChange(moveBlock(latest.current, current.id, -1))}><Icon name="up" size={15} /></button>
          <button type="button" className="j-fmt" disabled={!current} title="Move block down (Alt+Shift+↓)" onMouseDown={(e) => e.preventDefault()} onClick={() => current && onChange(moveBlock(latest.current, current.id, 1))}><Icon name="down" size={15} /></button>
          <button type="button" className="j-fmt" disabled={!current} title="Delete block" onMouseDown={(e) => e.preventDefault()} onClick={() => { if (current) { removeId(current.id); setFocused(null); } }}><Icon name="trash" size={15} /></button>
        </div>
      ) : null}
      {blocks.map((b, i) => (
        <BlockRow key={b.id} block={b} number={numbers[i]!} focused={focused === b.id} onFocus={setFocused} onText={onText} onKey={onKey}
          register={register} registerRow={registerRow} toggleCheck={toggleCheck} remove={removeId} req={req} />
      ))}
      <button type="button" className="j-tail small muted" onClick={() => {
        const last = latest.current[latest.current.length - 1];
        if (last && last.type === 'paragraph' && !last.text) { focus(last.id); return; }
        const nb = blankBlock('paragraph');
        onChange([...latest.current, nb]);
        focus(nb.id);
      }}>{blocks.length ? '+ Continue writing' : 'Click to start writing'}</button>
    </div>
  );
});

const BlockRow = memo(function BlockRow({ block, number, focused, onFocus, onText, onKey, register, registerRow, toggleCheck, remove, req }: {
  block: Block; number: number; focused: boolean;
  onFocus: (id: string) => void; onText: (id: string, t: string) => void; onKey: (id: string, e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  register: (id: string, r: HTMLTextAreaElement | null) => void; registerRow: (id: string, r: HTMLDivElement | null) => void;
  toggleCheck: (id: string) => void; remove: (id: string) => void; req: BlockRequests;
}) {
  if (block.type === 'divider') {
    return (
      <div ref={(r) => registerRow(block.id, r)} className="j-b-divider" data-on={focused || undefined} tabIndex={0} role="separator" aria-label="Divider. Delete or Backspace removes it"
        onFocus={() => onFocus(block.id)} onKeyDown={(e) => { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(block.id); } }}><i /></div>
    );
  }
  if (block.type === 'image') {
    return (
      <div ref={(r) => registerRow(block.id, r)} className="j-b-media" data-on={focused || undefined} onClick={() => onFocus(block.id)}>
        {block.attachmentId ? <AttachmentThumb id={block.attachmentId} full /> : null}
        <textarea ref={(r) => register(block.id, r)} rows={1} className="j-b-caption caption" value={block.text} placeholder="Caption" aria-label="Image caption"
          onChange={(e) => onText(block.id, e.target.value.replace(/\n/g, ' '))} onFocus={() => onFocus(block.id)} onKeyDown={(e) => onKey(block.id, e)} />
        {block.attachmentId ? <TextButton label="Description, order, remove…" onPress={() => req.editAttachment(block.id, block.attachmentId!)} /> : null}
      </div>
    );
  }
  if (block.type === 'reference') {
    return (
      <div ref={(r) => registerRow(block.id, r)} className="j-b-media" data-on={focused || undefined} onClick={() => onFocus(block.id)}>
        {block.ref ? <RefCard refKey={block.ref.key} label={block.ref.label} annotation={block.ref.annotation}
          onAnnotate={() => { onFocus(block.id); req.annotate(block.id, block.ref!); }} onRemove={() => remove(block.id)} /> : null}
      </div>
    );
  }
  const prefix = block.type === 'bullet' ? '•' : block.type === 'numbered' ? `${number}.` : null;
  return (
    <div ref={(r) => registerRow(block.id, r)} className="j-b-row" data-type={block.type} data-checked={block.checked || undefined}>
      {prefix ? <span className="j-b-prefix secondary">{prefix}</span> : null}
      {block.type === 'check' ? (
        <button type="button" role="checkbox" aria-checked={!!block.checked} aria-label="Done" className="j-b-check" onClick={() => toggleCheck(block.id)}>{block.checked ? '☑' : '☐'}</button>
      ) : null}
      <textarea ref={(r) => register(block.id, r)} rows={1} className="j-b-input" value={block.text}
        placeholder={block.type === 'heading' ? 'Heading' : block.type === 'subheading' ? 'Subheading' : focused ? 'Write…' : ''}
        aria-label={block.type === 'paragraph' ? 'Paragraph' : TYPE_CHOICES.find((t) => t.type === block.type)?.a11y}
        onChange={(e) => { onText(block.id, e.target.value); autosize(e.currentTarget); }} onKeyDown={(e) => onKey(block.id, e)} onFocus={() => onFocus(block.id)} />
    </div>
  );
});
