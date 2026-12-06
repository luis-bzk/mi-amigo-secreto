import clsx from 'clsx';
import { Check } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import styles from './styles.module.css';

type ChipProps = ComponentProps<'button'> & {
  selected?: boolean;
  icon?: ReactNode;
  /** 'table' sits on the green background, 'paper' sits on a card or sheet. */
  surface?: 'table' | 'paper';
};

// Toggleable chip (interests). Selected = cranberry fill + check mark, readable on the green
// table AND on white sheets/modals (joining happens in a white modal). For a static label use Badge.
export function Chip({
  selected = false,
  icon,
  surface = 'table',
  className,
  type = 'button',
  children,
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={clsx(styles.chip, styles[surface], selected && styles.selected, className)}
      {...rest}
    >
      {icon}
      {children}
      {selected && <Check className={styles.check} aria-hidden="true" />}
    </button>
  );
}
