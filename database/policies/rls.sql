-- rls.sql
-- Row Level Security policies.
--
-- Design: public (anon) and authenticated roles get READ-ONLY access to
-- published data. No INSERT/UPDATE/DELETE policy is defined for any
-- client-facing role — with RLS enabled and no write policy, Postgres
-- default-denies all writes from anon/authenticated. The only way to write
-- is through the backend's Supabase service role key, which bypasses RLS
-- by design and is never exposed to any frontend.
--
-- This means even if the anon key leaked, or a customer's JWT were somehow
-- forged, there is no policy anywhere that lets them write to these tables.

alter table categories enable row level security;
alter table menu_items enable row level security;
alter table notices enable row level security;
alter table profiles enable row level security;
alter table audit_log enable row level security;
alter table menu_meta enable row level security;

-- ─── categories ─────────────────────────────────────────────────────────
drop policy if exists "public read active categories" on categories;
create policy "public read active categories" on categories
  for select
  to anon, authenticated
  using (active = true);

-- ─── menu_items ─────────────────────────────────────────────────────────
drop policy if exists "public read available items" on menu_items;
create policy "public read available items" on menu_items
  for select
  to anon, authenticated
  using (available = true);

-- ─── notices ────────────────────────────────────────────────────────────
drop policy if exists "public read active notices" on notices;
create policy "public read active notices" on notices
  for select
  to anon, authenticated
  using (active = true);

-- ─── menu_meta ──────────────────────────────────────────────────────────
-- Public needs to read the version counter to know whether to re-sync.
drop policy if exists "public read menu version" on menu_meta;
create policy "public read menu version" on menu_meta
  for select
  to anon, authenticated
  using (true);

-- ─── profiles ───────────────────────────────────────────────────────────
-- A logged-in admin may read their own profile row (so the admin SPA can
-- show their role) but nothing else, and cannot write to it at all —
-- role changes must be done by an owner via direct SQL/dashboard, never
-- through the app itself.
drop policy if exists "users read own profile" on profiles;
create policy "users read own profile" on profiles
  for select
  to authenticated
  using (id = auth.uid());

-- ─── audit_log ──────────────────────────────────────────────────────────
-- Not exposed to any client role at all; only the backend's service role
-- (which bypasses RLS) writes and reads it. No policy = no client access.
