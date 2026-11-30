-- ============================================================================
-- 04 · Group RPCs: create and manage groups (owner actions)
-- ============================================================================

create or replace function public.create_group(
  p_name text,
  p_description text,
  p_event_at timestamptz,
  p_join_deadline timestamptz,
  p_location text,
  p_budget_min numeric,
  p_budget_max numeric,
  p_currency text,
  p_max_members int,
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
  v_group_id uuid;
begin
  if p_join_deadline <= now() then
    perform public.app_error('DEADLINE_IN_PAST');
  end if;
  if p_event_at < p_join_deadline then
    perform public.app_error('EVENT_BEFORE_DEADLINE');
  end if;
  if (select count(*) from public.groups g where g.owner_id = v_uid and g.status <> 'finished') >= 10 then
    perform public.app_error('TOO_MANY_GROUPS');
  end if;

  insert into public.groups (
    owner_id, name, description, event_at, join_deadline, location,
    budget_min, budget_max, currency, max_members, join_code, invite_token
  )
  values (
    v_uid, trim(p_name), nullif(trim(p_description), ''), p_event_at, p_join_deadline,
    nullif(trim(p_location), ''), p_budget_min, p_budget_max, coalesce(p_currency, 'EUR'),
    p_max_members, public.generate_join_code(), public.generate_invite_token()
  )
  returning id into v_group_id;

  -- The owner also plays: their card is created at the same time.
  insert into public.group_members (
    group_id, user_id, display_name, hint, interests, avoid, clothing_size, shoe_size, suit
  )
  values (
    v_group_id, v_uid, trim(p_display_name), trim(p_hint), coalesce(p_interests, '{}'),
    nullif(trim(p_avoid), ''), nullif(trim(p_clothing_size), ''), nullif(trim(p_shoe_size), ''),
    'heart'
  );

  insert into public.group_events (group_id, actor_id, type) values (v_group_id, v_uid, 'created');
  return v_group_id;
end;
$$;

create or replace function public.update_group(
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
  if p_event_at < p_join_deadline then
    perform public.app_error('EVENT_BEFORE_DEADLINE');
  end if;
  select count(*) into v_count from public.group_members m where m.group_id = p_group_id;
  if p_max_members < v_count then
    perform public.app_error('MAX_BELOW_CURRENT');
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
end;
$$;

-- Open or close registrations.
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
    update public.groups g set status = 'open' where g.id = p_group_id;
  else
    update public.groups g set status = 'closed' where g.id = p_group_id;
    perform public.notify_members(
      p_group_id, 'group_closed',
      jsonb_build_object('group_name', v_group.name, 'reason', 'manual'),
      auth.uid()
    );
  end if;
end;
$$;

-- Read the invite link token and join code (owner only).
create or replace function public.get_group_invite(p_group_id uuid)
returns table (join_code text, invite_token text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
    select g.join_code, g.invite_token
    from public.groups g
    where g.id = p_group_id and g.owner_id = auth.uid();
  if not found then
    perform public.app_error('NOT_OWNER');
  end if;
end;
$$;

-- Regenerate the link and/or the code: p_kind = 'code' | 'link' | 'both'.
create or replace function public.regenerate_invite(p_group_id uuid, p_kind text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
begin
  if p_kind not in ('code', 'link', 'both') then
    perform public.app_error('INVALID_INPUT');
  end if;
  update public.groups g set
    join_code = case when p_kind in ('code', 'both') then public.generate_join_code() else g.join_code end,
    invite_token = case when p_kind in ('link', 'both') then public.generate_invite_token() else g.invite_token end
  where g.id = v_group.id;
end;
$$;

-- Kick a member (also bans them).
create or replace function public.kick_member(p_group_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
begin
  if p_user_id = v_group.owner_id then
    perform public.app_error('CANNOT_KICK_OWNER');
  end if;
  if v_group.status in ('drawn', 'finished') then
    perform public.app_error('DRAW_ALREADY_DONE');
  end if;

  delete from public.group_members m where m.group_id = p_group_id and m.user_id = p_user_id;
  if not found then
    perform public.app_error('MEMBER_NOT_FOUND');
  end if;

  insert into public.group_bans (group_id, user_id, banned_by)
  values (p_group_id, p_user_id, auth.uid())
  on conflict do nothing;

  perform public.notify(p_user_id, p_group_id, 'kicked', jsonb_build_object('group_name', v_group.name));
  insert into public.group_events (group_id, actor_id, type) values (p_group_id, auth.uid(), 'kicked');
end;
$$;

create or replace function public.list_bans(p_group_id uuid)
returns table (user_id uuid, full_name text, banned_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_owned_group(p_group_id);
  return query
    select b.user_id, p.full_name, b.banned_at
    from public.group_bans b
    join public.profiles p on p.id = b.user_id
    where b.group_id = p_group_id
    order by b.banned_at desc;
end;
$$;

create or replace function public.unban_member(p_group_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_owned_group(p_group_id);
  delete from public.group_bans b where b.group_id = p_group_id and b.user_id = p_user_id;
end;
$$;

-- Leave a group (participant, before the draw).
create or replace function public.leave_group(p_group_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.require_uid();
  v_group public.groups;
  v_name text;
begin
  select * into v_group from public.groups g where g.id = p_group_id for update;
  if not found then
    perform public.app_error('GROUP_NOT_FOUND');
  end if;
  if v_group.owner_id = v_uid then
    perform public.app_error('OWNER_CANNOT_LEAVE');
  end if;
  if v_group.status in ('drawn', 'finished') then
    perform public.app_error('DRAW_ALREADY_DONE');
  end if;

  delete from public.group_members m
  where m.group_id = p_group_id and m.user_id = v_uid
  returning m.display_name into v_name;
  if v_name is null then
    perform public.app_error('MEMBER_NOT_FOUND');
  end if;

  perform public.notify(
    v_group.owner_id, p_group_id, 'member_left',
    jsonb_build_object('group_name', v_group.name, 'member_name', v_name)
  );
end;
$$;

-- Delete the group (the owner must type the exact name).
create or replace function public.delete_group(p_group_id uuid, p_confirm_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
begin
  if p_confirm_name is distinct from v_group.name then
    perform public.app_error('CONFIRM_MISMATCH');
  end if;

  insert into public.notifications (user_id, group_id, type, payload)
  select m.user_id, null, 'group_deleted', jsonb_build_object('group_name', v_group.name)
  from public.group_members m
  where m.group_id = p_group_id and m.user_id <> v_group.owner_id;

  delete from public.groups g where g.id = p_group_id;
end;
$$;
