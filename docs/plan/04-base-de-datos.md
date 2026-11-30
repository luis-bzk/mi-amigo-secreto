# 04 · Base de datos: esquema, RLS y funciones

## Objetivo
Crear en Supabase, mediante migraciones versionadas, todas las tablas, los permisos, las políticas RLS y las funciones RPC con la lógica de negocio. **Toda regla importante vive en la base de datos**, así ni un cliente manipulado puede saltársela.

## Prerrequisitos
- Fase 02 completa, con `npx supabase link` hecho.

## Principios
1. **El cliente no escribe tablas directamente.** Toda escritura pasa por funciones `security definer` que validan permisos y estado.
2. **Lectura mínima con RLS y permisos por columna.** Por ejemplo, otros miembros solo ven nombre y palo de una carta, nunca la pista.
3. **`assignments` no se puede leer desde el cliente.** Solo `reveal_assignment()` devuelve **tu** asignación.
4. Los errores se lanzan con un código (`GROUP_FULL`) que `src/lib/errors.ts` traduce al español.
5. Todas las funciones usan `set search_path = ''` y nombres totalmente cualificados (`public.x`), como recomienda Supabase por seguridad.

## ✅ Estado: aplicada (30-nov-2026)
El SQL definitivo está en `supabase/migrations/` y **es la fuente de verdad**. Los bloques de este documento son la especificación original.

Correcciones respecto al borrador:
1. **Nueva migración `grants`.** `alter default privileges ... in schema` **no** puede revocar `EXECUTE` a `PUBLIC`, porque ese permiso es global. La migración 9 revoca todas las funciones y concede solo la lista pública.
   - **Regla:** toda función nueva en una migración futura debe llevar su propio `revoke`/`grant` explícito.
2. **Columnas cualificadas.** En `run_daily_maintenance` y en el resto de funciones, todas las columnas van con alias de tabla para evitar ambigüedades con los parámetros `OUT` de PL/pgSQL.
3. **`--remote` obligatorio.** La CLI 3.x apunta a local por defecto, así que los scripts pasan `--remote`.

Pruebas: `supabase/tests/db-checks.sql` corre 32 comprobaciones en una transacción con `ROLLBACK`, sin dejar datos.
```bash
npm run db:check
```

## Cómo crear y aplicar migraciones
```bash
npm run db:new -- nombre           # crea supabase/migrations/<timestamp>_nombre.sql
npm run db:push                    # aplica en el proyecto vinculado (supabase db push --remote)
npm run db:types                   # regenera src/types/database.ts
npm run db:check                   # corre las comprobaciones de la fase 04
```
- Una migración ya aplicada **no se edita**. Los cambios van en una migración nueva.
- Si algo falla a mitad de desarrollo y no hay datos reales, puedes reiniciar el proyecto dev desde el panel (*Database → Reset*) y volver a hacer `db:push`.

---

## Migración 1 · `schema`

```sql
-- ============ Privilegios por defecto: nada público salvo lo que concedamos ============
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;

-- ============ Tipos ============
create type public.group_status as enum ('open', 'closed', 'drawn', 'finished');
create type public.card_suit as enum ('heart', 'diamond', 'spade', 'club');
create type public.notification_type as enum (
  'joined_group',   -- te uniste
  'member_joined',  -- (organizador) alguien se unió
  'member_left',    -- (organizador) alguien salió
  'kicked',         -- te expulsaron
  'group_closed',   -- inscripciones cerradas (payload.reason: manual | deadline | full)
  'draw_done',      -- se hizo el sorteo
  'redraw_done',    -- se repitió el sorteo
  'draw_undone',    -- se deshizo el sorteo (alguien borró su cuenta)
  'group_deleted',  -- el grupo se eliminó
  'event_reminder'  -- faltan 2 días
);

-- ============ Perfiles ============
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  email_notifications boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============ Grupos ============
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
  join_code text not null unique check (join_code ~ '^[A-HJKMNP-Z2-9]{8}$'),
  invite_token text not null unique,
  draw_count int not null default 0,
  drawn_at timestamptz,
  created_at timestamptz not null default now(),
  constraint deadline_before_event check (join_deadline <= event_at),
  constraint budget_range check (budget_min is null or budget_max is null or budget_max >= budget_min)
);
create index groups_owner_idx on public.groups (owner_id);

-- ============ Miembros (la "carta" de cada participante en cada grupo) ============
create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  hint text not null check (char_length(hint) between 5 and 120),
  interests text[] not null default '{}' check (
    cardinality(interests) <= 5 and interests <@ array[
      'lectura','videojuegos','plantas','cafe','te','dulces','musica','deporte','arte',
      'cocina','viajes','cine','tecnologia','moda','manualidades','mascotas','juegos-de-mesa','fotografia'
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

-- ============ Bloqueos (expulsados) ============
create table public.group_bans (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  banned_by uuid not null references public.profiles (id) on delete cascade,
  banned_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- ============ Asignaciones del sorteo ============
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

-- ============ Notificaciones ============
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

-- ============ Auditoría ============
create table public.group_events (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.groups (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  type text not null,
  created_at timestamptz not null default now()
);

-- ============ Rate limiting de códigos ============
create table public.join_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  attempted_at timestamptz not null default now()
);
create index join_attempts_user_idx on public.join_attempts (user_id, attempted_at);
```

