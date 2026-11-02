-- Unikat app schema v1: profiles, requirements database, plan, source watch.
-- Rule: nothing reaches a student without source_url (https) and verified_at.

-- ---------- helpers ----------

-- A published row must carry an https source and a verified date.
create or replace function public.has_source(url text, verified date)
returns boolean language sql immutable as $$
  select url is not null and url ~ '^https://' and verified is not null
$$;

-- 48 random hex characters for calendar and parent links.
create or replace function public.random_token()
returns text language sql volatile as $$
  select replace(gen_random_uuid()::text, '-', '') || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)
$$;

-- ---------- profiles ----------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student','parent','admin')),
  first_name text check (char_length(first_name) <= 80),
  locale text not null default 'pl' check (locale in ('pl','en')),
  year_of_school int check (year_of_school between 1 and 4),
  curriculum text check (curriculum in ('ib','matura','other')),
  predicted_grades jsonb,
  tests jsonb not null default '[]',
  budget_per_year_eur int check (budget_per_year_eur between 0 and 200000),
  target_countries text[] not null default '{}',
  intended_major text check (char_length(intended_major) <= 120),
  is_minor boolean not null default false,
  parent_email text check (parent_email is null or parent_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  consent_given_at timestamptz,
  onboarded_at timestamptz,
  calendar_token text not null unique default public.random_token(),
  created_at timestamptz not null default now(),
  constraint minor_needs_parent check (not is_minor or parent_email is not null)
);

-- Readable inside policies without recursing into profiles' own RLS.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

-- ---------- requirements database ----------

create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null check (country ~ '^[A-Z]{2}$'),
  city text,
  website text check (website is null or website ~ '^https://'),
  cost_of_attendance numeric check (cost_of_attendance >= 0),
  cost_year text,                    -- academic year the cost is for, e.g. 2026-27
  currency text check (currency in ('USD','EUR','GBP','DKK','CAD','CHF','PLN')),
  aid_policy_international text check (aid_policy_international in
    ('need_blind_full_need','need_aware_full_need','need_aware_partial','merit_only','none','eu_low_tuition')),
  aid_notes text,
  npc_url text check (npc_url is null or npc_url ~ '^https://'),
  source_url text,
  evidence_quote text,               -- exact sentence on the source page
  verified_at date,
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint universities_published_needs_source check (not published or public.has_source(source_url, verified_at))
);

create table public.programmes (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id) on delete cascade,
  name text not null,
  application_system text not null check (application_system in
    ('common_app','coalition','ucas','studielink','uni_assist','optagelse','direct')),
  curriculum_notes text,
  english_requirement text,
  source_url text,
  evidence_quote text,               -- exact sentence on the source page
  verified_at date,
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint programmes_published_needs_source check (not published or public.has_source(source_url, verified_at))
);
create index on public.programmes (university_id);

create table public.admission_rounds (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  type text not null check (type in
    ('ED','ED2','EA','REA','RD','UCAS_OCT','UCAS_JAN','NL_NUMERUS_FIXUS','NL_REGULAR','DK','DE_WINTER','DE_SUMMER','ROLLING')),
  deadline date not null,
  deadline_time_note text,
  decision_date date,
  reply_by date,
  source_url text,
  evidence_quote text,               -- exact sentence on the source page
  verified_at date,
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint rounds_published_needs_source check (not published or public.has_source(source_url, verified_at)),
  constraint rounds_decision_after_deadline check (decision_date is null or decision_date >= deadline)
);
create index on public.admission_rounds (programme_id);

create table public.requirements (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.admission_rounds(id) on delete cascade,
  type text not null check (type in ('essay','test','recommendation','document','financial','interview','portfolio','form','fee')),
  title text not null,
  details text,
  mandatory boolean not null default true,
  days_before_deadline int not null default 14 check (days_before_deadline between 0 and 365),
  source_url text not null,
  evidence_quote text,
  verified_at date not null,
  constraint requirements_need_source check (public.has_source(source_url, verified_at))
);
create index on public.requirements (round_id);

-- ---------- plan ----------

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  round_id uuid not null references public.admission_rounds(id) on delete restrict,
  status text not null default 'draft' check (status in
    ('draft','in_progress','ready_to_submit','submitted','decision_pending','admitted','waitlisted','rejected','enrolled','declined','withdrawn')),
  created_at timestamptz not null default now(),
  unique (user_id, round_id)
);
create index on public.applications (user_id);

-- Tasks are generated by the deadline engine. `key` is stable so a rebuild
-- updates dates in place and keeps what the student already ticked off.
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  requirement_id uuid references public.requirements(id) on delete set null,
  key text not null,
  title text not null check (char_length(title) <= 300),
  details text,
  link text check (link is null or link ~ '^https://'),
  kind text not null check (kind in ('requirement','system','test','mentor_check','custom')),
  due_date date not null,
  status text not null default 'todo' check (status in ('todo','done','skipped')),
  reminded_at jsonb not null default '[]',
  created_at timestamptz not null default now(),
  unique (user_id, key)
);
create index on public.tasks (user_id, due_date);
create index on public.tasks (due_date) where status = 'todo';

-- ---------- source watch ----------

-- One row per official page we cite. A daily job fetches each page, pulls
-- out the dates and amounts on it, and flags the page when they change.
create table public.source_checks (
  url text primary key check (url ~ '^https://'),
  facts jsonb not null default '[]',      -- dates and amounts found on the page
  last_status int,
  last_checked_at timestamptz,
  last_changed_at timestamptz,
  added_facts jsonb not null default '[]',
  removed_facts jsonb not null default '[]',
  missing_quotes jsonb not null default '[]',  -- rows whose quote is no longer on the page
  needs_review boolean not null default false,
  error text
);

-- Every source used by a published row, with what cites it.
create or replace view public.cited_sources with (security_invoker = true) as
  select source_url as url, 'university' as kind, id as row_id, evidence_quote, verified_at from public.universities where published
  union all
  select source_url, 'programme', id, evidence_quote, verified_at from public.programmes where published
  union all
  select source_url, 'round', id, evidence_quote, verified_at from public.admission_rounds where published
  union all
  select r.source_url, 'requirement', r.id, r.evidence_quote, r.verified_at
    from public.requirements r join public.admission_rounds ar on ar.id = r.round_id where ar.published;

-- ---------- updated_at ----------

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger universities_touch before update on public.universities for each row execute function public.touch_updated_at();
create trigger programmes_touch before update on public.programmes for each row execute function public.touch_updated_at();
create trigger rounds_touch before update on public.admission_rounds for each row execute function public.touch_updated_at();
