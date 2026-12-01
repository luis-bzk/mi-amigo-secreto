-- ============================================================================
-- 12 · get_my_groups_impact(): what deleting my account would do to my groups
-- (same rules as prepare_account_deletion, read-only)
-- ============================================================================

create or replace function public.get_my_groups_impact()
returns table (group_name text, impact text)
language sql
stable
security definer
set search_path = ''
as $$
  select g.name,
         case
           when g.owner_id = auth.uid() then 'deleted'      -- groups I organize disappear
           when g.status = 'drawn' then 'draw_undone'       -- their draw is undone
           else 'left'                                      -- I simply leave
         end
  from public.group_members m
  join public.groups g on g.id = m.group_id
  where m.user_id = auth.uid()
  order by g.created_at;
$$;

-- Grants rule (see migration 09): explicit allow-list for every new function.
revoke execute on function public.get_my_groups_impact() from public, anon;
grant execute on function public.get_my_groups_impact() to authenticated;