## Migración 2 · `security`: permisos y RLS

```sql
alter table public.profiles       enable row level security;
alter table public.groups         enable row level security;
alter table public.group_members  enable row level security;
alter table public.group_bans     enable row level security;
alter table public.assignments    enable row level security;
alter table public.notifications  enable row level security;
alter table public.group_events   enable row level security;
alter table public.join_attempts  enable row level security;

-- Quitar cualquier permiso heredado
revoke all on all tables in schema public from anon, authenticated;

-- Helper: ¿el usuario actual es miembro del grupo? (security definer para evitar recursión de RLS)
create or replace function public.is_group_member(p_group_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = (select auth.uid())
  );
$$;
grant execute on function public.is_group_member(uuid) to authenticated;

-- profiles: solo el propio perfil
grant select (id, email, full_name, avatar_url, email_notifications, created_at) on public.profiles to authenticated;
grant update (full_name, email_notifications) on public.profiles to authenticated;
create policy "own profile read"   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- groups: los miembros leen el grupo, SIN join_code ni invite_token
grant select (id, owner_id, name, description, event_at, join_deadline, location, budget_min, budget_max,
              currency, max_members, status, draw_count, drawn_at, created_at) on public.groups to authenticated;
create policy "members read group" on public.groups for select to authenticated
  using (public.is_group_member(id));

-- group_members: los miembros ven SOLO nombre y palo de los demás
grant select (group_id, user_id, display_name, suit, joined_at) on public.group_members to authenticated;
create policy "members read members" on public.group_members for select to authenticated
  using (public.is_group_member(group_id));

-- notifications: solo las propias; solo se puede marcar como leída o borrar
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
create policy "own notifications read"   on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "own notifications update" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own notifications delete" on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

-- assignments, group_bans, group_events, join_attempts: sin políticas = inaccesibles desde el cliente.
```

> ⚠️ **Consecuencia práctica:** con permisos por columna, `supabase.from('groups').select('*')` **falla** con *permission denied*. Siempre hay que listar las columnas: `.select('id, name, status, ...')`.

## Migración 3 · `helpers`

```sql
-- Lanzar un error de negocio con código
create or replace function public.app_error(p_code text)
returns void language plpgsql set search_path = '' as $$
begin
  raise exception using message = p_code, errcode = 'P0001';
end $$;

-- Usuario autenticado o error
create or replace function public.require_uid()
returns uuid language plpgsql stable set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then perform public.app_error('UNAUTHENTICATED'); end if;
  return v_uid;
end $$;

-- Estado real: un grupo 'open' con la fecha límite vencida se considera 'closed'
create or replace function public.effective_status(g public.groups)
returns public.group_status language sql stable set search_path = '' as $$
  select case when g.status = 'open' and now() > g.join_deadline
              then 'closed'::public.group_status else g.status end;
$$;
grant execute on function public.effective_status(public.groups) to authenticated;
-- Al recibir la fila de la tabla, PostgREST lo expone como columna virtual:
-- .select('id, name, effective_status')

-- Código de 8 caracteres sin ambiguos (sin I, L, O, 0, 1), único
create or replace function public.generate_join_code()
returns text language plpgsql volatile set search_path = '' as $$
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
    exit when not exists (select 1 from public.groups where join_code = v_code);
  end loop;
  return v_code;
end $$;

create or replace function public.generate_invite_token()
returns text language sql volatile set search_path = '' as $$
  select encode(extensions.gen_random_bytes(24), 'hex');
$$;

-- Normaliza lo que escribe el usuario: "k7mp-q2xa" -> "K7MPQ2XA"
create or replace function public.normalize_code(p_code text)
returns text language sql immutable set search_path = '' as $$
  select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
$$;

-- Crear una notificación
create or replace function public.notify(p_user uuid, p_group uuid, p_type public.notification_type, p_payload jsonb default '{}')
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, group_id, type, payload) values (p_user, p_group, p_type, p_payload);
$$;

-- Notificar a todos los miembros de un grupo (opcionalmente excepto uno)
create or replace function public.notify_members(p_group uuid, p_type public.notification_type, p_payload jsonb, p_except uuid default null)
returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, group_id, type, payload)
  select m.user_id, p_group, p_type, p_payload
  from public.group_members m
  where m.group_id = p_group and (p_except is null or m.user_id <> p_except);
$$;

-- Bloquear el grupo y exigir que el usuario sea el organizador
create or replace function public.lock_owned_group(p_group_id uuid)
returns public.groups language plpgsql set search_path = '' as $$
declare v_group public.groups;
begin
  select * into v_group from public.groups where id = p_group_id for update;
  if not found then perform public.app_error('GROUP_NOT_FOUND'); end if;
  if v_group.owner_id <> auth.uid() then perform public.app_error('NOT_OWNER'); end if;
  return v_group;
end $$;

-- Crear el perfil al registrarse con Google
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```
Ninguno de estos helpers (salvo `is_group_member` y `effective_status`) tiene `grant execute`. El cliente no puede llamarlos; solo las funciones RPC de abajo.

