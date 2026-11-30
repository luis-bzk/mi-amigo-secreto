-- ============================================================================
-- 01 · Schema: types and tables
-- ============================================================================

-- Tables created from now on are NOT readable by anon/authenticated unless granted.
-- (Function EXECUTE for PUBLIC is global and cannot be revoked per schema:
--  that is handled explicitly in the final "grants" migration.)
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.group_status as enum ('open', 'closed', 'drawn', 'finished');

create type public.card_suit as enum ('heart', 'diamond', 'spade', 'club');

create type public.notification_type as enum (
  'joined_group',   -- you joined a group
  'member_joined',  -- (owner) someone joined
  'member_left',    -- (owner) someone left
  'kicked',         -- you were removed
  'group_closed',   -- registrations closed (payload.reason: manual | deadline | full)
  'draw_done',      -- the draw happened
  'redraw_done',    -- the draw was repeated
  'draw_undone',    -- the draw was undone (a member deleted their account)
  'group_deleted',  -- the group was deleted
  'event_reminder'  -- 2 days to the event
);

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  email_notifications boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Groups
-- ---------------------------------------------------------------------------
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 3 and 60),
  description text check (char_length(description) <= 500),
  event_at timestamptz not null,
  join_deadline timestamptz not null,
  location text check (char_length(location) <= 120),
  budget_min numeric(10, 2) check (budget_min >= 0),
  budget_max numeric(10, 2) check (budget_max >= 0),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  max_members int not null check (max_members between 3 and 50),
  status public.group_status not null default 'open',
  -- 8 chars, no ambiguous characters (no I, L, O, 0, 1)
  join_code text not null unique check (join_code ~ '^[A-HJKMNP-Z2-9]{8}$'),
  invite_token text not null unique check (char_length(invite_token) >= 32),
  draw_count int not null default 0 check (draw_count >= 0),
  drawn_at timestamptz,
  created_at timestamptz not null default now(),
  constraint deadline_before_event check (join_deadline <= event_at),
  constraint budget_range check (budget_min is null or budget_max is null or budget_max >= budget_min)
);

create index groups_owner_idx on public.groups (owner_id);
create index groups_status_deadline_idx on public.groups (status, join_deadline);

-- ---------------------------------------------------------------------------
-- Group members: each participant's "card" in a group
-- ---------------------------------------------------------------------------
create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  hint text not null check (char_length(hint) between 5 and 120),
  interests text[] not null default '{}' check (
    cardinality(interests) <= 5
    and interests <@ array[
      'lectura', 'videojuegos', 'plantas', 'cafe', 'te', 'dulces', 'musica', 'deporte', 'arte',
      'cocina', 'viajes', 'cine', 'tecnologia', 'moda', 'manualidades', 'mascotas',
      'juegos-de-mesa', 'fotografia'
    ]::text[]
  ),
  avoid text check (char_length(avoid) <= 80),
  clothing_size text check (char_length(clothing_size) <= 10),
  shoe_size text check (char_length(shoe_size) <= 10),
  suit public.card_suit not null,
  joined_at timestamptz not null default now(),
  shuffle_seen_at timestamptz,
  revealed_at timestamptz,
  primary key (group_id, user_id)
);

create index group_members_user_idx on public.group_members (user_id);

-- ---------------------------------------------------------------------------
-- Bans (kicked users cannot rejoin until unbanned)
-- ---------------------------------------------------------------------------
create table public.group_bans (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  banned_by uuid not null references public.profiles (id) on delete cascade,
  banned_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Draw assignments: NEVER readable from the client
-- ---------------------------------------------------------------------------
create table public.assignments (
  group_id uuid not null,
  giver_id uuid not null,
  receiver_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (group_id, giver_id),
  unique (group_id, receiver_id),
  check (giver_id <> receiver_id),
  foreign key (group_id, giver_id) references public.group_members (group_id, user_id) on delete cascade,
  foreign key (group_id, receiver_id) references public.group_members (group_id, user_id) on delete cascade
);

-- ---------------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  group_id uuid references public.groups (id) on delete set null,
  type public.notification_type not null,
  payload jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_group_type_idx on public.notifications (group_id, type);

-- ---------------------------------------------------------------------------
-- Audit trail
-- ---------------------------------------------------------------------------
create table public.group_events (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.groups (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  type text not null,
  created_at timestamptz not null default now()
);

create index group_events_group_idx on public.group_events (group_id);

-- ---------------------------------------------------------------------------
-- Join-code attempts (rate limiting)
-- ---------------------------------------------------------------------------
create table public.join_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  attempted_at timestamptz not null default now()
);

create index join_attempts_user_idx on public.join_attempts (user_id, attempted_at);
