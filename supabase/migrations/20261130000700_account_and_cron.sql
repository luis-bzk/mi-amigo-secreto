-- ============================================================================
-- 07 · Account deletion and daily maintenance
-- ============================================================================

-- Called BEFORE deleting the auth user. Undoes affected draws and notifies people.
create or replace function public.prepare_account_deletion()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.require_uid();
  r record;
begin
  -- Groups I own: deleted, everyone else is told.
  for r in select g.* from public.groups g where g.owner_id = v_uid for update loop
    insert into public.notifications (user_id, group_id, type, payload)
    select m.user_id, null, 'group_deleted',
           jsonb_build_object('group_name', r.name, 'reason', 'owner_deleted')
    from public.group_members m
    where m.group_id = r.id and m.user_id <> v_uid;
    delete from public.groups g where g.id = r.id;
  end loop;

  -- Groups I play in.
  for r in
    select g.id, g.name, g.status, g.owner_id, m.display_name as my_name
    from public.group_members m
    join public.groups g on g.id = m.group_id
    where m.user_id = v_uid
    for update of g
  loop
    if r.status = 'drawn' then
      delete from public.assignments a where a.group_id = r.id;
      update public.groups g set status = 'closed', drawn_at = null where g.id = r.id;
      update public.group_members m set shuffle_seen_at = null, revealed_at = null where m.group_id = r.id;
      perform public.notify_members(
        r.id, 'draw_undone',
        jsonb_build_object('group_name', r.name, 'member_name', r.my_name),
        v_uid
      );
    elsif r.status in ('open', 'closed') then
      perform public.notify(
        r.owner_id, r.id, 'member_left',
        jsonb_build_object('group_name', r.name, 'member_name', r.my_name)
      );
    end if;
    delete from public.group_members m where m.group_id = r.id and m.user_id = v_uid;
  end loop;
end;
$$;

-- Daily maintenance. Called ONLY by the cron route with the secret key (service_role).
-- Returns the reminder recipients so the route can send the emails.
create or replace function public.run_daily_maintenance()
returns table (user_id uuid, group_id uuid, group_name text, event_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
begin
  -- 1. Close groups whose deadline passed.
  for r in
    update public.groups g set status = 'closed'
    where g.status = 'open' and g.join_deadline < now()
    returning g.id, g.owner_id, g.name
  loop
    perform public.notify(
      r.owner_id, r.id, 'group_closed',
      jsonb_build_object('group_name', r.name, 'reason', 'deadline')
    );
  end loop;

  -- 2. Finish groups whose event was more than a day ago.
  update public.groups g set status = 'finished'
  where g.status = 'drawn' and g.event_at < now() - interval '1 day';

  -- 3. "2 days left" reminder (once per group).
  return query
  with targets as (
    select g.id, g.name, g.event_at
    from public.groups g
    where g.status = 'drawn'
      and g.event_at between now() + interval '1 day' and now() + interval '2 days'
      and not exists (
        select 1 from public.notifications n
        where n.group_id = g.id and n.type = 'event_reminder'
      )
  ),
  inserted as (
    insert into public.notifications (user_id, group_id, type, payload)
    select m.user_id, t.id, 'event_reminder',
           jsonb_build_object('group_name', t.name, 'event_at', t.event_at)
    from targets t
    join public.group_members m on m.group_id = t.id
    returning notifications.user_id as uid, notifications.group_id as gid
  )
  select i.uid, i.gid, t.name, t.event_at
  from inserted i
  join targets t on t.id = i.gid;

  -- 4. Cleanup.
  delete from public.join_attempts a where a.attempted_at < now() - interval '1 day';
end;
$$;
