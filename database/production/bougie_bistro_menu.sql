-- Bougie Bistro production menu
-- Suggested INR pricing based on the requested momo range and Indian casual-dining positioning.
-- For half/full items: full price = 2 × half price - ₹10.

BEGIN;
delete from public.menu_items;
delete from public.categories;
delete from public.notices;

WITH new_categories AS (
  INSERT INTO public.categories (name, icon, display_order, active) VALUES
    ('Momos', '🥟', 1, true),
    ('Noodles', '🍜', 2, true),
    ('Shakes', '🥤', 3, true),
    ('Snacks', '🍟', 4, true),
    ('Water', '💧', 5, true),
    ('Soft Drinks', '🥤', 6, true)
  RETURNING id, name
)
INSERT INTO public.menu_items (category_id, name, description, price, half_price, has_half_full, available, popular, note, display_order)
SELECT c.id, v.name, v.description, v.price, v.half_price, v.has_half_full, true, v.popular, NULL, v.display_order
FROM new_categories c
JOIN (VALUES
  ('Momos', 'Steam Veg Momo', 'Steamed vegetable momos served hot with house chutney.', 110.00, 60.00, true, true, 1),
  ('Momos', 'Steam Paneer Momo', 'Steamed paneer momos with onion, herbs and house chutney.', 130.00, 70.00, true, false, 2),
  ('Momos', 'Fried Veg Momo', 'Crispy fried vegetable momos with spicy dip.', 120.00, 65.00, true, false, 3),
  ('Momos', 'Fried Paneer Momo', 'Crispy fried paneer momos with spicy dip.', 140.00, 75.00, true, false, 4),
  ('Momos', 'Tandoori Veg Momo', 'Char-grilled momos finished with tandoori masala and smoky sauce.', 130.00, 70.00, true, false, 5),
  ('Momos', 'Tandoori Paneer Momo', 'Char-grilled paneer momos finished with tandoori masala.', 150.00, 80.00, true, true, 6),
  ('Momos', 'Afghani Veg Momo', 'Creamy, mildly spiced Afghani-style momos.', 150.00, 80.00, true, false, 7),
  ('Momos', 'Afghani Paneer Momo', 'Creamy Afghani paneer momos with rich smoky seasoning.', 180.00, 95.00, true, true, 8),
  ('Noodles', 'Hakka Noodles', 'Wok-tossed noodles with vegetables, garlic and Indo-Chinese sauces.', 130.00, 70.00, true, true, 9),
  ('Noodles', 'Singapore Noodles', 'Spicy wok-tossed noodles with vegetables and aromatic seasoning.', 140.00, 75.00, true, false, 10),
  ('Noodles', 'Garlic Noodles', 'Garlic-forward wok noodles with fresh vegetables and herbs.', 120.00, 65.00, true, false, 11),
  ('Noodles', 'Chowmein', 'Classic Indian-style chowmein with vegetables and savoury sauces.', 110.00, 60.00, true, true, 12),
  ('Shakes', 'Oreo Shake', 'Thick vanilla shake blended with Oreo cookies and cream.', 140.00, NULL, false, true, 13),
  ('Shakes', 'Vanilla Shake', 'Classic creamy vanilla shake, chilled and smooth.', 120.00, NULL, false, false, 14),
  ('Snacks', 'Potato Twister', 'Crispy spiral-cut potato with seasoning and dip.', 100.00, NULL, false, true, 15),
  ('Snacks', 'Spring Roll', 'Crispy vegetable spring rolls served with chilli sauce.', 90.00, NULL, false, false, 16),
  ('Water', 'Water', 'Packaged drinking water.', 20.00, NULL, false, false, 17),
  ('Soft Drinks', 'Pepsi', 'Chilled soft drink.', 40.00, NULL, false, false, 18),
  ('Soft Drinks', 'Coke', 'Chilled soft drink.', 40.00, NULL, false, false, 19),
  ('Soft Drinks', 'Sprite', 'Chilled soft drink.', 40.00, NULL, false, false, 20)
) AS v(cat_name, name, description, price, half_price, has_half_full, popular, display_order) ON c.name = v.cat_name;

-- Optional welcome notice. Keep/remove according to the cafe owner.
INSERT INTO public.notices (message, type, active) VALUES ('Welcome to Bougie Bistro — fresh flavours, made to order.', 'info', true);

COMMIT;