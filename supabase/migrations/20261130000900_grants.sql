-- ============================================================================
-- 09 · Function grants (allow-list)
--
-- Postgres grants EXECUTE on new functions to PUBLIC globally, and that cannot be
-- revoked per schema. So: revoke everything here, then grant only the public API.
-- RULE: every new function in a later migration must be revoked/granted explicitly.
-- ============================================================================

revoke execute on all functions in schema public from public, anon, authenticated;

-- Used by RLS policies and as a PostgREST virtual column.
grant execute on function public.is_group_member(uuid) to authenticated;
grant execute on function public.effective_status(public.groups) to authenticated;

-- Public RPC API (all of them validate auth.uid() and permissions inside).
grant execute on function
  public.create_group(text, text, timestamptz, timestamptz, text, numeric, numeric, text, int, text, text, text[], text, text, text),
  public.update_group(uuid, text, text, timestamptz, timestamptz, text, numeric, numeric, text, int),
  public.set_group_open(uuid, boolean),
  public.get_group_invite(uuid),
  public.regenerate_invite(uuid, text),
  public.kick_member(uuid, uuid),
  public.list_bans(uuid),
  public.unban_member(uuid, uuid),
  public.leave_group(uuid),
  public.delete_group(uuid, text),
  public.get_invite_preview(text, text),
  public.join_group(text, text, text, text, text[], text, text, text),
  public.get_my_member(uuid),
  public.update_my_member(uuid, text, text, text[], text, text, text),
  public.draw_group(uuid, text),
  public.mark_shuffle_seen(uuid),
  public.reveal_assignment(uuid),
  public.get_reveal_status(uuid),
  public.prepare_account_deletion()
to authenticated;

-- Cron only (secret key).
grant execute on function public.run_daily_maintenance() to service_role;

-- Internal helpers stay private: app_error, require_uid, generate_join_code,
-- generate_invite_token, normalize_code, notify, notify_members, lock_owned_group,
-- handle_new_user. They run inside the security definer functions above.