## Migración 4 · `groups_rpc`: crear y gestionar grupos

Todas las funciones son `security definer` y llevan `grant execute ... to authenticated`.

```sql
create or replace function public.create_group(
  p_name text, p_description text, p_event_at timestamptz, p_join_deadline timestamptz,
  p_location text, p_budget_min numeric, p_budget_max numeric, p_currency text, p_max_members int,
  p_display_name text, p_hint text, p_interests text[], p_avoid text, p_clothing_size text, p_shoe_size text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := public.require_uid();
  v_group_id uuid;
begin
  if p_join_deadline <= now() then perform public.app_error('DEADLINE_IN_PAST'); end if;
  if p_event_at < p_join_deadline then perform public.app_error('EVENT_BEFORE_DEADLINE'); end if;
  if (select count(*) from public.groups where owner_id = v_uid and status <> 'finished') >= 10 then
    perform public.app_error('TOO_MANY_GROUPS');
  end if;

  insert into public.groups (owner_id, name, description, event_at, join_deadline, location,
                             budget_min, budget_max, currency, max_members, join_code, invite_token)
  values (v_uid, trim(p_name), nullif(trim(p_description), ''), p_event_at, p_join_deadline, nullif(trim(p_location), ''),
          p_budget_min, p_budget_max, coalesce(p_currency, 'EUR'), p_max_members,
          public.generate_join_code(), public.generate_invite_token())
  returning id into v_group_id;

  -- El organizador también participa: su carta se crea a la vez
  insert into public.group_members (group_id, user_id, display_name, hint, interests, avoid, clothing_size, shoe_size, suit)
  values (v_group_id, v_uid, trim(p_display_name), trim(p_hint), coalesce(p_interests, '{}'),
          nullif(trim(p_avoid), ''), nullif(trim(p_clothing_size), ''), nullif(trim(p_shoe_size), ''), 'heart');

  insert into public.group_events (group_id, actor_id, type) values (v_group_id, v_uid, 'created');
  return v_group_id;
end $$;

create or replace function public.update_group(
  p_group_id uuid, p_name text, p_description text, p_event_at timestamptz, p_join_deadline timestamptz,
  p_location text, p_budget_min numeric, p_budget_max numeric, p_currency text, p_max_members int
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
  v_count int;
begin
  if v_group.status in ('drawn', 'finished') then perform public.app_error('DRAW_ALREADY_DONE'); end if;
  if p_event_at < p_join_deadline then perform public.app_error('EVENT_BEFORE_DEADLINE'); end if;
  select count(*) into v_count from public.group_members where group_id = p_group_id;
  if p_max_members < v_count then perform public.app_error('MAX_BELOW_CURRENT'); end if;

  update public.groups set
    name = trim(p_name), description = nullif(trim(p_description), ''), event_at = p_event_at,
    join_deadline = p_join_deadline, location = nullif(trim(p_location), ''),
    budget_min = p_budget_min, budget_max = p_budget_max, currency = coalesce(p_currency, 'EUR'),
    max_members = p_max_members
  where id = p_group_id;
end $$;

-- Abrir o cerrar inscripciones
create or replace function public.set_group_open(p_group_id uuid, p_open boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_group public.groups := public.lock_owned_group(p_group_id);
  v_count int;
begin
  if v_group.status in ('drawn', 'finished') then perform public.app_error('DRAW_ALREADY_DONE'); end if;
  if p_open then
    if v_group.join_deadline <= now() then perform public.app_error('DEADLINE_IN_PAST'); end if;
    select count(*) into v_count from public.group_members where group_id = p_group_id;
    if v_count >= v_group.max_members then perform public.app_error('GROUP_FULL'); end if;
    update public.groups set status = 'open' where id = p_group_id;
  else
    update public.groups set status = 'closed' where id = p_group_id;
    perform public.notify_members(p_group_id, 'group_closed',
      jsonb_build_object('group_name', v_group.name, 'reason', 'manual'), auth.uid());
  end if;
end $$;

-- Ver o regenerar el enlace y el código (solo el organizador)
create or replace function public.get_group_invite(p_group_id uuid)
returns table (join_code text, invite_token text) language plpgsql security definer set search_path = '' as $$
begin
  return query select g.join_code, g.invite_token from public.groups g
  where g.id = p_group_id and g.owner_id = auth.uid();
  if not found then perform public.app_error('NOT_OWNER'); end if;
end $$;

create or replace function public.regenerate_invite(p_group_id uuid, p_kind text)  -- 'code' | 'link' | 'both'
returns void language plpgsql security definer set search_path = '' as $$
declare v_group public.groups := public.lock_owned_group(p_group_id);
begin
  update public.groups set
    join_code    = case when p_kind in ('code', 'both') then public.generate_join_code() else join_code end,
    invite_token = case when p_kind in ('link', 'both') then public.generate_invite_token() else invite_token end
  where id = p_group_id;
end $$;

-- Expulsar (implica bloquear)
create or replace function public.kick_member(p_group_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_group public.groups := public.lock_owned_group(p_group_id);
begin
  if p_user_id = v_group.owner_id then perform public.app_error('CANNOT_KICK_OWNER'); end if;
  if v_group.status in ('drawn', 'finished') then perform public.app_error('DRAW_ALREADY_DONE'); end if;
  delete from public.group_members where group_id = p_group_id and user_id = p_user_id;
  if not found then perform public.app_error('MEMBER_NOT_FOUND'); end if;
  insert into public.group_bans (group_id, user_id, banned_by) values (p_group_id, p_user_id, auth.uid())
    on conflict do nothing;
  perform public.notify(p_user_id, p_group_id, 'kicked', jsonb_build_object('group_name', v_group.name));
  insert into public.group_events (group_id, actor_id, type) values (p_group_id, auth.uid(), 'kicked');
end $$;

create or replace function public.list_bans(p_group_id uuid)
returns table (user_id uuid, full_name text, banned_at timestamptz) language plpgsql security definer set search_path = '' as $$
begin
  perform public.lock_owned_group(p_group_id);
  return query select b.user_id, p.full_name, b.banned_at
  from public.group_bans b join public.profiles p on p.id = b.user_id
  where b.group_id = p_group_id order by b.banned_at desc;
end $$;

create or replace function public.unban_member(p_group_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.lock_owned_group(p_group_id);
  delete from public.group_bans where group_id = p_group_id and user_id = p_user_id;
end $$;

-- Salir del grupo (participante, antes del sorteo)
create or replace function public.leave_group(p_group_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := public.require_uid();
  v_group public.groups;
  v_name text;
begin
  select * into v_group from public.groups where id = p_group_id for update;
  if not found then perform public.app_error('GROUP_NOT_FOUND'); end if;
  if v_group.owner_id = v_uid then perform public.app_error('OWNER_CANNOT_LEAVE'); end if;
  if v_group.status in ('drawn', 'finished') then perform public.app_error('DRAW_ALREADY_DONE'); end if;
  delete from public.group_members where group_id = p_group_id and user_id = v_uid returning display_name into v_name;
  if v_name is null then perform public.app_error('MEMBER_NOT_FOUND'); end if;
  perform public.notify(v_group.owner_id, p_group_id, 'member_left',
    jsonb_build_object('group_name', v_group.name, 'member_name', v_name));
end $$;

-- Eliminar el grupo (hay que escribir el nombre para confirmar)
create or replace function public.delete_group(p_group_id uuid, p_confirm_name text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_group public.groups := public.lock_owned_group(p_group_id);
begin
  if p_confirm_name is distinct from v_group.name then perform public.app_error('CONFIRM_MISMATCH'); end if;
  insert into public.notifications (user_id, group_id, type, payload)
  select m.user_id, null, 'group_deleted', jsonb_build_object('group_name', v_group.name)
  from public.group_members m where m.group_id = p_group_id and m.user_id <> v_group.owner_id;
  delete from public.groups where id = p_group_id;
end $$;

grant execute on function
  public.create_group(text, text, timestamptz, timestamptz, text, numeric, numeric, text, int, text, text, text[], text, text, text),
  public.update_group(uuid, text, text, timestamptz, timestamptz, text, numeric, numeric, text, int),
  public.set_group_open(uuid, boolean),
  public.get_group_invite(uuid),
  public.regenerate_invite(uuid, text),
  public.kick_member(uuid, uuid),
  public.list_bans(uuid),
  public.unban_member(uuid, uuid),
  public.leave_group(uuid),
  public.delete_group(uuid, text)
to authenticated;
```

