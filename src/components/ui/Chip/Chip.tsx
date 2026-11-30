import clsx from 'clsx';
import type { ComponentProps, ReactNode } from 'react';
import styles from './styles.module.css';

type ChipProps = ComponentProps<'button'> & {
  selected?: boolean;
  icon?: ReactNode;
  /** 'table' sits on the green background, 'paper' sits on a card or sheet. */
  surface?: 'table' | 'paper';
};

// Toggleable chip (interests). For a static label use Badge.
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
    </button>
  );
}
