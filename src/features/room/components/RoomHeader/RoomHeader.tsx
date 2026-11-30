import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './styles.module.css';

type RoomHeaderProps = {
  title: string;
  /** Right slot: the ⋯ menu. */
  actions?: ReactNode;
};

export function RoomHeader({ title, actions }: RoomHeaderProps) {
  return (
    <div className={styles.header}>
      <Link href="/" className={styles.back} aria-label="Volver a mis grupos">
        <ChevronLeft aria-hidden="true" />
      </Link>
      <h1 className={styles.title}>{title}</h1>
      {actions}
    </div>
  );
}