## Migración 5 · `join_rpc`: invitaciones y unión

```sql
-- Vista previa para el pop-up de confirmación. NO lanza error si el código no existe:
-- devuelve reason = 'invalid' para que el intento quede registrado (rate limiting).
create or replace function public.get_invite_preview(p_token text default null, p_code text default null)
returns table (
  group_id uuid, name text, owner_name text, member_count int, max_members int,
  event_at timestamptz, join_deadline timestamptz, location text,
  budget_min numeric, budget_max numeric, currency text, reason text
) language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := public.require_uid();
  v_group public.groups;
  v_count int;
  v_reason text := 'ok';
begin
  if p_code is not null then
    -- Máximo 10 intentos de código cada 10 minutos por usuario
    if (select count(*) from public.join_attempts
        where user_id = v_uid and attempted_at > now() - interval '10 minutes') >= 10 then
      perform public.app_error('RATE_LIMITED');
    end if;
    insert into public.join_attempts (user_id) values (v_uid);
    select * into v_group from public.groups g where g.join_code = public.normalize_code(p_code);
  else
    select * into v_group from public.groups g where g.invite_token = p_token;
  end if;

  if v_group.id is null then
    return query select null::uuid, null::text, null::text, null::int, null::int, null::timestamptz,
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

  return query
  select v_group.id, v_group.name,
         (select m.display_name from public.group_members m where m.group_id = v_group.id and m.user_id = v_group.owner_id),
         v_count, v_group.max_members, v_group.event_at, v_group.join_deadline, v_group.location,
         v_group.budget_min, v_group.budget_max, v_group.currency, v_reason;
end $$;

create or replace function public.join_group(
  p_token text, p_code text,
  p_display_name text, p_hint text, p_interests text[], p_avoid text, p_clothing_size text, p_shoe_size text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := public.require_uid();
  v_group public.groups;
  v_count int;
  v_suits constant public.card_suit[] := array['heart', 'spade', 'diamond', 'club']::public.card_suit[];
begin
  -- FOR UPDATE: serializa las uniones con el sorteo y con otras uniones (evita superar el cupo)
  if p_code is not null then
    select * into v_group from public.groups where join_code = public.normalize_code(p_code) for update;
  else
    select * into v_group from public.groups where invite_token = p_token for update;
  end if;
  if not found then perform public.app_error('INVITE_INVALID'); end if;

  if exists (select 1 from public.group_members where group_id = v_group.id and user_id = v_uid) then
    return v_group.id;  -- idempotente: si ya es miembro, no hace nada
  end if;
  if exists (select 1 from public.group_bans where group_id = v_group.id and user_id = v_uid) then
    perform public.app_error('BANNED');
  end if;
  if public.effective_status(v_group) <> 'open' then perform public.app_error('GROUP_CLOSED'); end if;

  select count(*) into v_count from public.group_members where group_id = v_group.id;
  if v_count >= v_group.max_members then perform public.app_error('GROUP_FULL'); end if;

  insert into public.group_members (group_id, user_id, display_name, hint, interests, avoid, clothing_size, shoe_size, suit)
  values (v_group.id, v_uid, trim(p_display_name), trim(p_hint), coalesce(p_interests, '{}'),
          nullif(trim(p_avoid), ''), nullif(trim(p_clothing_size), ''), nullif(trim(p_shoe_size), ''),
          v_suits[(v_count % 4) + 1]);

  insert into public.group_events (group_id, actor_id, type) values (v_group.id, v_uid, 'joined');
  perform public.notify(v_uid, v_group.id, 'joined_group', jsonb_build_object('group_name', v_group.name));
  perform public.notify(v_group.owner_id, v_group.id, 'member_joined',
    jsonb_build_object('group_name', v_group.name, 'member_name', trim(p_display_name)));

  -- Cupo completo: se cierra solo
  if v_count + 1 >= v_group.max_members then
    update public.groups set status = 'closed' where id = v_group.id;
    perform public.notify(v_group.owner_id, v_group.id, 'group_closed',
      jsonb_build_object('group_name', v_group.name, 'reason', 'full'));
  end if;

  return v_group.id;
end $$;

-- Mi carta completa en un grupo (incluye el estado del revelado)
create or replace function public.get_my_member(p_group_id uuid)
returns table (
  display_name text, hint text, interests text[], avoid text, clothing_size text, shoe_size text,
  suit public.card_suit, shuffle_seen boolean, revealed boolean
) language sql stable security definer set search_path = '' as $$
  select m.display_name, m.hint, m.interests, m.avoid, m.clothing_size, m.shoe_size, m.suit,
         m.shuffle_seen_at is not null, m.revealed_at is not null
  from public.group_members m
  where m.group_id = p_group_id and m.user_id = auth.uid();
$$;

-- Editar mi carta. Después del sorteo solo se pueden editar las pistas, no el nombre.
create or replace function public.update_my_member(
  p_group_id uuid, p_display_name text, p_hint text, p_interests text[], p_avoid text, p_clothing_size text, p_shoe_size text
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := public.require_uid();
  v_status public.group_status;
begin
  select g.status into v_status from public.groups g where g.id = p_group_id;
  if v_status = 'finished' then perform public.app_error('GROUP_FINISHED'); end if;
  update public.group_members set
    display_name  = case when v_status = 'drawn' then display_name else trim(p_display_name) end,
    hint          = trim(p_hint),
    interests     = coalesce(p_interests, '{}'),
    avoid         = nullif(trim(p_avoid), ''),
    clothing_size = nullif(trim(p_clothing_size), ''),
    shoe_size     = nullif(trim(p_shoe_size), '')
  where group_id = p_group_id and user_id = v_uid;
  if not found then perform public.app_error('MEMBER_NOT_FOUND'); end if;
end $$;

grant execute on function
  public.get_invite_preview(text, text),
  public.join_group(text, text, text, text, text[], text, text, text),
  public.get_my_member(uuid),
  public.update_my_member(uuid, text, text, text[], text, text, text)
to authenticated;
```

