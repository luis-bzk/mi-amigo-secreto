'use client';

import { BellOff, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useNotificationList } from '../../hooks/useNotificationList';
import { BUCKET_LABELS, dayBucket, type DayBucket } from '../../time';
import type { AppNotification, NotificationPage } from '../../types';
import { NotificationItem } from '../NotificationItem';
import styles from './styles.module.css';

type NotificationListProps = {
  initial: NotificationPage;
};

const BUCKETS: DayBucket[] = ['today', 'yesterday', 'older'];

// Rendered only in the browser (see the page): "Hoy/Ayer" and "hace 5 min" use the
// viewer's clock and time zone.
export function NotificationList({ initial }: NotificationListProps) {
  const { items, hasMore, loadMore, clearRead, isPending } = useNotificationList(initial);
  // The clock is read once per visit (render must stay pure).
  const [now] = useState(() => new Date());

  if (items.length === 0) {
    return (
      <EmptyState
        illustration={<BellOff />}
        title="Todo tranquilo"
        description="Aquí verás lo que pase en tus grupos."
      />
    );
  }

  const groups = new Map<DayBucket, AppNotification[]>();
  for (const item of items) {
    const bucket = dayBucket(item.createdAt, now);
    groups.set(bucket, [...(groups.get(bucket) ?? []), item]);
  }

  return (
    <div className={styles.list}>
      {BUCKETS.filter((bucket) => groups.has(bucket)).map((bucket) => (
        <section key={bucket} className={styles.group} aria-label={BUCKET_LABELS[bucket]}>
          <h2 className={styles.heading}>{BUCKET_LABELS[bucket]}</h2>
          {groups.get(bucket)!.map((item) => (
            <NotificationItem key={item.id} notification={item} now={now} />
          ))}
        </section>
      ))}

      <div className={styles.actions}>
        {hasMore && (
          <Button variant="secondary" loading={isPending} onClick={loadMore}>
            Cargar más
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={isPending}
          iconLeft={<Trash2 aria-hidden="true" />}
          onClick={clearRead}
        >
          Borrar leídas
        </Button>
      </div>
    </div>
  );
}
