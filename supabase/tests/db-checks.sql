-- ============================================================================
-- DB acceptance checks (phase 04). Runs in ONE transaction and ROLLS BACK:
-- nothing is persisted. Run with:
--   npx supabase db query --remote --yes --file supabase/tests/db-checks.sql
-- Output: one row per check with ok = true/false.
-- ============================================================================
begin;

create temp table results (n serial, check_name text, ok boolean, detail text);
grant all on results to authenticated, anon;
grant usage, select on sequence results_n_seq to authenticated, anon;

-- Act as a given user (or anon) inside the transaction.
create function pg_temp.act_as(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

create function pg_temp.ok(p_name text, p_ok boolean, p_detail text default null) returns void
language sql as $$ insert into results (check_name, ok, detail) values (p_name, p_ok, p_detail); $$;

-- Fake users (trigger creates the profiles)
insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('00000000-0000-0000-0000-0000000000a1', 'a1@test.local', '{"full_name":"Ana"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000a2', 'a2@test.local', '{"full_name":"Beto"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000a3', 'a3@test.local', '{"name":"Carla"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000a4', 'a4@test.local', '{"full_name":"Dani"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000a5', 'a5@test.local', '{"full_name":"Eva"}', 'authenticated', 'authenticated');

select pg_temp.ok('trigger creates profiles',
  (select count(*) = 5 from public.profiles where email like '%@test.local'),
  (select string_agg(full_name, ',') from public.profiles where email like '%@test.local'));

-- ---------------------------------------------------------------- create group
do $$
declare v_gid uuid; v_code text; v_token text;
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  v_gid := public.create_group('Navidad Test', null, now() + interval '10 days', now() + interval '5 days',
    null, 10, 20, 'EUR', 4, 'Ana', 'Me gustan las plantas', array['plantas','cafe'], null, 'M', null);
  select join_code, invite_token into v_code, v_token from public.get_group_invite(v_gid);
  perform set_config('test.gid', v_gid::text, true);
  perform set_config('test.code', v_code, true);
  perform set_config('test.token', v_token, true);
  perform pg_temp.ok('owner creates group + gets invite', v_code ~ '^[A-HJKMNP-Z2-9]{8}$' and length(v_token) = 48, v_code);
  execute 'reset role';
end $$;

do $$
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  begin
    perform public.create_group('Mal', null, now() + interval '1 day', now() - interval '1 day',
      null, null, null, 'EUR', 5, 'Ana', 'pista valida', null, null, null, null);
    perform pg_temp.ok('rejects past deadline', false);
  exception when others then perform pg_temp.ok('rejects past deadline', sqlerrm = 'DEADLINE_IN_PAST', sqlerrm);
  end;
  execute 'reset role';
end $$;

-- ---------------------------------------------------------------- join flow
do $$
declare r record;
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a2');
  select * into r from public.get_invite_preview(null, lower(substr(current_setting('test.code'),1,4)) || '-' || lower(substr(current_setting('test.code'),5)));
  perform pg_temp.ok('preview by lowercase dashed code', r.reason = 'ok' and r.owner_name = 'Ana' and r.member_count = 1, r.reason);
  perform public.join_group(null, current_setting('test.code'), 'Beto', 'Me gusta el futbol', array['deporte'], 'Nada de dulces', null, '42');
  execute 'reset role';

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a3');
  perform public.join_group(current_setting('test.token'), null, 'Carla', 'Amo los libros', null, null, null, null);
  execute 'reset role';
  perform pg_temp.ok('two members joined (code + link)',
    (select count(*) = 3 from public.group_members where group_id = current_setting('test.gid')::uuid));
  perform pg_temp.ok('suits assigned in order',
    (select string_agg(suit::text, ',' order by joined_at) = 'heart,spade,diamond' from public.group_members where group_id = current_setting('test.gid')::uuid),
    (select string_agg(suit::text, ',' order by joined_at) from public.group_members where group_id = current_setting('test.gid')::uuid));
end $$;

do $$
declare r record;
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a2');
  select * into r from public.get_invite_preview(current_setting('test.token'), null);
  perform pg_temp.ok('preview says already_member', r.reason = 'already_member', r.reason);
  execute 'reset role';
end $$;

-- ---------------------------------------------------------------- unique names per group
do $$
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a4');
  begin
    perform public.join_group(null, current_setting('test.code'), '  BETO ', 'Pista valida', null, null, null, null);
    perform pg_temp.ok('same name (case/spaces) is rejected', false);
  exception when others then perform pg_temp.ok('same name (case/spaces) is rejected', sqlerrm = 'NAME_TAKEN', sqlerrm);
  end;
  begin
    perform public.join_group(null, current_setting('test.code'), 'Ána', 'Pista valida', null, null, null, null);
    perform pg_temp.ok('same name with accent is rejected', false);
  exception when others then perform pg_temp.ok('same name with accent is rejected', sqlerrm = 'NAME_TAKEN', sqlerrm);
  end;
  execute 'reset role';

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a2');
  begin
    perform public.update_my_member(current_setting('test.gid')::uuid, 'ana', 'Me gusta el futbol', null, null, null, null);
    perform pg_temp.ok('rename to a taken name is rejected', false);
  exception when others then perform pg_temp.ok('rename to a taken name is rejected', sqlerrm = 'NAME_TAKEN', sqlerrm);
  end;
  perform public.update_my_member(current_setting('test.gid')::uuid, 'Beto', 'Me gusta el futbol', null, null, null, null);
  perform pg_temp.ok('keeping your own name is allowed', true);
  execute 'reset role';
end $$;

-- ---------------------------------------------------------------- RLS / privileges
do $$
declare v int;
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a2');
  begin
    perform hint from public.group_members;
    perform pg_temp.ok('member cannot read others hints', false, 'hint was readable');
  exception when insufficient_privilege then perform pg_temp.ok('member cannot read others hints', true);
  end;
  begin
    perform join_code from public.groups;
    perform pg_temp.ok('member cannot read join_code', false);
  exception when insufficient_privilege then perform pg_temp.ok('member cannot read join_code', true);
  end;
  begin
    select count(*) into v from public.assignments;
    perform pg_temp.ok('assignments unreadable', v = 0, 'rows=' || v);
  exception when insufficient_privilege then perform pg_temp.ok('assignments unreadable', true);
  end;
  begin
    perform public.notify('00000000-0000-0000-0000-0000000000a2', null, 'kicked', '{}');
    perform pg_temp.ok('internal notify() not callable', false);
  exception when insufficient_privilege then perform pg_temp.ok('internal notify() not callable', true);
  end;
  select count(*) into v from public.group_members where group_id = current_setting('test.gid')::uuid;
  perform pg_temp.ok('member sees names of the table', v = 3, 'rows=' || v);
  execute 'reset role';

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a5');
  select count(*) into v from public.groups;
  perform pg_temp.ok('non-member sees no groups', v = 0, 'rows=' || v);
  execute 'reset role';

  execute 'set local role anon';
  begin
    perform id from public.groups;
    perform pg_temp.ok('anon cannot read groups', false);
  exception when insufficient_privilege then perform pg_temp.ok('anon cannot read groups', true);
  end;
  execute 'reset role';
end $$;

-- ---------------------------------------------------------------- kick / ban / unban
do $$
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a2');
  begin
    perform public.kick_member(current_setting('test.gid')::uuid, '00000000-0000-0000-0000-0000000000a3');
    perform pg_temp.ok('participant cannot kick', false);
  exception when others then perform pg_temp.ok('participant cannot kick', sqlerrm = 'NOT_OWNER', sqlerrm);
  end;
  execute 'reset role';

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  perform public.kick_member(current_setting('test.gid')::uuid, '00000000-0000-0000-0000-0000000000a3');
  execute 'reset role';

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a3');
  begin
    perform public.join_group(current_setting('test.token'), null, 'Carla', 'Amo los libros', null, null, null, null);
    perform pg_temp.ok('kicked user is banned', false);
  exception when others then perform pg_temp.ok('kicked user is banned', sqlerrm = 'BANNED', sqlerrm);
  end;
  perform pg_temp.ok('kicked user got notification',
    exists (select 1 from public.notifications where type = 'kicked'));
  execute 'reset role';

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  perform public.unban_member(current_setting('test.gid')::uuid, '00000000-0000-0000-0000-0000000000a3');
  execute 'reset role';
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a3');
  perform public.join_group(current_setting('test.token'), null, 'Carla', 'Amo los libros', null, null, null, null);
  execute 'reset role';
  perform pg_temp.ok('unbanned user can rejoin',
    exists (select 1 from public.group_members where user_id = '00000000-0000-0000-0000-0000000000a3'));
end $$;

-- ---------------------------------------------------------------- full -> auto close
do $$
declare r record;
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a4');
  perform public.join_group(null, current_setting('test.code'), 'Dani', 'Fan del anime', null, null, null, null);
  execute 'reset role';
  perform pg_temp.ok('group auto-closes when full',
    (select status = 'closed' from public.groups where id = current_setting('test.gid')::uuid));

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a5');
  select * into r from public.get_invite_preview(current_setting('test.token'), null);
  perform pg_temp.ok('preview says closed', r.reason = 'closed', r.reason);
  begin
    perform public.join_group(current_setting('test.token'), null, 'Eva', 'Pista larga', null, null, null, null);
    perform pg_temp.ok('cannot join closed group', false);
  exception when others then perform pg_temp.ok('cannot join closed group', sqlerrm = 'GROUP_CLOSED', sqlerrm);
  end;
  execute 'reset role';
end $$;

-- ---------------------------------------------------------------- draw
do $$
declare r record; v_self int;
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a2');
  begin
    perform public.draw_group(current_setting('test.gid')::uuid);
    perform pg_temp.ok('participant cannot draw', false);
  exception when others then perform pg_temp.ok('participant cannot draw', sqlerrm = 'NOT_OWNER', sqlerrm);
  end;
  execute 'reset role';

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  perform public.draw_group(current_setting('test.gid')::uuid);
  execute 'reset role';

  -- each user reveals: never themselves
  v_self := 0;
  for r in select user_id from public.group_members where group_id = current_setting('test.gid')::uuid loop
    perform pg_temp.act_as(r.user_id);
    if exists (select 1 from public.reveal_assignment(current_setting('test.gid')::uuid) x
               join public.group_members m on m.group_id = current_setting('test.gid')::uuid and m.display_name = x.display_name
               where m.user_id = r.user_id) then
      v_self := v_self + 1;
    end if;
    execute 'reset role';
  end loop;
  perform pg_temp.ok('reveal never returns yourself', v_self = 0, 'self=' || v_self);
  perform pg_temp.ok('draw notified everyone',
    (select count(*) = 4 from public.notifications where type = 'draw_done' and group_id = current_setting('test.gid')::uuid));

  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  begin
    perform public.draw_group(current_setting('test.gid')::uuid, 'nombre mal');
    perform pg_temp.ok('redraw requires exact name', false);
  exception when others then perform pg_temp.ok('redraw requires exact name', sqlerrm = 'CONFIRM_MISMATCH', sqlerrm);
  end;
  execute 'reset role';
end $$;

-- 200 redraws: always a derangement + a full permutation
do $$
declare i int; v_bad int := 0; v_dist text;
begin
  create temp table a1_receivers (receiver uuid);
  for i in 1..200 loop
    update public.groups set draw_count = 1 where id = current_setting('test.gid')::uuid;
    perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
    perform public.draw_group(current_setting('test.gid')::uuid, 'Navidad Test');
    execute 'reset role';
    if exists (select 1 from public.assignments where group_id = current_setting('test.gid')::uuid and giver_id = receiver_id)
       or (select count(distinct receiver_id) from public.assignments where group_id = current_setting('test.gid')::uuid) <> 4
       or (select count(*) from public.assignments where group_id = current_setting('test.gid')::uuid) <> 4 then
      v_bad := v_bad + 1;
    end if;
    insert into a1_receivers select receiver_id from public.assignments
      where group_id = current_setting('test.gid')::uuid and giver_id = '00000000-0000-0000-0000-0000000000a1';
  end loop;
  select string_agg(c::text, ',' order by c) into v_dist from (select count(*) c from a1_receivers group by receiver) s;
  perform pg_temp.ok('200 draws: no self, full permutation', v_bad = 0, 'bad=' || v_bad);
  perform pg_temp.ok('distribution of Ana''s receiver is spread (3 options)',
    (select count(distinct receiver) = 3 and min(c) > 40 from (select receiver, count(*) c from a1_receivers group by receiver) s), v_dist);
end $$;

do $$
begin
  update public.groups set draw_count = 4 where id = current_setting('test.gid')::uuid;
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  begin
    perform public.draw_group(current_setting('test.gid')::uuid, 'Navidad Test');
    perform pg_temp.ok('redraw limit', false);
  exception when others then perform pg_temp.ok('redraw limit', sqlerrm = 'REDRAW_LIMIT', sqlerrm);
  end;
  execute 'reset role';
end $$;

-- ---------------------------------------------------------------- rate limit
do $$
declare i int; v_err text := null;
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a5');
  for i in 1..11 loop
    begin
      perform public.get_invite_preview(null, 'ZZZZZZZ' || (i % 8 + 2));
    exception when others then v_err := sqlerrm; exit;
    end;
  end loop;
  execute 'reset role';
  perform pg_temp.ok('11th code attempt is rate limited', v_err = 'RATE_LIMITED', coalesce(v_err, 'no error'));
end $$;

-- ---------------------------------------------------------------- account deletion undoes the draw
do $$
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a2');
  perform public.prepare_account_deletion();
  execute 'reset role';
  perform pg_temp.ok('deletion undoes draw',
    (select status = 'closed' from public.groups where id = current_setting('test.gid')::uuid)
    and not exists (select 1 from public.assignments where group_id = current_setting('test.gid')::uuid)
    and not exists (select 1 from public.group_members where user_id = '00000000-0000-0000-0000-0000000000a2'));
  perform pg_temp.ok('others notified of draw_undone',
    (select count(*) = 3 from public.notifications where type = 'draw_undone'));
end $$;

-- ---------------------------------------------------------------- cron function is private
do $$
begin
  perform pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');
  begin
    perform public.run_daily_maintenance();
    perform pg_temp.ok('cron fn not callable by users', false);
  exception when insufficient_privilege then perform pg_temp.ok('cron fn not callable by users', true);
  end;
  execute 'reset role';
end $$;

select n, check_name, ok, detail from results order by n;
rollback;