## Migración 6 · `draw_rpc`: sorteo y revelado

```sql
-- Sorteo y re-sorteo. Para re-sortear hay que pasar el nombre exacto del grupo.
create or replace function public.draw_group(p_group_id uuid, p_confirm_name text default null)
returns int language plpgsql security definer set search_path = '' as $$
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
  if v_status = 'finished' then perform public.app_error('GROUP_FINISHED'); end if;
  if v_is_redraw then
    if p_confirm_name is distinct from v_group.name then perform public.app_error('CONFIRM_MISMATCH'); end if;
    if v_group.draw_count >= 4 then perform public.app_error('REDRAW_LIMIT'); end if;  -- 1 sorteo + 3 re-sorteos
  end if;

  select array_agg(user_id order by user_id) into v_givers from public.group_members where group_id = p_group_id;
  v_n := coalesce(cardinality(v_givers), 0);
  if v_n < 3 then perform public.app_error('NOT_ENOUGH_MEMBERS'); end if;

  -- Desarreglo uniforme por rechazo: se baraja hasta que nadie se toque a sí mismo (~2,7 intentos de media).
  -- gen_random_uuid() usa un generador criptográficamente seguro.
  loop
    v_tries := v_tries + 1;
    select array_agg(u order by gen_random_uuid()) into v_receivers from unnest(v_givers) as u;
    v_ok := true;
    for i in 1..v_n loop
      if v_givers[i] = v_receivers[i] then v_ok := false; exit; end if;
    end loop;
    exit when v_ok;
    if v_tries > 1000 then perform public.app_error('DRAW_FAILED'); end if;
  end loop;

  delete from public.assignments where group_id = p_group_id;
  insert into public.assignments (group_id, giver_id, receiver_id)
  select p_group_id, v_givers[i], v_receivers[i] from generate_series(1, v_n) as i;

  update public.groups set status = 'drawn', draw_count = draw_count + 1, drawn_at = now() where id = p_group_id;
  update public.group_members set shuffle_seen_at = null, revealed_at = null where group_id = p_group_id;

  perform public.notify_members(p_group_id,
    case when v_is_redraw then 'redraw_done'::public.notification_type else 'draw_done'::public.notification_type end,
    jsonb_build_object('group_name', v_group.name));
  insert into public.group_events (group_id, actor_id, type)
  values (p_group_id, auth.uid(), case when v_is_redraw then 'redrawn' else 'drawn' end);

  return v_group.draw_count + 1;
end $$;

create or replace function public.mark_shuffle_seen(p_group_id uuid)
returns void language sql security definer set search_path = '' as $$
  update public.group_members set shuffle_seen_at = coalesce(shuffle_seen_at, now())
  where group_id = p_group_id and user_id = auth.uid();
$$;

-- Revela (o vuelve a mostrar) MI amigo secreto. Es idempotente.
create or replace function public.reveal_assignment(p_group_id uuid)
returns table (
  display_name text, suit public.card_suit, hint text, interests text[],
  avoid text, clothing_size text, shoe_size text
) language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := public.require_uid();
  v_receiver uuid;
begin
  select a.receiver_id into v_receiver from public.assignments a
  where a.group_id = p_group_id and a.giver_id = v_uid;
  if v_receiver is null then perform public.app_error('NO_ASSIGNMENT'); end if;

  update public.group_members
  set revealed_at = coalesce(revealed_at, now()), shuffle_seen_at = coalesce(shuffle_seen_at, now())
  where group_id = p_group_id and user_id = v_uid;

  return query select m.display_name, m.suit, m.hint, m.interests, m.avoid, m.clothing_size, m.shoe_size
  from public.group_members m where m.group_id = p_group_id and m.user_id = v_receiver;
end $$;

-- (Organizador) Quién ya reveló su carta. NUNCA a quién le tocó.
create or replace function public.get_reveal_status(p_group_id uuid)
returns table (user_id uuid, display_name text, revealed boolean) language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.groups where id = p_group_id and owner_id = auth.uid()) then
    perform public.app_error('NOT_OWNER');
  end if;
  return query select m.user_id, m.display_name, m.revealed_at is not null
  from public.group_members m where m.group_id = p_group_id order by m.joined_at;
end $$;

grant execute on function
  public.draw_group(uuid, text),
  public.mark_shuffle_seen(uuid),
  public.reveal_assignment(uuid),
  public.get_reveal_status(uuid)
to authenticated;
```

