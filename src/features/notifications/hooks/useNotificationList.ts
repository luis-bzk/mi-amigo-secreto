'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import { deleteReadNotifications, loadMoreNotifications, markAllRead } from '../actions';
import type { NotificationPage } from '../types';

// The /notifications list: "Cargar más", "Borrar leídas", and marking everything as read
// on open. The list keeps its own copy, so the unread dots stay visible for this visit
// while the refresh resets the bell in the header.
export function useNotificationList(initial: NotificationPage) {
  const router = useRouter();
  const toast = useToast();
  const [page, setPage] = useState(initial);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!initial.items.some((item) => !item.readAt)) return;
    void markAllRead().then((result) => {
      if (result.ok) router.refresh();
    });
  }, [initial, router]);

  const loadMore = () =>
    startTransition(async () => {
      const last = page.items.at(-1);
      if (!last) return;
      const result = await loadMoreNotifications(last.createdAt);
      if (!result.ok) {
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      setPage((current) => ({
        items: [...current.items, ...result.data.items],
        hasMore: result.data.hasMore,
      }));
    });

  // Everything on screen is read by now (opening the page marked it), so this clears it.
  const clearRead = () =>
    startTransition(async () => {
      const result = await deleteReadNotifications();
      if (!result.ok) {
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      setPage({ items: [], hasMore: false });
      toast({ message: 'Notificaciones borradas', tone: 'success' });
      router.refresh();
    });

  return { items: page.items, hasMore: page.hasMore, loadMore, clearRead, isPending };
}
