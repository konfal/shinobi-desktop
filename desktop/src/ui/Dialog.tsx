import { useEffect, useRef, type ReactNode } from 'react';

import { Button } from './Button';
import { Icon } from './Icon';

/**
 * Side panel dialog — the desktop counterpart of mobile bottom sheets.
 * Esc or the backdrop closes it; focus moves into it when it opens.
 */
export function SidePanel({ open, onClose, title, children, width = 440 }: { open: boolean; onClose: () => void; title: string; children: ReactNode; width?: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) box.current?.focus(); }, [open]);
  if (!open) return null;
  return (
    <div className="side-panel" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <div className="side-panel__box" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box} style={{ width: `min(${width}px, 100%)` }}>
        <div className="side-panel__head">
          <h2 className="subheading">{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="close" size={18} /></button>
        </div>
        <div className="side-panel__body">{children}</div>
      </div>
    </div>
  );
}

/** Confirmation (mobile Alert.alert with Cancel / action). */
export function ConfirmDialog({ open, title, body, confirm, destructive, onConfirm, onCancel }: {
  open: boolean; title: string; body: string; confirm: string; destructive?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) ok.current?.focus(); }, [open]);
  if (!open) return null;
  return (
    <div className="overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onCancel(); } }}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body">
        <h2 className="heading" id="confirm-title">{title}</h2>
        <p className="body secondary" id="confirm-body">{body}</p>
        <div className="row-actions">
          <Button variant="quiet" onClick={onCancel}>Cancel</Button>
          <button ref={ok} type="button" className={`btn ${destructive ? 'btn--danger' : 'btn--primary'}`} onClick={onConfirm}>{confirm}</button>
        </div>
      </div>
    </div>
  );
}

export interface DialogChoice {
  label: string;
  destructive?: boolean;
  onChoose: () => void;
}

/**
 * A question with several answers (mobile Alert.alert with more than one
 * action, e.g. "Keep them apart / Bring them in"). Cancel is always offered;
 * the last choice is the default one and takes the focus. Line breaks in
 * `body` start new paragraphs.
 */
export function ChoiceDialog({ open, title, body, choices, onCancel }: {
  open: boolean; title: string; body: string; choices: DialogChoice[]; onCancel: () => void;
}) {
  const last = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) last.current?.focus(); }, [open]);
  if (!open) return null;
  return (
    <div className="overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onCancel(); } }}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="choice-title" aria-describedby="choice-body">
        <h2 className="heading" id="choice-title">{title}</h2>
        <div className="dialog__body" id="choice-body">
          {body.split(/\n+/).map((para, i) => <p key={i} className="body secondary">{para}</p>)}
        </div>
        <div className="row-actions">
          <Button variant="quiet" onClick={onCancel}>Cancel</Button>
          {choices.map((c, i) => (
            <button key={c.label} ref={i === choices.length - 1 ? last : undefined} type="button"
              className={`btn ${c.destructive ? 'btn--danger' : i === choices.length - 1 ? 'btn--primary' : 'btn--ghost'}`}
              onClick={c.onChoose}>
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
