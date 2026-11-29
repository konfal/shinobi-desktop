import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { Link } from '../router/router';
import type { Route } from '../router/routes';

import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'ghost' | 'quiet';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: IconName;
  iconAfter?: IconName;
  children: ReactNode;
}

export function Button({ variant = 'primary', icon, iconAfter, children, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={['btn', `btn--${variant}`, className].filter(Boolean).join(' ')} {...rest}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <span>{children}</span>
      {iconAfter ? <Icon name={iconAfter} size={16} /> : null}
    </button>
  );
}

export function LinkButton({ to, variant = 'primary', icon, iconAfter, children, className }: { to: Route; variant?: Variant; icon?: IconName; iconAfter?: IconName; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={['btn', `btn--${variant}`, className].filter(Boolean).join(' ')}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <span>{children}</span>
      {iconAfter ? <Icon name={iconAfter} size={16} /> : null}
    </Link>
  );
}

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName;
  /** Accessible name, also shown as the tooltip. */
  label: string;
  /** Keyboard shortcut shown in the tooltip, e.g. "Ctrl+B". */
  shortcut?: string;
  size?: number;
  active?: boolean;
}

export function IconButton({ icon, label, shortcut, size = 18, active, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} title={shortcut ? `${label} (${shortcut})` : label} data-active={active || undefined}
      className={['icon-btn', className].filter(Boolean).join(' ')} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  );
}
