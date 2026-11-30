import 'server-only';
import { cache } from 'react';
import { getCurrentUser } from '@/features/auth/queries';
import { createClient } from '@/lib/supabase/server';
import { sortGroups, type MyGroup } from './status';

// My groups for the Home list, sorted by priority. Reads the session: use inside <Suspense>.
export const getMyGroups = cache(async (): Promise<MyGroup[]> => {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('my_groups');
  if (error) throw new Error('No pudimos cargar tus grupos');

  return sortGroups(
    (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      eventAt: row.event_at,
      joinDeadline: row.join_deadline,
      status: row.status,
      maxMembers: row.max_members,
      memberCount: row.member_count,
      isOwner: row.is_owner,
      revealed: row.revealed,
    })),
  );
});
