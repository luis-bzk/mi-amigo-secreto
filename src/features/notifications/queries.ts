import 'server-only';
import { cache } from 'react';
import { getCurrentUser } from '@/features/auth/queries';
import { createClient } from '@/lib/supabase/server';
import { fetchNotificationPage } from './data';
import type { NotificationPage } from './types';

// Unread count for the bell. Reads the session: render inside <Suspense>.
export const getUnreadCount = cache(async (): Promise<number> => {
  await getCurrentUser();
  const supabase = await createClient();
  const { count } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .is('read_at', null);
  return count ?? 0;
});

// First page of /notifications. Reads the session: render inside <Suspense>.
export const getFirstNotificationPage = cache(async (): Promise<NotificationPage> => {
  await getCurrentUser();
  const page = await fetchNotificationPage();
  if (!page) throw new Error('No pudimos cargar tus notificaciones');
  return page;
});
