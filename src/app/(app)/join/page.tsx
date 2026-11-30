import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { JoinByCodeLoader } from '@/features/invites/components/JoinByCodeLoader';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Unirme con código · Amigo Secreto',
};

export default function JoinPage() {
  return (
    <PageContainer>
      <header className={styles.header}>
        <h1 className={styles.title}>Unirme con código</h1>
        <p className={styles.subtitle}>Escribe o pega el código de 8 caracteres.</p>
      </header>
      <Suspense fallback={<Spinner />}>
        <JoinByCodeLoader />
      </Suspense>
    </PageContainer>
  );
}
