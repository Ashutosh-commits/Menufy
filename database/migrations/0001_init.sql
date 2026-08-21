-- 0001_init.sql
-- Core schema for the digital cafe menu app.
-- Run this against your Supabase project (SQL editor, or `supabase db push`).

create extension if not exists pgcrypto;

-- ─── Roles ──────────────────────────────────────────────────────────────
-- Every admin user has a row here, keyed to their Supabase Auth user id.
-- Role is looked up server-side on every admin request — it is never
-- trusted from a JWT claim or from anything the client sends.
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null check (role in ('owner', 'staff')) default 'staff',
  created_at timestamptz not null default now()
);

-- ─── Menu data ──────────────────────────────────────────────────────────
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  icon text not null default '📋',
  display_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete restrict,
  name text not null check (char_length(trim(name)) > 0),
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  available boolean not null default true,
  popular boolean not null default false,
  note text,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_items_category on menu_items(category_id);
create index if not exists idx_menu_items_available on menu_items(available);

create table if not exists notices (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(trim(message)) > 0),
  type text not null check (type in ('info', 'warning')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Audit log ──────────────────────────────────────────────────────────
create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  diff jsonb,
  created_at timestamptz not null default now()
);

-- ─── Change tracking for customer sync ─────────────────────────────────
-- A single row whose `version` increments on any menu-affecting write.
-- Customer apps compare this against their cached version to decide
-- whether to re-fetch the full menu payload.
create table if not exists menu_meta (
  id int primary key default 1,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);
insert into menu_meta (id, version) values (1, 1) on conflict (id) do nothing;

-- ─── Triggers: bump updated_at + menu_meta.version on any write ────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function bump_menu_version()
returns trigger language plpgsql as $$
begin
  update menu_meta set version = version + 1, updated_at = now() where id = 1;
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_categories_updated_at on categories;
create trigger trg_categories_updated_at before update on categories
  for each row execute function set_updated_at();

drop trigger if exists trg_menu_items_updated_at on menu_items;
create trigger trg_menu_items_updated_at before update on menu_items
  for each row execute function set_updated_at();

drop trigger if exists trg_notices_updated_at on notices;
create trigger trg_notices_updated_at before update on notices
  for each row execute function set_updated_at();

drop trigger if exists trg_categories_version on categories;
create trigger trg_categories_version after insert or update or delete on categories
  for each row execute function bump_menu_version();

drop trigger if exists trg_menu_items_version on menu_items;
create trigger trg_menu_items_version after insert or update or delete on menu_items
  for each row execute function bump_menu_version();

drop trigger if exists trg_notices_version on notices;
create trigger trg_notices_version after insert or update or delete on notices
  for each row execute function bump_menu_version();

-- ─── Keep profiles in sync with new auth users (optional convenience) ──
-- New Supabase Auth users default to 'staff'; promote to 'owner' manually
-- via SQL, e.g.: update profiles set role = 'owner' where email = '...';
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, role)
  values (new.id, new.email, 'staff')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
