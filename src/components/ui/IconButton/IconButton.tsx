import clsx from 'clsx';
import type { ComponentProps, ReactNode } from 'react';
import styles from './styles.module.css';

type IconButtonProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  icon: ReactNode;
  /** Required: icon-only buttons need an accessible name. */
  label: string;
  variant?: 'plain' | 'raised';
};

export function IconButton({
  icon,
  label,
  variant = 'plain',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={clsx(styles.iconButton, styles[variant], className)}
      {...rest}
    >
      {icon}
    </button>
  );
}
