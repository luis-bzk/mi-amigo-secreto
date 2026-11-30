import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { InviteLanding } from '@/features/invites/components/InviteLanding';

export const metadata: Metadata = {
  title: 'Invitación · Amigo Secreto',
  // Invite links are private: keep them out of search engines and link previews' caches.
  robots: { index: false, follow: false },
};

export default function InvitePage({ params }: PageProps<'/invite/[token]'>) {
  return (
    <PageContainer>
      <Suspense fallback={<Spinner />}>
        <InviteLanding params={params} />
      </Suspense>
    </PageContainer>
  );
}
