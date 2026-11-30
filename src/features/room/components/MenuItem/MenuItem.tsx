import clsx from 'clsx';
import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './styles.module.css';

type MenuItemProps = {
  icon: ReactNode;
  children: ReactNode;
  tone?: 'default' | 'danger';
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

// One row of an options menu: a link or a button, full width, 52px tall.
export function MenuItem({ icon, children, tone = 'default', href, onClick }: MenuItemProps) {
  const className = clsx(styles.item, tone === 'danger' && styles.danger);
  const content = (
    <>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      {children}
    </>
  );
  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" className={className} onClick={onClick}>
      {content}
    </button>
  );
}
