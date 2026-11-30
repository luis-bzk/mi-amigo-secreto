import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './styles.module.css';

type AppHeaderProps = {
  /** Right side slot (user menu, notifications bell). */
  actions?: ReactNode;
};

export function AppHeader({ actions }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          Amigo Secreto
        </Link>
        <div className={styles.actions}>{actions}</div>
      </div>
    </header>
  );
}