## Migración 7 · `account_and_cron`

```sql
-- Se llama ANTES de borrar el usuario de auth. Deshace sorteos afectados y notifica.
create or replace function public.prepare_account_deletion()
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := public.require_uid();
  r record;
begin
  -- Grupos que organizo: se eliminan y se avisa al resto
  for r in select * from public.groups where owner_id = v_uid for update loop
    insert into public.notifications (user_id, group_id, type, payload)
    select m.user_id, null, 'group_deleted', jsonb_build_object('group_name', r.name, 'reason', 'owner_deleted')
    from public.group_members m where m.group_id = r.id and m.user_id <> v_uid;
    delete from public.groups where id = r.id;
  end loop;

  -- Grupos en los que participo
  for r in
    select g.*, m.display_name as my_name
    from public.group_members m join public.groups g on g.id = m.group_id
    where m.user_id = v_uid for update of g
  loop
    if r.status = 'drawn' then
      delete from public.assignments where group_id = r.id;
      update public.groups set status = 'closed', drawn_at = null where id = r.id;
      update public.group_members set shuffle_seen_at = null, revealed_at = null where group_id = r.id;
      perform public.notify_members(r.id, 'draw_undone',
        jsonb_build_object('group_name', r.name, 'member_name', r.my_name), v_uid);
    elsif r.status in ('open', 'closed') then
      perform public.notify(r.owner_id, r.id, 'member_left',
        jsonb_build_object('group_name', r.name, 'member_name', r.my_name));
    end if;
    delete from public.group_members where group_id = r.id and user_id = v_uid;
  end loop;
end $$;
grant execute on function public.prepare_account_deletion() to authenticated;

-- Mantenimiento diario. Lo llama SOLO el cron con la secret key.
create or replace function public.run_daily_maintenance()
returns table (user_id uuid, group_id uuid, group_name text, event_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  -- 1. Cerrar grupos con la fecha límite vencida
  for r in update public.groups set status = 'closed'
           where status = 'open' and join_deadline < now() returning id, owner_id, name loop
    perform public.notify(r.owner_id, r.id, 'group_closed', jsonb_build_object('group_name', r.name, 'reason', 'deadline'));
  end loop;

  -- 2. Finalizar grupos cuyo evento pasó hace más de un día
  update public.groups set status = 'finished' where status = 'drawn' and event_at < now() - interval '1 day';

  -- 3. Recordatorio "faltan 2 días" (una sola vez por grupo). Devuelve los destinatarios para el email.
  return query
  with targets as (
    select g.id, g.name, g.event_at from public.groups g
    where g.status = 'drawn'
      and g.event_at between now() + interval '1 day' and now() + interval '2 days'
      and not exists (select 1 from public.notifications n where n.group_id = g.id and n.type = 'event_reminder')
  ), inserted as (
    insert into public.notifications (user_id, group_id, type, payload)
    select m.user_id, t.id, 'event_reminder', jsonb_build_object('group_name', t.name, 'event_at', t.event_at)
    from targets t join public.group_members m on m.group_id = t.id
    returning notifications.user_id, notifications.group_id
  )
  select i.user_id, i.group_id, t.name, t.event_at from inserted i join targets t on t.id = i.group_id;

  -- 4. Limpieza
  delete from public.join_attempts where attempted_at < now() - interval '1 day';
end $$;
grant execute on function public.run_daily_maintenance() to service_role;
```

