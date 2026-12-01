'use client';

import { Bell } from 'lucide-react';
import Link from 'next/link';
import { useUnreadNotifications } from '../../hooks/useUnreadNotifications';
import styles from './styles.module.css';

type BellButtonProps = {
  userId: string;
  initialCount: number;
};

const badgeText = (count: number) => (count > 9 ? '9+' : String(count));

export function BellButton({ userId, initialCount }: BellButtonProps) {
  const count = useUnreadNotifications(userId, initialCount);
  const label = count === 0 ? 'Notificaciones' : `Notificaciones: ${count} sin leer`;

  return (
    <Link href="/notifications" className={styles.bell} aria-label={label} title={label}>
      <Bell aria-hidden="true" />
      {count > 0 && (
        <span className={styles.badge} aria-hidden="true">
          {badgeText(count)}
        </span>
      )}
    </Link>
  );
}
