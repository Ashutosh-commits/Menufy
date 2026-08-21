-- 0002_half_full_pricing.sql
-- Adds optional half/full quantity pricing to menu items.

alter table public.menu_items
  add column if not exists half_price numeric(10, 2),
  add column if not exists has_half_full boolean not null default false;

alter table public.menu_items
  drop constraint if exists menu_items_half_price_valid;

alter table public.menu_items
  add constraint menu_items_half_price_valid
  check (half_price is null or (half_price >= 0 and half_price < price));
