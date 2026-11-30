import { notFound } from 'next/navigation';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { Banner } from '@/components/ui/Banner';
import { getCurrentUser } from '@/features/auth/queries';
import { createClient } from '@/lib/supabase/server';
import styles from './styles.module.css';

type GroupRoomPreviewProps = {
  params: Promise<{ groupId: string }>;
};

// TEMPORARY room (phase 06) so creating a group lands somewhere real.
// Phase 08 replaces it with the full room (card options, admin menu, draw...).
export async function GroupRoomPreview({ params }: GroupRoomPreviewProps) {
  const { groupId } = await params;
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [{ data: group }, { data: members }] = await Promise.all([
    supabase.from('groups').select('id, name, max_members').eq('id', groupId).maybeSingle(),
    supabase
      .from('group_members')
      .select('user_id, display_name, suit')
      .eq('group_id', groupId)
      .order('joined_at'),
  ]);

  // RLS returns nothing if the group does not exist or you are not a member.
  if (!group) notFound();

  return (
    <div className={styles.room}>
      <h1 className={styles.title}>{group.name}</h1>
      <Banner>
        {members?.length ?? 0} de {group.max_members} en la mesa · la sala completa llega en la fase
        08
      </Banner>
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
