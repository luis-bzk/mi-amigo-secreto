-- ============================================================================
-- 06 · Draw and reveal RPCs
-- ============================================================================

-- Draw and redraw. A redraw requires the exact group name as confirmation.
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
  v_givers uuid[];
  v_receivers uuid[];
  v_n int;
  v_ok boolean;
  v_tries int := 0;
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

  select array_agg(m.user_id order by m.user_id) into v_givers
  from public.group_members m where m.group_id = p_group_id;
  v_n := coalesce(cardinality(v_givers), 0);
  if v_n < 3 then
    perform public.app_error('NOT_ENOUGH_MEMBERS');
  end if;

  -- Uniform derangement by rejection sampling: shuffle until nobody gets themselves
  -- (~2.7 tries on average). gen_random_uuid() uses a cryptographically secure RNG.
  loop
    v_tries := v_tries + 1;
    select array_agg(u order by gen_random_uuid()) into v_receivers from unnest(v_givers) as u;
    v_ok := true;
    for idx in 1..v_n loop
      if v_givers[idx] = v_receivers[idx] then
        v_ok := false;
        exit;
      end if;
    end loop;
    exit when v_ok;
    if v_tries > 1000 then
      perform public.app_error('DRAW_FAILED');
    end if;
  end loop;

  delete from public.assignments a where a.group_id = p_group_id;
  insert into public.assignments (group_id, giver_id, receiver_id)
  select p_group_id, v_givers[s.n], v_receivers[s.n]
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

create or replace function public.mark_shuffle_seen(p_group_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.group_members m
  set shuffle_seen_at = coalesce(m.shuffle_seen_at, now())
  where m.group_id = p_group_id and m.user_id = auth.uid();
$$;

-- Reveal (or show again) MY secret friend. Idempotent.
create or replace function public.reveal_assignment(p_group_id uuid)
returns table (
  display_name text,
  suit public.card_suit,
  hint text,
  interests text[],
  avoid text,
  clothing_size text,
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
    select m.display_name, m.suit, m.hint, m.interests, m.avoid, m.clothing_size, m.shoe_size
    from public.group_members m
    where m.group_id = p_group_id and m.user_id = v_receiver;
end;
$$;

-- (Owner) Who has already revealed their card. NEVER who got whom.
create or replace function public.get_reveal_status(p_group_id uuid)
returns table (user_id uuid, display_name text, revealed boolean)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.groups g where g.id = p_group_id and g.owner_id = auth.uid()) then
    perform public.app_error('NOT_OWNER');
  end if;
  return query
    select m.user_id, m.display_name, m.revealed_at is not null
    from public.group_members m
    where m.group_id = p_group_id
    order by m.joined_at;
end;
$$;
