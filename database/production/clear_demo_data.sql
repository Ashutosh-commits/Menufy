-- Run only when you are ready to replace the development/demo menu.
-- This deletes menu content, but not admin/auth users.

delete from public.menu_items;
delete from public.categories;
delete from public.notices;

-- Add your real categories/items using the Bougie Bistro admin dashboard.
