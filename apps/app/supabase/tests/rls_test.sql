-- Fails (raises) on the first broken rule. Run by scripts/test-db.sh.
\set ON_ERROR_STOP on

insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com'),
  ('00000000-0000-0000-0000-0000000000ad', 'admin@example.com');
insert into public.profiles (id, role) values ('00000000-0000-0000-0000-0000000000ad', 'admin');

-- 1. A published row without a source is rejected.
do $$ begin
  begin
    insert into public.universities (name, country, published) values ('Example University A', 'US', true);
    raise exception 'FAIL: published university without source was accepted';
  exception when check_violation then null; end;
  begin
    insert into public.universities (name, country, published, source_url, verified_at)
      values ('Example University A', 'US', true, 'http://example.com', '2026-10-01');
    raise exception 'FAIL: non-https source was accepted';
  exception when check_violation then null; end;
end $$;

-- Sample data, clearly sample.
insert into public.universities (id, name, country, published, source_url, verified_at) values
  ('10000000-0000-0000-0000-000000000001', 'Example University A', 'US', true, 'https://example.com/a', '2026-10-01'),
  ('10000000-0000-0000-0000-000000000002', 'Example University B (draft)', 'NL', false, null, null);
insert into public.programmes (id, university_id, name, application_system, published, source_url, verified_at) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Example BA', 'common_app', true, 'https://example.com/a/ba', '2026-10-01');
insert into public.admission_rounds (id, programme_id, type, deadline, published, source_url, verified_at) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'RD', '2027-01-05', true, 'https://example.com/a/rd', '2026-10-01'),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'ED', '2026-11-01', false, null, null);

-- 2. Signed-in student A.
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);

do $$ begin
  -- cannot make themselves admin
  begin
    insert into public.profiles (id, role) values ('00000000-0000-0000-0000-00000000000a', 'admin');
    raise exception 'FAIL: student created an admin profile';
  exception when insufficient_privilege or check_violation then null; end;
end $$;
insert into public.profiles (id, role) values ('00000000-0000-0000-0000-00000000000a', 'student');

do $$ begin
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'FAIL: student changed own role';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set calendar_token = 'guessable' where id = auth.uid();
    raise exception 'FAIL: student set own calendar token';
  exception when insufficient_privilege then null; end;
  if (select count(*) from public.universities) <> 1 then
    raise exception 'FAIL: student sees unpublished universities';
  end if;
  if (select count(*) from public.admission_rounds) <> 1 then
    raise exception 'FAIL: student sees unpublished rounds';
  end if;
  begin
    insert into public.applications (user_id, round_id) values (auth.uid(), '30000000-0000-0000-0000-000000000002');
    raise exception 'FAIL: application to unpublished round accepted';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.universities (name, country) values ('Sneaky', 'US');
    raise exception 'FAIL: student wrote to universities';
  exception when insufficient_privilege then null; end;
end $$;

insert into public.applications (id, user_id, round_id) values
  ('40000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-000000000001');
insert into public.tasks (user_id, application_id, key, title, kind, due_date) values
  ('00000000-0000-0000-0000-00000000000a', '40000000-0000-0000-0000-00000000000a', 'k1', 'Task A', 'system', '2026-12-01');
select public.rotate_calendar_token() is not null as rotated;

-- 3. Student B cannot see or touch A's rows.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
insert into public.profiles (id) values ('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.profiles) <> 1 then raise exception 'FAIL: B sees other profiles'; end if;
  if (select count(*) from public.applications) <> 0 then raise exception 'FAIL: B sees A applications'; end if;
  if (select count(*) from public.tasks) <> 0 then raise exception 'FAIL: B sees A tasks'; end if;
  update public.tasks set status = 'done';
  delete from public.applications;
  begin
    insert into public.tasks (user_id, key, title, kind, due_date)
      values ('00000000-0000-0000-0000-00000000000a', 'evil', 'x', 'custom', '2026-12-01');
    raise exception 'FAIL: B inserted a task for A';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.tasks (user_id, application_id, key, title, kind, due_date)
      values (auth.uid(), '40000000-0000-0000-0000-00000000000a', 'evil2', 'x', 'custom', '2026-12-01');
    raise exception 'FAIL: B attached a task to A application';
  exception when insufficient_privilege then null; end;
  if (select count(*) from public.source_checks) <> 0 then raise exception 'FAIL: B sees source checks'; end if;
end $$;

-- 4. Anonymous sees nothing.
reset role;
set role anon;
do $$ begin
  begin
    perform count(*) from public.universities;
    raise exception 'FAIL: anon read universities';
  exception when insufficient_privilege then null; end;
end $$;

-- 5. A's rows survived B's attempts; admin sees drafts.
reset role;
do $$ begin
  if (select status from public.tasks where key = 'k1') <> 'todo' then raise exception 'FAIL: B changed A task'; end if;
  if (select count(*) from public.applications) <> 1 then raise exception 'FAIL: B deleted A application'; end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000ad', false);
do $$ begin
  if (select count(*) from public.universities) <> 2 then raise exception 'FAIL: admin cannot see drafts'; end if;
  if (select count(*) from public.cited_sources) <> 3 then raise exception 'FAIL: cited_sources wrong'; end if;
end $$;

\echo 'ALL DB TESTS PASSED'
