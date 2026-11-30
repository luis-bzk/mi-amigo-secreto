-- ============================================================================
-- 11 · Unique participant names per group
-- "Luis", "luis", " LUIS " and "Luís" count as the same name inside a group.
-- ============================================================================

-- Canonical form used for comparison: trimmed, inner spaces collapsed, lower case,
-- accents on vowels removed (ñ is kept: "Peña" and "Pena" are different names).
create or replace function public.normalize_display_name(p_name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select translate(
    lower(regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g')),
    'áéíóúàèìòùäëïöüâêîôû',
    'aeiouaeiouaeiouaeiou'
  );
$$;

-- Hard guarantee (also under concurrent joins).
create unique index group_members_unique_name_idx
  on public.group_members (group_id, public.normalize_display_name(display_name));

-- Is the name already used in the group? (optionally ignoring one member: yourself)
create or replace function public.display_name_taken(p_group_id uuid, p_name text, p_except uuid default null)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members m
    where m.group_id = p_group_id
      and public.normalize_display_name(m.display_name) = public.normalize_display_name(p_name)
      and (p_except is null or m.user_id <> p_except)
  );
$$;

-- ---------------------------------------------------------------------------
-- join_group: same as migration 05 + NAME_TAKEN check
-- ---------------------------------------------------------------------------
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
    update public.groups g set status = 'closed' where g.id = v_group.id;
    perform public.notify(
      v_group.owner_id, v_group.id, 'group_closed',
      jsonb_build_object('group_name', v_group.name, 'reason', 'full')
    );
  end if;

  return v_group.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- update_my_member: same as migration 05 + NAME_TAKEN check (ignoring yourself)
-- ---------------------------------------------------------------------------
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

  if v_status <> 'drawn' and public.display_name_taken(p_group_id, p_display_name, v_uid) then
    perform public.app_error('NAME_TAKEN');
  end if;

  begin
    update public.group_members m set
      display_name = case when v_status = 'drawn' then m.display_name else trim(p_display_name) end,
      hint = trim(p_hint),
      interests = coalesce(p_interests, '{}'),
      avoid = nullif(trim(p_avoid), ''),
      clothing_size = nullif(trim(p_clothing_size), ''),
      shoe_size = nullif(trim(p_shoe_size), '')
    where m.group_id = p_group_id and m.user_id = v_uid;
  exception when unique_violation then
    perform public.app_error('NAME_TAKEN');
  end;
  if not found then
    perform public.app_error('MEMBER_NOT_FOUND');
  end if;
end;
$$;

-- Grants rule (migration 09): new helpers stay private; replaced RPCs keep their grants.
revoke execute on function public.normalize_display_name(text) from public, anon, authenticated;
revoke execute on function public.display_name_taken(uuid, text, uuid) from public, anon, authenticated;
