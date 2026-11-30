import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { EditGroupLoader } from '@/features/groups/components/EditGroupLoader';
import styles from '../page-header.module.css';

export const metadata: Metadata = {
  title: 'Editar grupo · Amigo Secreto',
};

export default function EditGroupPage({ params }: PageProps<'/groups/[groupId]/edit'>) {
  return (
    <PageContainer>
      <h1 className={styles.title}>Editar grupo</h1>
      <Suspense fallback={<Spinner />}>
        <EditGroupLoader params={params} />
      </Suspense>
    </PageContainer>
  );
}
