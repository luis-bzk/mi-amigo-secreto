import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { GroupRoomPreview } from '@/features/groups/components/GroupRoomPreview';

export default function GroupPage({ params, searchParams }: PageProps<'/groups/[groupId]'>) {
  return (
    <PageContainer>
      <Suspense fallback={<Spinner />}>
        <GroupRoomPreview params={params} searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}
