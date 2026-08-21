# Paloma — Digital Cafe Menu

## Structure

```
food-menu/
├── frontend/
│   ├── customer/   Public menu PWA (no auth). Run: cd frontend/customer && npm install && npm run dev  → :5173
│   └── admin/      Staff dashboard (Supabase Auth). Run: cd frontend/admin && npm install && npm run dev → :5174
├── backend/         Express API. Run: cd backend && npm install && npm run dev → :4000
├── database/
│   ├── migrations/  Run 0001_init.sql against your Supabase project first
│   ├── policies/     Then rls.sql
│   └── seed/          Then seed.sql (dev/demo data only)
└── shared/           Types + temporary mock data, imported by both frontends
```

## Setup order

1. Create a Supabase project.
2. In the SQL editor, run `database/migrations/0001_init.sql`, then `database/policies/rls.sql`, then (optionally, for local dev) `database/seed/seed.sql`.
3. Create your first admin user in Supabase Auth (dashboard → Authentication → Add user). The DB trigger auto-creates their `profiles` row as `staff`; promote with:
   ```sql
   update profiles set role = 'owner' where email = 'you@yourcafe.com';
   ```
4. Copy `backend/.env.example` → `backend/.env` and fill in your Supabase URL + service role key.
5. `cd backend && npm install && npm run dev`
6. Copy `frontend/admin/.env.example` → `.env`, `frontend/customer/.env.example` → `.env`.
7. `cd frontend/customer && npm install && npm run dev`
8. `cd frontend/admin && npm install && npm run dev`

## Current state

- **Database + RLS**: done — see `database/`.
- **Backend**: done — public read routes (`/api/menu`, `/api/menu/version`) and protected admin CRUD routes (`/api/admin/...`) with server-side role checks, input validation, rate limiting, and audit logging.
- **Admin frontend**: done — `AdminAuthContext` uses real Supabase Auth (`signInWithPassword`, session persistence, token refresh) and re-verifies the caller's role via `GET /api/admin/me` on every session change. `AdminDataContext` calls the authenticated `/api/admin/...` endpoints for every mutation and updates state only from the server's response.
- **Customer frontend**: done — `MenuDataContext` is offline-first: it renders instantly from an IndexedDB cache (Dexie), checks `GET /api/menu/version` in the background, and only pulls the full `GET /api/menu` payload on a version mismatch. Registered as an installable PWA (`vite-plugin-pwa`) with a service worker and manifest/icons.

See `IMPLEMENTATION_GUIDE.md` for exactly what changed in this pass and how to bring it up locally.

## Security notes

- The Supabase **service role key** lives only in `backend/.env` — never in either frontend, never committed.
- Every admin write requires a verified Supabase session **and** an independent role lookup against the `profiles` table on every request — nothing is trusted from the client.
- RLS policies deny all writes from `anon`/`authenticated` roles by default (no write policy exists) — only the backend's service role can write.

## Production menu data

The development seed is still demo-only. For the real Bougie Bistro menu, use `database/production/clear_demo_data.sql` once, then add the real categories/items from the admin dashboard. `database/production/menu-import-template.csv` contains the starter item list you provided; fill in the actual INR prices before using it as an import reference.

Menu items now support optional Half/Full pricing: `price` is the full price, `halfPrice` is optional, and `hasHalfFull` controls whether customers see the size selector.
