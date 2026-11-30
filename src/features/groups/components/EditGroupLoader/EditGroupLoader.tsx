import { redirect } from 'next/navigation';
import { ClientOnly } from '@/components/ui/ClientOnly';
import { Spinner } from '@/components/ui/Spinner';
import { getRoom } from '@/features/room/queries';
import { EditGroupForm } from '../EditGroupForm';

type EditGroupLoaderProps = {
  params: Promise<{ groupId: string }>;
};

// Owner only, before the draw (the RPC enforces it too). Render inside <Suspense>.
export async function EditGroupLoader({ params }: EditGroupLoaderProps) {
  const { groupId } = await params;
  const { group, members, me } = await getRoom(groupId);
  const beforeDraw = group.status === 'open' || group.status === 'closed';
  if (!me.isOwner || !beforeDraw) redirect(`/groups/${groupId}`);

  return (
    <ClientOnly fallback={<Spinner />}>
      <EditGroupForm group={group} memberCount={members.length} />
    </ClientOnly>
  );
}
