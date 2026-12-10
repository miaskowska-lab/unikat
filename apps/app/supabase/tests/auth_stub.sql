-- Minimal stand-in for what Supabase provides, so migrations and RLS can be
-- tested on plain Postgres in CI. Not applied to the real project.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth, public to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated;
-- Like the project setting "Automatically expose new tables" = off: no
-- default table grants, the migrations must grant everything they need.
