-- ============================================================================
-- 02 · Security: RLS + column-level privileges
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_bans enable row level security;
alter table public.assignments enable row level security;
alter table public.notifications enable row level security;
alter table public.group_events enable row level security;
alter table public.join_attempts enable row level security;

-- Drop any inherited privilege, then grant only what each table needs.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- Is the current user a member of the group? security definer avoids RLS recursion.
create or replace function public.is_group_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = (select auth.uid())
  );
$$;

-- profiles: only your own row
grant select (id, email, full_name, avatar_url, email_notifications, created_at)
  on public.profiles to authenticated;
grant update (full_name, email_notifications) on public.profiles to authenticated;

create policy "own profile read" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "own profile update" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- groups: members read the group, WITHOUT join_code / invite_token
grant select (id, owner_id, name, description, event_at, join_deadline, location, budget_min,
              budget_max, currency, max_members, status, draw_count, drawn_at, created_at)
  on public.groups to authenticated;

create policy "members read group" on public.groups
  for select to authenticated
  using (public.is_group_member(id));

-- group_members: members see ONLY name and suit of the others (hints are secret)
grant select (group_id, user_id, display_name, suit, joined_at)
  on public.group_members to authenticated;

create policy "members read members" on public.group_members
  for select to authenticated
  using (public.is_group_member(group_id));

-- notifications: only your own; you may mark as read or delete
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy "own notifications read" on public.notifications
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "own notifications update" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own notifications delete" on public.notifications
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- assignments, group_bans, group_events, join_attempts:
-- RLS on, no policies, no grants => unreachable from the client.
