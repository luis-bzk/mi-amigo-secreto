import clsx from 'clsx';
import type { ReactNode } from 'react';
import styles from './styles.module.css';

type BannerProps = {
  tone?: 'info' | 'accent' | 'warning';
  icon?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function Banner({ tone = 'info', icon, children, action, className }: BannerProps) {
  return (
    <div
      className={clsx(styles.banner, styles[tone], className)}
      role={tone === 'warning' ? 'alert' : 'status'}
      data-surface={tone === 'accent' ? 'paper' : undefined}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <div className={styles.content}>{children}</div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