## Migración 8 · `realtime`

```sql
alter publication supabase_realtime add table public.notifications;
```

---

## Mapa de códigos de error → mensajes (`src/lib/errors.ts`)

| Código | Mensaje |
|---|---|
| `UNAUTHENTICATED` | Tu sesión expiró. Vuelve a iniciar sesión. |
| `NOT_OWNER` | Solo el organizador puede hacer esto. |
| `GROUP_NOT_FOUND` / `INVITE_INVALID` | Esta invitación no es válida o ya no existe. |
| `GROUP_CLOSED` | Las inscripciones de este grupo están cerradas. |
| `GROUP_FULL` | Este grupo ya está completo. |
| `BANNED` | No puedes unirte a este grupo. |
| `RATE_LIMITED` | Demasiados intentos. Espera unos minutos. |
| `DEADLINE_IN_PAST` | La fecha límite tiene que ser futura. |
| `EVENT_BEFORE_DEADLINE` | El evento debe ser después de la fecha límite. |
| `MAX_BELOW_CURRENT` | Ya hay más participantes que ese máximo. |
| `TOO_MANY_GROUPS` | Ya tienes 10 grupos activos. |
| `DRAW_ALREADY_DONE` | El sorteo ya se hizo; esto ya no se puede cambiar. |
| `NOT_ENOUGH_MEMBERS` | Hacen falta al menos 3 participantes. |
| `CONFIRM_MISMATCH` | El nombre no coincide. |
| `REDRAW_LIMIT` | Ya no se puede repetir el sorteo más veces. |
| `OWNER_CANNOT_LEAVE` | El organizador no puede salir; puede eliminar el grupo. |
| `CANNOT_KICK_OWNER` / `MEMBER_NOT_FOUND` / `NO_ASSIGNMENT` / `GROUP_FINISHED` / `DRAW_FAILED` | Mensajes equivalentes |
| (otro) | Algo salió mal. Inténtalo de nuevo. |

