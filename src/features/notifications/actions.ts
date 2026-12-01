'use server';

import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/queries';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { createClient } from '@/lib/supabase/server';
import { fetchNotificationPage } from './data';
import type { NotificationPage } from './types';

const cursorSchema = z.iso.datetime({ offset: true });

// "Cargar más": the next 20 older than `before`.
export async function loadMoreNotifications(before: string): Promise<Result<NotificationPage>> {
  await getCurrentUser();
  if (!cursorSchema.safeParse(before).success) return fail('INVALID_INPUT', 'Fecha no válida.');
  const page = await fetchNotificationPage(before);
  return page ? ok(page) : fail('UNKNOWN', 'No pudimos cargar más notificaciones.');
}

// Opening /notifications marks everything as read (RLS: only mine).
export async function markAllRead(): Promise<Result> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .is('read_at', null);
  return error ? failFromDbError(error) : ok();
}

// "Borrar leídas".
export async function deleteReadNotifications(): Promise<Result> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from('notifications').delete().not('read_at', 'is', null);
  return error ? failFromDbError(error) : ok();
}
