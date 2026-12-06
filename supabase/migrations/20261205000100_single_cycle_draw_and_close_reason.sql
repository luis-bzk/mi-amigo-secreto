-- ============================================================================
-- 13 · (a) The draw is always ONE single chain (no mutual pairs, no loose circles).
--      (b) groups.closed_reason: a group closed by its deadline (or because it was full)
--          reopens by itself when the owner extends the deadline (or raises the maximum).
--          A group closed by hand stays closed.
-- Does NOT touch groups that are already 'drawn' or 'finished'.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- (b.1) Why a group is closed
-- ---------------------------------------------------------------------------
create type public.group_close_reason as enum ('deadline', 'manual', 'full');

alter table public.groups add column closed_reason public.group_close_reason;

comment on column public.groups.closed_reason is
  'Why status = closed: deadline (cron), manual (owner, or a draw undone), full (last seat taken). Null otherwise.';

-- Readable by members, like the other group columns.
grant select (closed_reason) on public.groups to authenticated;

-- (b.4) Backfill: only groups currently 'closed' without a reason.
-- Past deadline wins over full: that is the case the owner fixes by extending the date.
update public.groups g
set closed_reason = case
  when g.join_deadline < now() then 'deadline'::public.group_close_reason
  when (select count(*) from public.group_members m where m.group_id = g.id) >= g.max_members
    then 'full'::public.group_close_reason
  else null
end
where g.status = 'closed' and g.closed_reason is null;

-- ---------------------------------------------------------------------------
-- (a) draw_group: shuffle everyone once and give each person to the NEXT one
-- (the last one gives to the first). Always a single cycle through all members:
-- nobody gets themselves and, with 3+ people, nobody gets their own giver.
-- Every one of the (n-1)! possible chains is equally likely, so each person can
-- still get anyone else with the same probability. No retries needed.
-- Same signature, checks, notifications and events as before.
-- ---------------------------------------------------------------------------
create or replace function public.draw_group(p_group_id uuid, p_confirm_name text default null)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
  v_status public.group_status := public.effective_status(v_group);
  v_is_redraw boolean := v_status = 'drawn';
  v_order uuid[];
  v_n int;
begin
  if v_status = 'finished' then
    perform public.app_error('GROUP_FINISHED');
  end if;
  if v_is_redraw then
    if p_confirm_name is distinct from v_group.name then
      perform public.app_error('CONFIRM_MISMATCH');
    end if;
    if v_group.draw_count >= 4 then  -- 1 draw + 3 redraws
      perform public.app_error('REDRAW_LIMIT');
    end if;
  end if;

  -- Random order of the chain. gen_random_uuid() uses a cryptographically secure RNG.
  select array_agg(m.user_id order by gen_random_uuid()) into v_order
  from public.group_members m where m.group_id = p_group_id;
  v_n := coalesce(cardinality(v_order), 0);
  if v_n < 3 then
    perform public.app_error('NOT_ENOUGH_MEMBERS');
  end if;

  delete from public.assignments a where a.group_id = p_group_id;
  insert into public.assignments (group_id, giver_id, receiver_id)
  select p_group_id, v_order[s.n], v_order[(s.n % v_n) + 1]
  from generate_series(1, v_n) as s(n);

  update public.groups g
  set status = 'drawn', draw_count = g.draw_count + 1, drawn_at = now()
  where g.id = p_group_id;

  update public.group_members m
  set shuffle_seen_at = null, revealed_at = null
  where m.group_id = p_group_id;

  perform public.notify_members(
    p_group_id,
    case when v_is_redraw then 'redraw_done'::public.notification_type
         else 'draw_done'::public.notification_type end,
    jsonb_build_object('group_name', v_group.name)
  );
  insert into public.group_events (group_id, actor_id, type)
  values (p_group_id, auth.uid(), case when v_is_redraw then 'redrawn' else 'drawn' end);

  return v_group.draw_count + 1;
end;
$$;

-- ---------------------------------------------------------------------------
-- (b.3) update_group now returns the group's effective status after saving, so the
-- form can say "Inscripciones reabiertas hasta …". Changing the return type needs
-- drop + create (and the grants again: see migration 09).
-- ---------------------------------------------------------------------------
drop function public.update_group(uuid, text, text, timestamptz, timestamptz, text, numeric, numeric, text, int);

create function public.update_group(
  p_group_id uuid,
  p_name text,
  p_description text,
  p_event_at timestamptz,
  p_join_deadline timestamptz,
  p_location text,
  p_budget_min numeric,
  p_budget_max numeric,
  p_currency text,
  p_max_members int
)
returns public.group_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
  v_count int;
  v_saved public.groups;
begin
  if v_group.status in ('drawn', 'finished') then
    perform public.app_error('DRAW_ALREADY_DONE');
  end if;
  if p_event_at < p_join_deadline then
    perform public.app_error('EVENT_BEFORE_DEADLINE');
  end if;
  select count(*) into v_count from public.group_members m where m.group_id = p_group_id;
  if p_max_members < v_count then
    perform public.app_error('MAX_BELOW_CURRENT');
  end if;
  -- A NEW deadline must be in the future. An unchanged one may be past (editing the
  -- name of an already closed group must keep working). Minutes: the form has no seconds.
  if date_trunc('minute', p_join_deadline) is distinct from date_trunc('minute', v_group.join_deadline)
     and p_join_deadline <= now() then
    perform public.app_error('DEADLINE_IN_PAST');
  end if;

  update public.groups g set
    name = trim(p_name),
    description = nullif(trim(p_description), ''),
    event_at = p_event_at,
    join_deadline = p_join_deadline,
    location = nullif(trim(p_location), ''),
    budget_min = p_budget_min,
    budget_max = p_budget_max,
    currency = coalesce(p_currency, 'EUR'),
    max_members = p_max_members
  where g.id = p_group_id;

  -- Reopen by itself ONLY if it closed by deadline or because it was full, and now
  -- there is both time (future deadline) and room (fewer members than the maximum).
  -- Closed by hand ('manual') or without a known reason: stays closed.
  if v_group.status = 'closed'
     and v_group.closed_reason in ('deadline', 'full')
     and p_join_deadline > now()
     and v_count < p_max_members then
    update public.groups g set status = 'open', closed_reason = null where g.id = p_group_id;
  end if;

  select * into v_saved from public.groups g where g.id = p_group_id;
  return public.effective_status(v_saved);