## Clientes de Supabase (`src/lib/supabase/`)
- `client.ts`: `createBrowserClient(url, publishableKey)` para componentes cliente (Realtime).
- `server.ts`: `createServerClient` con las cookies de `next/headers`, para Server Components y Server Actions. Usa la sesión del usuario, así que **RLS aplica**.
- `admin.ts`: `import 'server-only'` + `createClient(url, SUPABASE_SECRET_KEY, { auth: { persistSession: false } })`. **Salta RLS.** Solo para borrar cuentas, cron y leer los correos al enviar emails.
- `proxy.ts`: lógica de refresco de sesión (fase 05).

---

## Verificación en el SQL Editor de Supabase
Para simular a un usuario concreto:
```sql
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub": "<uuid-de-un-usuario-de-auth.users>"}';
select * from public.assignments;                         -- debe devolver 0 filas
select hint from public.group_members;                    -- debe fallar: permission denied
select public.draw_group('<group-id>');                   -- NOT_OWNER si no es el organizador
rollback;
```

## Criterios de aceptación
- [ ] `npm run db:push` aplica las 8 migraciones sin errores y `npm run db:types` genera los tipos.
- [ ] Al iniciar sesión con Google por primera vez se crea la fila en `profiles` (se comprueba en la fase 05).
- [ ] Como usuario `authenticated`, `select * from assignments` devuelve 0 filas y `select hint from group_members` falla.
- [ ] `draw_group` con 3–50 miembros nunca asigna a alguien a sí mismo. Pruébalo con 3 miembros 50 veces en una transacción con `rollback`.
- [ ] Dos `join_group` simultáneos con el cupo a 1 plaza: solo uno entra.
- [ ] `get_invite_preview` con 11 códigos falsos en 10 minutos devuelve `RATE_LIMITED`.
- [ ] Un usuario expulsado recibe `BANNED` al intentar volver a unirse.
