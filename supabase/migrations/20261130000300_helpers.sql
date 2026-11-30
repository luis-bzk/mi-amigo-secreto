-- ============================================================================
-- 03 · Internal helpers (NOT callable by clients; see grants migration)
-- ============================================================================

-- Raise a business error with a code the app maps to a Spanish message.
create or replace function public.app_error(p_code text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  raise exception using message = p_code, errcode = 'P0001';
end;
$$;

-- Current user id or UNAUTHENTICATED.
create or replace function public.require_uid()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    perform public.app_error('UNAUTHENTICATED');
  end if;
  return v_uid;
end;
$$;

-- Real status: an 'open' group past its deadline counts as 'closed'.
-- Taking the table row type exposes it to PostgREST as a virtual column:
--   .select('id, name, effective_status')
create or replace function public.effective_status(g public.groups)
returns public.group_status
language sql
stable
set search_path = ''
as $$
  select case
    when g.status = 'open' and now() > g.join_deadline then 'closed'::public.group_status
    else g.status
  end;
$$;

-- Unique 8-char join code without ambiguous characters.
create or replace function public.generate_join_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text;
begin
  loop
    v_bytes := extensions.gen_random_bytes(8);
    v_code := '';
    for i in 0..7 loop
      v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % 31) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.groups g where g.join_code = v_code);
  end loop;
  return v_code;
end;
$$;

-- 48 hex chars, unguessable invite link token.
create or replace function public.generate_invite_token()
returns text
language sql
volatile
set search_path = ''
as $$
  select encode(extensions.gen_random_bytes(24), 'hex');
$$;

-- Normalize user input: "k7mp-q2xa" -> "K7MPQ2XA".
create or replace function public.normalize_code(p_code text)
returns text
language sql
immutable
set search_path = ''
as $$
  select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
$$;

-- Create a notification.
create or replace function public.notify(
  p_user uuid,
  p_group uuid,
  p_type public.notification_type,
  p_payload jsonb default '{}'
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, group_id, type, payload)
  values (p_user, p_group, p_type, p_payload);
$$;

-- Notify every member of a group (optionally except one user).
create or replace function public.notify_members(
  p_group uuid,
  p_type public.notification_type,
  p_payload jsonb,
  p_except uuid default null
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, group_id, type, payload)
  select m.user_id, p_group, p_type, p_payload
  from public.group_members m
  where m.group_id = p_group and (p_except is null or m.user_id <> p_except);
$$;

-- Lock the group row and require the current user to be its owner.
create or replace function public.lock_owned_group(p_group_id uuid)
returns public.groups
language plpgsql
set search_path = ''
as $$
declare
  v_group public.groups;
begin
  select * into v_group from public.groups g where g.id = p_group_id for update;
  if not found then
    perform public.app_error('GROUP_NOT_FOUND');
  end if;
  if v_group.owner_id <> auth.uid() then
    perform public.app_error('NOT_OWNER');
  end if;
  return v_group;
end;
$$;

-- Create the profile when someone signs up with Google.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
