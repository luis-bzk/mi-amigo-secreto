import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './styles.module.css';

type BadgeProps = {
  tone?: 'action' | 'outline' | 'accent' | 'muted';
  children: ReactNode;
  className?: string;
};

export function Badge({ tone = 'outline', children, className }: BadgeProps) {
  return <span className={clsx(styles.badge, styles[tone], className)}>{children}</span>;
}
