import 'server-only';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export type CurrentUser = {
  id: string;
  email: string;
};

export type CurrentProfile = CurrentUser & {
  fullName: string;
  avatarUrl: string | null;
  emailNotifications: boolean;
};

// Data Access Layer: the single place that reads the session on the server.
// getUser() validates the session against Supabase Auth (not just the cookie).
// Wrapped in cache() so several components in one render share one call.
// Reads cookies => call it only inside a <Suspense> boundary (Cache Components).
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  // Session work is per-request. supabase-js reads the clock (Date.now()) to check token
  // expiry, which Cache Components forbids while prerendering: stop prerendering here.
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect('/login');
  return { id: data.user.id, email: data.user.email ?? '' };
});

export const getCurrentProfile = cache(async (): Promise<CurrentProfile> => {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from('profiles')
    .select('full_name, avatar_url, email_notifications')
    .eq('id', user.id)
    .maybeSingle();

  return {
    ...user,
    fullName: data?.full_name || user.email.split('@')[0],
    avatarUrl: data?.avatar_url ?? null,
    emailNotifications: data?.email_notifications ?? true,
  };
});
