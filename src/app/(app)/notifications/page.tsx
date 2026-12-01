import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { NotificationCenter } from '@/features/notifications/components/NotificationCenter';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Notificaciones · Amigo Secreto',
};

export default function NotificationsPage() {
  return (
    <PageContainer>
      <h1 className={styles.title}>Notificaciones</h1>
      <Suspense fallback={<Spinner />}>
        <NotificationCenter />
      </Suspense>
    </PageContainer>
  );
}
