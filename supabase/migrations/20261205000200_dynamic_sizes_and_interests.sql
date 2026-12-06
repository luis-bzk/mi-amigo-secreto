-- ============================================================================
-- 14 · Dynamic card form
--   (a) More interests (still max 5 per card).
--   (b) The organizer decides which sizes make sense for the gifts:
--       groups.size_fields ⊆ {top, bottom, shoes}. Empty = no clothes.
--       Each enabled size is REQUIRED on the cards of that group.
--       Columns: clothing_size = top (kept name), bottom_size (new), shoe_size.
--   Existing groups: size_fields is backfilled from what their members already filled,
--   so nobody is suddenly asked for a size nobody used before.
-- Signature changes need drop + create, and the grants again (rule of migration 09).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- (a) Interests: same check, longer list. Keep it in sync with
-- src/features/members/interests.ts (a test reads the LAST migration that defines it).
-- ---------------------------------------------------------------------------
alter table public.group_members drop constraint group_members_interests_check;
alter table public.group_members add constraint group_members_interests_check check (
  cardinality(interests) <= 5
  and interests <@ array[
    'lectura', 'videojuegos', 'plantas', 'cafe', 'te', 'dulces', 'musica', 'deporte', 'arte',
    'cocina', 'viajes', 'cine', 'tecnologia', 'moda', 'manualidades', 'mascotas',
    'juegos-de-mesa', 'fotografia',
    'naturaleza', 'camping', 'ciclismo', 'futbol', 'vino', 'cerveza', 'cocteles', 'hogar',
    'belleza', 'joyeria', 'podcasts', 'puzzles', 'idiomas', 'astronomia', 'teatro', 'escritura'
  ]::text[]
);

-- ---------------------------------------------------------------------------
-- (b) Sizes
-- ---------------------------------------------------------------------------
alter table public.groups
  add column size_fields text[] not null default '{}'
  constraint groups_size_fields_check check (size_fields <@ array['top', 'bottom', 'shoes']::text[]);
comment on column public.groups.size_fields is
  'Sizes the members must give for clothes gifts: top, bottom, shoes. Empty = no clothes.';
grant select (size_fields) on public.groups to authenticated;

alter table public.group_members
  add column bottom_size text constraint group_members_bottom_size_check check (char_length(bottom_size) <= 10);
-- Like the other card fields, bottom_size is NOT readable by other members (only via RPCs).

-- Backfill every group (drawn/finished too: otherwise their revealed cards would hide the
-- sizes members already gave). Only adds what is already in use; never deletes data.
update public.groups g
set size_fields = array_remove(array[
  case when exists (select 1 from public.group_members m where m.group_id = g.id and m.clothing_size is not null)
    then 'top' end,
  case when exists (select 1 from public.group_members m where m.group_id = g.id and m.shoe_size is not null)
    then 'shoes' end
], null);

-- Canonical order + only known values (top, bottom, shoes).
create function public.normalize_size_fields(p_fields text[])
returns text[]
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_agg(f order by o), '{}')
  from unnest(array['top', 'bottom', 'shoes']) with ordinality as t(f, o)
  where f = any(coalesce(p_fields, '{}'));
$$;

-- Every enabled size is required on the card.
create function public.require_sizes(p_fields text[], p_top text, p_bottom text, p_shoes text)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if ('top' = any(p_fields) and nullif(trim(p_top), '') is null)
     or ('bottom' = any(p_fields) and nullif(trim(p_bottom), '') is null)
     or ('shoes' = any(p_fields) and nullif(trim(p_shoes), '') is null) then
    perform public.app_error('SIZE_REQUIRED');
  end if;
end;
$$;

