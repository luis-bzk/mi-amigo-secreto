'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/queries';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { summarizeImpact, type DeletionImpact } from './impact';
import { profileSchema, type ProfileFormValues } from './schemas';

export async function updateProfile(input: ProfileFormValues): Promise<Result> {
  const user = await getCurrentUser();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return fail('INVALID_INPUT', 'Revisa tu nombre.');

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ full_name: parsed.data.fullName })
    .eq('id', user.id);
  if (error) return failFromDbError(error);
  revalidatePath('/', 'layout');
  return ok();
}

export async function setEmailNotifications(enabled: boolean): Promise<Result> {
  const user = await getCurrentUser();
  if (!z.boolean().safeParse(enabled).success) return fail('INVALID_INPUT', 'Valor no válido.');

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ email_notifications: enabled })
    .eq('id', user.id);
  return error ? failFromDbError(error) : ok();
}

// Shown BEFORE confirming, so the person knows exactly what will happen.
export async function getDeletionImpact(): Promise<Result<DeletionImpact>> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_my_groups_impact');
  if (error || !data) return failFromDbError(error);
  return ok(summarizeImpact(data));
}

// 1. With MY session: undo draws, delete my groups, notify people (auth.uid() is right).
// 2. With the secret key: delete the auth user; ON DELETE CASCADE removes the rest.
// If step 2 fails, step 1 is safe to repeat: the person just tries again.
export async function deleteAccount(): Promise<Result> {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { error: prepareError } = await supabase.rpc('prepare_account_deletion');
  if (prepareError) return failFromDbError(prepareError);

  const { error: deleteError } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error('[account] deleteUser failed:', deleteError.message);
    return fail('DELETE_FAILED', 'No pudimos eliminar tu cuenta. Inténtalo de nuevo.');
  }

  // The session no longer exists on the server: just clear the local cookies.
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/login?deleted=1');
}
