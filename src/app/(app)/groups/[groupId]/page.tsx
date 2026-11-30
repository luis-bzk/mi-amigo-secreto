import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { RoomSkeleton } from '@/features/room/components/RoomSkeleton';
import { RoomView } from '@/features/room/components/RoomView';

export default function GroupPage({ params, searchParams }: PageProps<'/groups/[groupId]'>) {
  return (
    <PageContainer>
      <Suspense fallback={<RoomSkeleton />}>
        <RoomView params={params} searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}