end;
$$;

revoke execute on function
  public.update_group(uuid, text, text, timestamptz, timestamptz, text, numeric, numeric, text, int)
  from public, anon;
grant execute on function
  public.update_group(uuid, text, text, timestamptz, timestamptz, text, numeric, numeric, text, int)
  to authenticated;

-- ---------------------------------------------------------------------------
-- (b.2) Every place that closes a group records why. Same bodies as before otherwise.
-- ---------------------------------------------------------------------------

-- Open or close registrations (owner). Closing by hand → 'manual'; reopening clears it.
create or replace function public.set_group_open(p_group_id uuid, p_open boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
  v_count int;
begin
  if v_group.status in ('drawn', 'finished') then
    perform public.app_error('DRAW_ALREADY_DONE');
  end if;

  if p_open then
    if v_group.join_deadline <= now() then
      perform public.app_error('DEADLINE_IN_PAST');
    end if;
    select count(*) into v_count from public.group_members m where m.group_id = p_group_id;
    if v_count >= v_group.max_members then
      perform public.app_error('GROUP_FULL');
    end if;
    update public.groups g set status = 'open', closed_reason = null where g.id = p_group_id;
  else
    update public.groups g set status = 'closed', closed_reason = 'manual' where g.id = p_group_id;
    perform public.notify_members(
      p_group_id, 'group_closed',
      jsonb_build_object('group_name', v_group.name, 'reason', 'manual'),
      auth.uid()
    );
  end if;
end;
$$;

-- join_group: same as migration 11; the last seat closes the group with reason 'full'.
create or replace function public.join_group(
  p_token text,
  p_code text,
  p_display_name text,
  p_hint text,
  p_interests text[],
  p_avoid text,
  p_clothing_size text,
  p_shoe_size text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.require_uid();
  v_group public.groups;
  v_count int;
  v_suits constant public.card_suit[] := array['heart', 'spade', 'diamond', 'club']::public.card_suit[];
begin
  if p_code is not null then
    select * into v_group from public.groups g
    where g.join_code = public.normalize_code(p_code) for update;
  else
    select * into v_group from public.groups g
    where g.invite_token = p_token for update;
  end if;
  if not found then
    perform public.app_error('INVITE_INVALID');
  end if;

  if exists (select 1 from public.group_members m where m.group_id = v_group.id and m.user_id = v_uid) then
    return v_group.id;
  end if;
  if exists (select 1 from public.group_bans b where b.group_id = v_group.id and b.user_id = v_uid) then
    perform public.app_error('BANNED');
  end if;
  if public.effective_status(v_group) <> 'open' then
    perform public.app_error('GROUP_CLOSED');
  end if;

  select count(*) into v_count from public.group_members m where m.group_id = v_group.id;
  if v_count >= v_group.max_members then
    perform public.app_error('GROUP_FULL');
  end if;

  if public.display_name_taken(v_group.id, p_display_name) then
    perform public.app_error('NAME_TAKEN');
  end if;

  begin
    insert into public.group_members (
      group_id, user_id, display_name, hint, interests, avoid, clothing_size, shoe_size, suit
    )
    values (
      v_group.id, v_uid, trim(p_display_name), trim(p_hint), coalesce(p_interests, '{}'),
      nullif(trim(p_avoid), ''), nullif(trim(p_clothing_size), ''), nullif(trim(p_shoe_size), ''),
      v_suits[(v_count % 4) + 1]
    );
  exception when unique_violation then
    perform public.app_error('NAME_TAKEN');
  end;

  insert into public.group_events (group_id, actor_id, type) values (v_group.id, v_uid, 'joined');
  perform public.notify(v_uid, v_group.id, 'joined_group', jsonb_build_object('group_name', v_group.name));
  perform public.notify(
    v_group.owner_id, v_group.id, 'member_joined',
    jsonb_build_object('group_name', v_group.name, 'member_name', trim(p_display_name))
  );

  if v_count + 1 >= v_group.max_members then
    update public.groups g set status = 'closed', closed_reason = 'full' where g.id = v_group.id;
    perform public.notify(
      v_group.owner_id, v_group.id, 'group_closed',
      jsonb_build_object('group_name', v_group.name, 'reason', 'full')
    );
  end if;

  return v_group.id;
end;
$$;

-- prepare_account_deletion: same as migration 07; an undone draw leaves the group
-- closed with reason 'manual' (the owner decides when to reopen or redraw).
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
      update public.groups g
      set status = 'closed', closed_reason = 'manual', drawn_at = null
      where g.id = r.id;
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

-- run_daily_maintenance: same as migration 07; groups closed by the cron get 'deadline'.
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
    update public.groups g set status = 'closed', closed_reason = 'deadline'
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
