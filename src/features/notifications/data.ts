import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { NOTIFICATIONS_PAGE_SIZE, type NotificationPage } from './types';

// Shared by the page (first page) and the "Cargar más" action. RLS: only my notifications.
// `before` is the createdAt of the last item already shown (keyset pagination).
export async function fetchNotificationPage(before?: string): Promise<NotificationPage | null> {
  const supabase = await createClient();
  let query = supabase
    .from('notifications')
    .select('id, type, payload, group_id, read_at, created_at')
    .order('created_at', { ascending: false })
    .limit(NOTIFICATIONS_PAGE_SIZE + 1);
  if (before) query = query.lt('created_at', before);

  const { data, error } = await query;
  if (error || !data) return null;

  return {
    hasMore: data.length > NOTIFICATIONS_PAGE_SIZE,
    items: data.slice(0, NOTIFICATIONS_PAGE_SIZE).map((row) => ({
      id: row.id,
      type: row.type,
      payload: row.payload,
      groupId: row.group_id,
      readAt: row.read_at,
      createdAt: row.created_at,
    })),
  };
}
