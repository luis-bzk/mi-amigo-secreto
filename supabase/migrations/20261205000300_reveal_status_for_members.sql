-- Every member (not only the owner) can see who already saw their card after the draw.
-- Still NEVER who got whom: only name + revealed flag. Same signature, so grants are kept.
create or replace function public.get_reveal_status(p_group_id uuid)
returns table (user_id uuid, display_name text, revealed boolean)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.group_members m
    where m.group_id = p_group_id and m.user_id = auth.uid()
  ) then
    perform public.app_error('NOT_MEMBER');
  end if;
  return query
    select m.user_id, m.display_name, m.revealed_at is not null
    from public.group_members m
    where m.group_id = p_group_id
    order by m.joined_at;
end;
$$;
