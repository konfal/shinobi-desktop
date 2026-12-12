import { useEffect, useRef } from 'react';

import { Icon } from '../../ui/Icon';

/** The Boruto search field: a lit pill, Enter submits, Esc clears, a clear button when filled. */
export function SearchField({ value, onChange, onSubmit, placeholder, label, autoFocus }: {
  value: string; onChange: (v: string) => void; onSubmit?: () => void; placeholder: string; label: string; autoFocus?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) input.current?.focus({ preventScroll: true }); }, [autoFocus]);
  return (
    <form className="b-search" role="search" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>
      <Icon name="search" size={18} />
      <input ref={input} className="b-input" type="search" value={value} placeholder={placeholder} aria-label={label}
        autoComplete="off" spellCheck={false} onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape' && value) { e.preventDefault(); e.stopPropagation(); onChange(''); } }} />
      {value ? (
        <button type="button" className="b-search__clear" aria-label="Clear search" onClick={() => { onChange(''); input.current?.focus(); }}>
          <Icon name="close" size={16} />
        </button>
      ) : null}
    </form>
  );
}
