-- Italy, France, Ireland and Canada: CAO as an application system, and one
-- round type per country (like DK) for their own deadline calendars.

alter table public.programmes drop constraint programmes_application_system_check;
alter table public.programmes add constraint programmes_application_system_check check (application_system in
  ('common_app','coalition','ucas','studielink','uni_assist','optagelse','cao','direct'));

alter table public.admission_rounds drop constraint admission_rounds_type_check;
alter table public.admission_rounds add constraint admission_rounds_type_check check (type in
  ('ED','ED2','EA','REA','RD','UCAS_OCT','UCAS_JAN','NL_NUMERUS_FIXUS','NL_REGULAR','DK','DE_WINTER','DE_SUMMER',
   'IT','FR','IE_CAO','CA','ROLLING'));

-- Onboarding: countries outside the list, typed by the student.
alter table public.profiles add column other_countries text check (char_length(other_countries) <= 200);
grant insert (other_countries), update (other_countries) on public.profiles to authenticated;

-- AI matcher: one row per run. Students read their own; the server inserts
-- them as the student (RLS) and counts today's rows for the daily limit.
create table public.match_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  answers jsonb not null,
  result jsonb not null
);
create index on public.match_runs (user_id, created_at desc);
alter table public.match_runs enable row level security;
create policy match_runs_own on public.match_runs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert on public.match_runs to authenticated;
grant all on public.match_runs to service_role;
