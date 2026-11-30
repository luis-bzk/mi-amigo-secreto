-- ============================================================================
-- 05 · Join RPCs: invite preview, join, my card
-- ============================================================================

-- Data for the confirmation pop-up. Does NOT raise when the code is unknown:
-- it returns reason = 'invalid' so the attempt is committed (rate limiting works).
create or replace function public.get_invite_preview(p_token text default null, p_code text default null)
returns table (
  group_id uuid,
  name text,
  owner_name text,
  member_count int,
  max_members int,
  event_at timestamptz,
  join_deadline timestamptz,
  location text,
  budget_min numeric,
  budget_max numeric,
  currency text,
  reason text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.require_uid();
  v_group public.groups;
  v_count int;
  v_reason text := 'ok';
begin
  if p_code is not null then
    -- At most 10 code attempts every 10 minutes per user.
    if (
      select count(*) from public.join_attempts a
      where a.user_id = v_uid and a.attempted_at > now() - interval '10 minutes'
    ) >= 10 then
      perform public.app_error('RATE_LIMITED');
    end if;
    insert into public.join_attempts (user_id) values (v_uid);
    select * into v_group from public.groups g where g.join_code = public.normalize_code(p_code);
  elsif p_token is not null then
    select * into v_group from public.groups g where g.invite_token = p_token;
  end if;

  if v_group.id is null then
    return query select
      null::uuid, null::text, null::text, null::int, null::int, null::timestamptz,
      null::timestamptz, null::text, null::numeric, null::numeric, null::text, 'invalid'::text;
    return;
  end if;

  select count(*) into v_count from public.group_members m where m.group_id = v_group.id;

  if exists (select 1 from public.group_members m where m.group_id = v_group.id and m.user_id = v_uid) then
    v_reason := 'already_member';
  elsif exists (select 1 from public.group_bans b where b.group_id = v_group.id and b.user_id = v_uid) then
    v_reason := 'banned';
  elsif public.effective_status(v_group) <> 'open' then
    v_reason := 'closed';
  elsif v_count >= v_group.max_members then
    v_reason := 'full';
  end if;

  return query select
    v_group.id,
    v_group.name,
    (select m.display_name from public.group_members m
      where m.group_id = v_group.id and m.user_id = v_group.owner_id),
    v_count,
    v_group.max_members,
    v_group.event_at,
    v_group.join_deadline,
    v_group.location,
    v_group.budget_min,
    v_group.budget_max,
    v_group.currency,
    v_reason;
end;
$$;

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
  -- FOR UPDATE serializes joins with each other and with the draw (no overbooking).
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

  -- Idempotent: already a member means nothing to do.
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

  insert into public.group_members (
    group_id, user_id, display_name, hint, interests, avoid, clothing_size, shoe_size, suit
  )
  values (
    v_group.id, v_uid, trim(p_display_name), trim(p_hint), coalesce(p_interests, '{}'),
    nullif(trim(p_avoid), ''), nullif(trim(p_clothing_size), ''), nullif(trim(p_shoe_size), ''),
    v_suits[(v_count % 4) + 1]
  );

  insert into public.group_events (group_id, actor_id, type) values (v_group.id, v_uid, 'joined');
  perform public.notify(v_uid, v_group.id, 'joined_group', jsonb_build_object('group_name', v_group.name));
  perform public.notify(
    v_group.owner_id, v_group.id, 'member_joined',
    jsonb_build_object('group_name', v_group.name, 'member_name', trim(p_display_name))
  );

  -- Full: registrations close by themselves.
  if v_count + 1 >= v_group.max_members then
    update public.groups g set status = 'closed' where g.id = v_group.id;
    perform public.notify(
      v_group.owner_id, v_group.id, 'group_closed',
      jsonb_build_object('group_name', v_group.name, 'reason', 'full')
    );
  end if;

  return v_group.id;
end;
$$;

-- My full card in a group, including the reveal flow flags.
create or replace function public.get_my_member(p_group_id uuid)
returns table (
  display_name text,
  hint text,
  interests text[],
  avoid text,
  clothing_size text,
  shoe_size text,
  suit public.card_suit,
  shuffle_seen boolean,
  revealed boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select m.display_name, m.hint, m.interests, m.avoid, m.clothing_size, m.shoe_size, m.suit,
         m.shuffle_seen_at is not null, m.revealed_at is not null
  from public.group_members m
  where m.group_id = p_group_id and m.user_id = auth.uid();
$$;

-- Edit my card. After the draw only the hints can change, not the name.
create or replace function public.update_my_member(
  p_group_id uuid,
  p_display_name text,
  p_hint text,
  p_interests text[],
  p_avoid text,
  p_clothing_size text,
  p_shoe_size text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.require_uid();
  v_status public.group_status;
begin
  select g.status into v_status from public.groups g where g.id = p_group_id;
  if v_status = 'finished' then
    perform public.app_error('GROUP_FINISHED');
  end if;

  update public.group_members m set
    display_name = case when v_status = 'drawn' then m.display_name else trim(p_display_name) end,
    hint = trim(p_hint),
    interests = coalesce(p_interests, '{}'),
    avoid = nullif(trim(p_avoid), ''),
    clothing_size = nullif(trim(p_clothing_size), ''),
    shoe_size = nullif(trim(p_shoe_size), '')
  where m.group_id = p_group_id and m.user_id = v_uid;
  if not found then
    perform public.app_error('MEMBER_NOT_FOUND');
  end if;
end;
$$;
