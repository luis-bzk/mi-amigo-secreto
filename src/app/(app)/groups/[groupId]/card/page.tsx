import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { EditCardLoader } from '@/features/members/components/EditCardLoader';
import styles from '../page-header.module.css';

export const metadata: Metadata = {
  title: 'Mi carta · Amigo Secreto',
};

export default function EditCardPage({ params }: PageProps<'/groups/[groupId]/card'>) {
  return (
    <PageContainer>
      <h1 className={styles.title}>Mi carta</h1>
      <Suspense fallback={<Spinner />}>
        <EditCardLoader params={params} />
      </Suspense>
    </PageContainer>
  );
}
