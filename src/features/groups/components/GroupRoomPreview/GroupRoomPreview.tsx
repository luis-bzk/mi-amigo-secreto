import { notFound } from 'next/navigation';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { Banner } from '@/components/ui/Banner';
import { getCurrentUser } from '@/features/auth/queries';
import { JoinedToast } from '@/features/invites/components/JoinedToast';
import { RoomInviteControls } from '@/features/invites/components/RoomInviteControls';
import { getGroupInvite } from '@/features/invites/queries';
import { createClient } from '@/lib/supabase/server';
import { effectiveStatus } from '../../status';
import styles from './styles.module.css';

type GroupRoomPreviewProps = {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// TEMPORARY room (phases 06–07) so creating/joining a group lands somewhere real.
// Phase 08 replaces it with the full room (card options, admin menu, draw...).
export async function GroupRoomPreview({ params, searchParams }: GroupRoomPreviewProps) {
  const [{ groupId }, query] = await Promise.all([params, searchParams]);
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: group }, { data: members }] = await Promise.all([
    supabase
      .from('groups')
      .select('id, name, max_members, owner_id, join_deadline, status')
      .eq('id', groupId)
      .maybeSingle(),
    supabase
      .from('group_members')
      .select('user_id, display_name, suit')
      .eq('group_id', groupId)
      .order('joined_at'),
  ]);

  // RLS returns nothing if the group does not exist or you are not a member.
  if (!group) notFound();

  const isOwner = group.owner_id === user.id;
  const canInvite = isOwner && effectiveStatus(group.status, group.join_deadline) === 'open';
  const invite = canInvite ? await getGroupInvite(group.id) : null;

  return (
    <div className={styles.room}>
      <JoinedToast joined={query.joined === '1'} />
      <h1 className={styles.title}>{group.name}</h1>
      <Banner>
        {members?.length ?? 0} de {group.max_members} en la mesa · la sala completa llega en la fase
        08
      </Banner>
      {invite && (
        <RoomInviteControls
          groupId={group.id}
          groupName={group.name}
          joinDeadline={group.join_deadline}
          invite={invite}
          autoOpen={query.created === '1'}
        />
      )}
      <ul className={styles.grid}>
        {(members ?? []).map((member) => (
          <li key={member.user_id}>
            <PlayingCard
              name={member.display_name}
              suit={member.suit}
              mine={member.user_id === user.id}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
