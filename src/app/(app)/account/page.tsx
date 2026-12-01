import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { AccountView } from '@/features/account/components/AccountView';

export const metadata: Metadata = {
  title: 'Mi cuenta · Amigo Secreto',
};

export default function AccountPage() {
  return (
    <PageContainer>
      <Suspense fallback={<Spinner />}>
        <AccountView />
      </Suspense>
    </PageContainer>
  );
}
