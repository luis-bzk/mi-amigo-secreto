'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types/database';
import { describeNotification } from '../messages';

type NotificationRow = Database['public']['Tables']['notifications']['Row'];

// Live unread counter: subscribes to MY new notifications (Realtime applies RLS, and the
// filter keeps the channel small), bumps the badge and shows a toast with a link.
export function useUnreadNotifications(userId: string, initialCount: number) {
  const toast = useToast();
  const [count, setCount] = useState(initialCount);

  const onInsert = useEffectEvent((row: NotificationRow) => {
    setCount((value) => value + 1);
    const { title, href } = describeNotification(row.type, row.payload, row.group_id);
    toast({ message: title, href: href ?? undefined, tone: 'info', durationMs: 6000 });
  });

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on<NotificationRow>(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (change) => onInsert(change.new),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  return count;
}
