import { redirect } from 'next/navigation';
import { getRoom } from '@/features/room/queries';
import { EditCardForm } from '../EditCardForm';

type EditCardLoaderProps = {
  params: Promise<{ groupId: string }>;
};

// Your card can be edited until the group finishes; after the draw only the hints.
// Render inside <Suspense>.
export async function EditCardLoader({ params }: EditCardLoaderProps) {
  const { groupId } = await params;
  const { group, members, me } = await getRoom(groupId);
  if (group.status === 'finished') redirect(`/groups/${groupId}`);
  const mine = members.find((member) => member.isMe);

  return (
    <EditCardForm
      groupId={groupId}
      suit={mine?.suit ?? 'heart'}
      defaults={me.card}
      nameLocked={group.status === 'drawn'}
      sizeFields={group.sizeFields}
    />
  );
}
