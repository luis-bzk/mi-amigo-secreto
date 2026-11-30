import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { NewGroupForm } from '@/features/groups/components/NewGroupForm';

export const metadata: Metadata = {
  title: 'Crear grupo · Amigo Secreto',
};

export default function NewGroupPage() {
  return (
    <PageContainer>
      <Suspense fallback={<Spinner />}>
        <NewGroupForm />
      </Suspense>
    </PageContainer>
  );
}
