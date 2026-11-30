import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Spinner } from '@/components/ui/Spinner';
import { GroupRoomPreview } from '@/features/groups/components/GroupRoomPreview';

export default function GroupPage({ params }: PageProps<'/groups/[groupId]'>) {
  return (
    <PageContainer>
      <Suspense fallback={<Spinner />}>
        <GroupRoomPreview params={params} />
      </Suspense>
    </PageContainer>
  );
}
