-- Row level security. Students see only their own rows; everyone signed in
-- reads published data; only admins write data. Service role bypasses RLS
-- (cron jobs, calendar feed).

alter table public.profiles enable row level security;
alter table public.universities enable row level security;
alter table public.programmes enable row level security;
alter table public.admission_rounds enable row level security;
alter table public.requirements enable row level security;
alter table public.applications enable row level security;
alter table public.tasks enable row level security;
alter table public.source_checks enable row level security;

-- profiles: own row only. A user can never make themselves admin.
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_insert on public.profiles for insert to authenticated
  with check (id = auth.uid() and role in ('student','parent'));
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Students may edit their profile fields but never id, role or the calendar
-- token. The token is only rotated through rotate_calendar_token().
revoke insert, update on public.profiles from authenticated;
grant insert (id, role, first_name, locale, year_of_school, curriculum, predicted_grades, tests,
  budget_per_year_eur, target_countries, intended_major, is_minor, parent_email, consent_given_at, onboarded_at)
  on public.profiles to authenticated;
grant update (first_name, locale, year_of_school, curriculum, predicted_grades, tests,
  budget_per_year_eur, target_countries, intended_major, is_minor, parent_email, consent_given_at, onboarded_at)
  on public.profiles to authenticated;

create or replace function public.rotate_calendar_token()
returns text language sql volatile security definer set search_path = public as $$
  update public.profiles set calendar_token = public.random_token()
  where id = auth.uid() returning calendar_token
$$;
revoke execute on function public.rotate_calendar_token() from public, anon;
grant execute on function public.rotate_calendar_token() to authenticated;

-- requirements database: published rows for students, everything for admins.
create policy universities_read on public.universities for select to authenticated
  using (published or public.is_admin());
create policy universities_admin on public.universities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy programmes_read on public.programmes for select to authenticated
  using (published or public.is_admin());
create policy programmes_admin on public.programmes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy rounds_read on public.admission_rounds for select to authenticated
  using (published or public.is_admin());
create policy rounds_admin on public.admission_rounds for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy requirements_read on public.requirements for select to authenticated
  using (public.is_admin() or exists (
    select 1 from public.admission_rounds ar where ar.id = round_id and ar.published));
create policy requirements_admin on public.requirements for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- applications: own rows, and only for published rounds.
create policy applications_own on public.applications for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from public.admission_rounds ar where ar.id = round_id and ar.published));

-- tasks: own rows.
create policy tasks_own on public.tasks for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and (application_id is null or exists (
    select 1 from public.applications a where a.id = application_id and a.user_id = auth.uid())));

-- source watch: admins only.
create policy source_checks_admin on public.source_checks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Explicit grants: the project does not expose new tables automatically.
-- RLS above decides which rows; these decide which tables at all.
grant usage on schema public to authenticated, service_role;
grant execute on function public.is_admin(), public.has_source(text, date), public.random_token() to authenticated, service_role;
grant select on public.universities, public.programmes, public.admission_rounds, public.requirements to authenticated;
grant insert, update, delete on public.universities, public.programmes, public.admission_rounds, public.requirements to authenticated; -- admins only, by RLS
grant select, insert, update, delete on public.applications, public.tasks to authenticated;
grant select, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.source_checks to authenticated; -- admins only, by RLS
grant select on public.cited_sources to authenticated;
grant all on all tables in schema public to service_role;

-- Nothing for anonymous visitors.
revoke all on all tables in schema public from anon;
