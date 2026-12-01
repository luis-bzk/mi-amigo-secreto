import 'server-only';
import { Resend } from 'resend';
import { publicEnv } from '@/lib/env';
import { serverEnv } from '@/lib/env.server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  drawEmail,
  reminderEmail,
  renderEmailHtml,
  renderEmailText,
  type EmailContent,
} from './email-template';

// Resend's test sender: only delivers to the account owner. Set EMAIL_FROM with a verified
// domain to email everyone (see docs/plan/01).
const DEFAULT_FROM = 'Amigo Secreto <onboarding@resend.dev>';
const BATCH_LIMIT = 100;

type Recipient = { email: string };

const groupUrl = (groupId: string) => `${publicEnv.NEXT_PUBLIC_SITE_URL}/groups/${groupId}`;
const preferencesUrl = () => `${publicEnv.NEXT_PUBLIC_SITE_URL}/account`;

// Sends one email per recipient (never a shared "to" list: nobody sees other addresses).
// Without RESEND_API_KEY it only logs: the app works without emails. Never throws.
async function sendAll(recipients: Recipient[], content: EmailContent): Promise<number> {
  if (recipients.length === 0) return 0;
  if (!serverEnv.RESEND_API_KEY) {
    console.warn(`[email] RESEND_API_KEY missing: skipped ${recipients.length} email(s).`);
    return 0;
  }
  const resend = new Resend(serverEnv.RESEND_API_KEY);
  const from = serverEnv.EMAIL_FROM ?? DEFAULT_FROM;
  const html = renderEmailHtml(content);
  const text = renderEmailText(content);

  let sent = 0;
  for (let start = 0; start < recipients.length; start += BATCH_LIMIT) {
    const chunk = recipients.slice(start, start + BATCH_LIMIT);
    const { error } = await resend.batch.send(
      chunk.map(({ email }) => ({ from, to: email, subject: content.subject, html, text })),
    );
    if (error) console.error('[email] Resend batch failed:', error.message);
    else sent += chunk.length;
  }
  return sent;
}

// Members of a group who accept emails (admin client: profile emails are private).
async function groupRecipients(
  groupId: string,
): Promise<{ name: string; recipients: Recipient[] } | null> {
  const admin = createAdminClient();
  const [{ data: group }, { data: members }] = await Promise.all([
    admin.from('groups').select('name').eq('id', groupId).maybeSingle(),
    admin
      .from('group_members')
      .select('profiles!group_members_user_id_fkey(email, email_notifications)')
      .eq('group_id', groupId),
  ]);
  if (!group) return null;
  const recipients = (members ?? [])
    .map((member) => member.profiles)
    .filter((profile) => profile?.email_notifications && profile.email)
    .map((profile) => ({ email: profile!.email }));
  return { name: group.name, recipients };
}

/** "¡Ya se hizo el sorteo!" / "El sorteo se repitió" to every member who wants emails. */
export async function sendDrawEmails(groupId: string, redraw: boolean): Promise<void> {
  try {
    const target = await groupRecipients(groupId);
    if (!target) return;
    await sendAll(
      target.recipients,
      drawEmail(target.name, groupUrl(groupId), preferencesUrl(), redraw),
    );
  } catch (error) {
    console.error('[email] draw emails failed:', error);
  }
}

export type ReminderRow = { user_id: string; group_id: string; group_name: string };

/** "Faltan 2 días", grouped by group. Returns how many were sent. */
export async function sendReminderEmails(rows: ReminderRow[]): Promise<number> {
  if (rows.length === 0) return 0;
  try {
    const admin = createAdminClient();
    const { data: profiles } = await admin
      .from('profiles')
      .select('id, email, email_notifications')
      .in('id', [...new Set(rows.map((row) => row.user_id))]);
    const emailOf = new Map(
      (profiles ?? [])
        .filter((profile) => profile.email_notifications && profile.email)
        .map((profile) => [profile.id, profile.email]),
    );

    const byGroup = Map.groupBy(rows, (row) => row.group_id);
    let sent = 0;
    for (const [groupId, groupRows] of byGroup) {
      const recipients = groupRows
        .map((row) => emailOf.get(row.user_id))
        .filter((email): email is string => Boolean(email))
        .map((email) => ({ email }));
      sent += await sendAll(
        recipients,
        reminderEmail(groupRows[0].group_name, groupUrl(groupId), preferencesUrl()),
      );
    }
    return sent;
  } catch (error) {
    console.error('[email] reminder emails failed:', error);
    return 0;
  }
}
