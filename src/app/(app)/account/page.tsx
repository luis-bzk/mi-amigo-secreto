import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { AccountSummary } from '@/features/auth/components/AccountSummary';

export const metadata: Metadata = {
  title: 'Mi cuenta · Amigo Secreto',
};

export default function AccountPage() {
  return (
    <PageContainer>
      <Suspense fallback={<Spinner />}>
        <AccountSummary />
      </Suspense>
    </PageContainer>
  );
}
