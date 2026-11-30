-- ============================================================================
-- 10 · my_groups(): everything the Home list needs, in one call
-- (includes MY reveal flag, which is not readable column-wise from the client)
-- ============================================================================

create or replace function public.my_groups()
returns table (
  id uuid,
  name text,
  event_at timestamptz,
  join_deadline timestamptz,
  status public.group_status,
  max_members int,
  member_count int,
  is_owner boolean,
  revealed boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    g.id,
    g.name,
    g.event_at,
    g.join_deadline,
    public.effective_status(g),
    g.max_members,
    (select count(*)::int from public.group_members x where x.group_id = g.id),
    g.owner_id = auth.uid(),
    me.revealed_at is not null
  from public.group_members me
  join public.groups g on g.id = me.group_id
  where me.user_id = auth.uid();
$$;

-- Grants rule (see migration 09): explicit allow-list for every new function.
revoke execute on function public.my_groups() from public, anon;
grant execute on function public.my_groups() to authenticated;
