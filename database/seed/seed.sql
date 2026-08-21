-- seed.sql
-- Dev/demo seed data — matches the mock data used in the frontend prototype.
-- Do not run this against production; it's for local development only.

insert into categories (id, name, icon, display_order, active) values
  (gen_random_uuid(), 'Coffee',      '☕', 1, true),
  (gen_random_uuid(), 'Tea',         '🍵', 2, true),
  (gen_random_uuid(), 'Cold Drinks', '🧊', 3, true),
  (gen_random_uuid(), 'Food',        '🥐', 4, true),
  (gen_random_uuid(), 'Pastries',    '🧁', 5, true);

-- Menu items reference categories by name via a lookup CTE, since ids are
-- generated above. Adjust prices/descriptions freely — this is just enough
-- to exercise the app end-to-end.
with cat as (select id, name from categories)
insert into menu_items (category_id, name, description, price, available, popular, note, display_order)
select cat.id, v.name, v.description, v.price, v.available, v.popular, v.note, v.display_order
from (values
  ('Coffee', 'Espresso',   'Single origin double shot. Rich, intense, velvet crema.', 3.50, true, true, null, 1),
  ('Coffee', 'Flat White', 'Micro-foamed whole milk over a ristretto double shot.',   4.80, true, true, null, 2),
  ('Coffee', 'Cappuccino', 'Equal parts espresso, steamed milk, and dry foam.',       4.50, true, false, null, 3),
  ('Coffee', 'Latte',      'Smooth espresso with silky steamed milk.',                5.00, true, false, null, 4),
  ('Tea', 'Matcha Latte',  'Ceremonial grade matcha, oat milk, light honey.',         5.50, true, true, null, 1),
  ('Tea', 'Chai Latte',    'House-spiced masala chai with warm oat milk.',            5.20, true, false, null, 2),
  ('Cold Drinks', 'House Lemonade', 'House-pressed lemon, elderflower, sparkling water.', 4.50, true, true, null, 1),
  ('Cold Drinks', 'Still Water',    'Premium still spring water, 500 ml.',                2.50, true, false, null, 2),
  ('Food', 'Avocado Toast', 'Smashed avocado, soft-boiled egg, chilli flakes, sourdough.', 12.50, true, true, null, 1),
  ('Food', 'Quiche of the Day', 'Ask your server for today''s selection.', 11.50, true, false, 'Ask barista for today''s variety', 2),
  ('Pastries', 'Almond Croissant', 'Butter-laminated, almond cream filled.', 5.50, true, true, null, 1),
  ('Pastries', 'Pain au Chocolat', 'Dark chocolate batons in all-butter puff pastry.', 5.00, true, false, null, 2)
) as v(cat_name, name, description, price, available, popular, note, display_order)
join cat on cat.name = v.cat_name;

insert into notices (message, type, active) values
  ('We''re open until 6 pm today — swing by before the evening rush!', 'info', true),
  ('Our espresso machine is being serviced. Filter and cold brew only until 10 am.', 'warning', false);

-- ─── Creating your first admin ───────────────────────────────────────────
-- 1. Create the user in Supabase Auth (dashboard → Authentication → Add
--    user, or via the Supabase CLI/API) with their email + a password.
--    The `on_auth_user_created` trigger from 0001_init.sql will
--    automatically create a matching `profiles` row with role = 'staff'.
-- 2. Promote them to owner if needed:
--      update profiles set role = 'owner' where email = 'owner@yourcafe.com';
