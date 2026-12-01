import { timingSafeEqual } from 'node:crypto';
import { sendReminderEmails } from '@/features/notifications/email';
import { serverEnv } from '@/lib/env.server';
import { createAdminClient } from '@/lib/supabase/admin';

// Daily job (Vercel Cron, see vercel.json). Vercel sends "Authorization: Bearer $CRON_SECRET".
// It persists closed/finished groups, creates the "2 days left" reminders ONCE (the RPC
// skips groups already reminded) and emails them. Deadlines work without it: the status
// is computed live by effective_status().

const isAuthorized = (header: string | null) => {
  const expected = Buffer.from(`Bearer ${serverEnv.CRON_SECRET}`);
  const received = Buffer.from(header ?? '');
  return received.length === expected.length && timingSafeEqual(received, expected);
};

export async function GET(request: Request) {
  if (!isAuthorized(request.headers.get('authorization'))) {
    return new Response('Unauthorized', { status: 401 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc('run_daily_maintenance');
  if (error) {
    console.error('[cron] run_daily_maintenance failed:', error.message);
    return new Response('Maintenance failed', { status: 500 });
  }

  const reminders = data ?? [];
  const emails = await sendReminderEmails(reminders);
  return Response.json({ reminders: reminders.length, emails });
}