-- Internal helpers: not part of the public API.
revoke execute on function public.normalize_size_fields(text[]) from public, anon, authenticated;
revoke execute on function public.require_sizes(text[], text, text, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- create_group: + p_size_fields, + p_bottom_size
-- ---------------------------------------------------------------------------
drop function public.create_group(text, text, timestamptz, timestamptz, text, numeric, numeric, text, int, text, text, text[], text, text, text);

create function public.create_group(
  p_name text,
  p_description text,
  p_event_at timestamptz,
  p_join_deadline timestamptz,
  p_location text,
  p_budget_min numeric,
  p_budget_max numeric,
  p_currency text,
  p_max_members int,
  p_size_fields text[],
  p_display_name text,
  p_hint text,
  p_interests text[],
  p_avoid text,
  p_clothing_size text,
  p_bottom_size text,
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
  v_fields text[] := public.normalize_size_fields(p_size_fields);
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
  perform public.require_sizes(v_fields, p_clothing_size, p_bottom_size, p_shoe_size);

  insert into public.groups (
    owner_id, name, description, event_at, join_deadline, location,
    budget_min, budget_max, currency, max_members, size_fields, join_code, invite_token
  )
  values (
    v_uid, trim(p_name), nullif(trim(p_description), ''), p_event_at, p_join_deadline,
    nullif(trim(p_location), ''), p_budget_min, p_budget_max, coalesce(p_currency, 'EUR'),
    p_max_members, v_fields, public.generate_join_code(), public.generate_invite_token()
  )
  returning id into v_group_id;

  -- The owner also plays: their card is created at the same time.
  insert into public.group_members (
    group_id, user_id, display_name, hint, interests, avoid,
    clothing_size, bottom_size, shoe_size, suit
  )
  values (
    v_group_id, v_uid, trim(p_display_name), trim(p_hint), coalesce(p_interests, '{}'),
    nullif(trim(p_avoid), ''),
    case when 'top' = any(v_fields) then nullif(trim(p_clothing_size), '') end,
    case when 'bottom' = any(v_fields) then nullif(trim(p_bottom_size), '') end,
    case when 'shoes' = any(v_fields) then nullif(trim(p_shoe_size), '') end,
    'heart'
  );

  insert into public.group_events (group_id, actor_id, type) values (v_group_id, v_uid, 'created');
  return v_group_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- update_group: + p_size_fields (same reopen rules as migration 20261205000100)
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
  p_max_members int,
  p_size_fields text[]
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
    max_members = p_max_members,
    size_fields = public.normalize_size_fields(p_size_fields)
  where g.id = p_group_id;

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

-- ---------------------------------------------------------------------------
-- get_invite_preview: + size_fields (the join form shows only those sizes)
-- ---------------------------------------------------------------------------
drop function public.get_invite_preview(text, text);

create function public.get_invite_preview(p_token text default null, p_code text default null)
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
  size_fields text[],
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
      null::timestamptz, null::text, null::numeric, null::numeric, null::text, null::text[],
      'invalid'::text;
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
    v_group.size_fields,
    v_reason;
end;
$$;

-- ---------------------------------------------------------------------------
-- join_group: + p_bottom_size, sizes required per group (rest as 20261205000100)
-- ---------------------------------------------------------------------------
drop function public.join_group(text, text, text, text, text[], text, text, text);

create function public.join_group(
  p_token text,
  p_code text,
  p_display_name text,
  p_hint text,
  p_interests text[],
  p_avoid text,
  p_clothing_size text,
  p_bottom_size text,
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
  perform public.require_sizes(v_group.size_fields, p_clothing_size, p_bottom_size, p_shoe_size);

  begin
    insert into public.group_members (
      group_id, user_id, display_name, hint, interests, avoid,
      clothing_size, bottom_size, shoe_size, suit
    )
    values (
      v_group.id, v_uid, trim(p_display_name), trim(p_hint), coalesce(p_interests, '{}'),
      nullif(trim(p_avoid), ''),
      case when 'top' = any(v_group.size_fields) then nullif(trim(p_clothing_size), '') end,
      case when 'bottom' = any(v_group.size_fields) then nullif(trim(p_bottom_size), '') end,
      case when 'shoes' = any(v_group.size_fields) then nullif(trim(p_shoe_size), '') end,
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

-- ---------------------------------------------------------------------------
-- get_my_member: + bottom_size
-- ---------------------------------------------------------------------------
drop function public.get_my_member(uuid);

create function public.get_my_member(p_group_id uuid)
returns table (
  display_name text,
  hint text,
  interests text[],
  avoid text,
  clothing_size text,
  bottom_size text,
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
  select m.display_name, m.hint, m.interests, m.avoid, m.clothing_size, m.bottom_size, m.shoe_size,
         m.suit, m.shuffle_seen_at is not null, m.revealed_at is not null
  from public.group_members m
  where m.group_id = p_group_id and m.user_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- update_my_member: + p_bottom_size, sizes required per group (rest as migration 11)
-- ---------------------------------------------------------------------------
drop function public.update_my_member(uuid, text, text, text[], text, text, text);

create function public.update_my_member(
  p_group_id uuid,
  p_display_name text,
  p_hint text,
  p_interests text[],
  p_avoid text,
  p_clothing_size text,
  p_bottom_size text,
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
  v_fields text[];
begin
  select g.status, g.size_fields into v_status, v_fields from public.groups g where g.id = p_group_id;
  if v_status = 'finished' then
    perform public.app_error('GROUP_FINISHED');
  end if;

  if v_status <> 'drawn' and public.display_name_taken(p_group_id, p_display_name, v_uid) then
    perform public.app_error('NAME_TAKEN');
  end if;
  perform public.require_sizes(coalesce(v_fields, '{}'), p_clothing_size, p_bottom_size, p_shoe_size);

  begin
    update public.group_members m set
      display_name = case when v_status = 'drawn' then m.display_name else trim(p_display_name) end,
      hint = trim(p_hint),
      interests = coalesce(p_interests, '{}'),
      avoid = nullif(trim(p_avoid), ''),
      clothing_size = case when 'top' = any(v_fields) then nullif(trim(p_clothing_size), '') end,
      bottom_size = case when 'bottom' = any(v_fields) then nullif(trim(p_bottom_size), '') end,
      shoe_size = case when 'shoes' = any(v_fields) then nullif(trim(p_shoe_size), '') end
    where m.group_id = p_group_id and m.user_id = v_uid;
  exception when unique_violation then
    perform public.app_error('NAME_TAKEN');
  end;
  if not found then
    perform public.app_error('MEMBER_NOT_FOUND');
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- reveal_assignment: + bottom_size; only the sizes the group asks for
-- ---------------------------------------------------------------------------
drop function public.reveal_assignment(uuid);

create function public.reveal_assignment(p_group_id uuid)
returns table (
  display_name text,
  suit public.card_suit,
  hint text,
  interests text[],
  avoid text,
  clothing_size text,
  bottom_size text,
  shoe_size text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.require_uid();
  v_receiver uuid;
begin
  select a.receiver_id into v_receiver
  from public.assignments a
  where a.group_id = p_group_id and a.giver_id = v_uid;
  if v_receiver is null then
    perform public.app_error('NO_ASSIGNMENT');
  end if;

  update public.group_members m
  set revealed_at = coalesce(m.revealed_at, now()),
      shuffle_seen_at = coalesce(m.shuffle_seen_at, now())
  where m.group_id = p_group_id and m.user_id = v_uid;

  return query
    select m.display_name, m.suit, m.hint, m.interests, m.avoid,
           case when 'top' = any(g.size_fields) then m.clothing_size end,
           case when 'bottom' = any(g.size_fields) then m.bottom_size end,
           case when 'shoes' = any(g.size_fields) then m.shoe_size end
    from public.group_members m
    join public.groups g on g.id = m.group_id
    where m.group_id = p_group_id and m.user_id = v_receiver;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants for the recreated functions (CREATE FUNCTION grants EXECUTE to PUBLIC).
-- ---------------------------------------------------------------------------
revoke execute on function
  public.create_group(text, text, timestamptz, timestamptz, text, numeric, numeric, text, int, text[], text, text, text[], text, text, text, text),
  public.update_group(uuid, text, text, timestamptz, timestamptz, text, numeric, numeric, text, int, text[]),
  public.get_invite_preview(text, text),
  public.join_group(text, text, text, text, text[], text, text, text, text),
  public.get_my_member(uuid),
  public.update_my_member(uuid, text, text, text[], text, text, text, text),
  public.reveal_assignment(uuid)
from public, anon;

grant execute on function
  public.create_group(text, text, timestamptz, timestamptz, text, numeric, numeric, text, int, text[], text, text, text[], text, text, text, text),
  public.update_group(uuid, text, text, timestamptz, timestamptz, text, numeric, numeric, text, int, text[]),
  public.get_invite_preview(text, text),
  public.join_group(text, text, text, text, text[], text, text, text, text),
  public.get_my_member(uuid),
  public.update_my_member(uuid, text, text, text[], text, text, text, text),
  public.reveal_assignment(uuid)
to authenticated;
