# Implementation Guide — Auth, Data & Offline Wiring

This covers the three "next steps" from the previous session, now implemented:

1. Admin frontend → real Supabase Auth + the Express admin API
2. Customer frontend → `GET /api/menu`
3. IndexedDB caching + offline sync + PWA service worker

## 1. What changed

### New files

| File | Purpose |
|---|---|
| `frontend/admin/src/lib/supabaseClient.ts` | Supabase client, **anon key only** — used solely for sign-in/out/session, never for reading/writing tables. |
| `frontend/admin/src/lib/api.ts` | Typed fetch client for `/api/admin/...`. Attaches the session JWT as `Authorization: Bearer`. |
| `frontend/customer/src/lib/api.ts` | Fetch client for the two public routes: `GET /api/menu`, `GET /api/menu/version`. |
| `frontend/customer/src/lib/db.ts` | Dexie (IndexedDB) schema — the local cache the customer app actually renders from. |
| `frontend/customer/public/icons/*.png` | Generated PWA icons (192, 512, maskable 512, apple-touch). Placeholder art — swap for your real logo before shipping. |

### Rewritten files

| File | Before → After |
|---|---|
| `frontend/admin/src/context/AdminAuthContext.tsx` | In-memory fake login → real `supabase.auth.signInWithPassword`, session restore + refresh via `onAuthStateChange`, role fetched fresh from `GET /api/admin/me` on every session change (never assumed). |
| `frontend/admin/src/context/AdminDataContext.tsx` | In-memory arrays → every mutator calls the matching `/api/admin/...` endpoint and updates state **only** from the server's response (never from the UI's temporary client-side id, never optimistically). |
| `frontend/customer/src/context/MenuDataContext.tsx` | Static mock data → offline-first: read Dexie cache instantly → check `/api/menu/version` in background → fetch full `/api/menu` only on a version mismatch → write atomically back to Dexie. Retries on `online` events, tab-visibility change, and a 5-minute poll. |
| `frontend/customer/vite.config.ts` | Added `vite-plugin-pwa`: manifest, service worker, `NetworkFirst` runtime caching for `/api/menu*` as a fallback behind the Dexie layer. |
| `frontend/customer/index.html` | Added apple-touch-icon and PWA meta tags. |
| `frontend/admin/.env.example`, `frontend/customer/.env.example` | Filled in with the real variable names now that there's something to point them at. |
| `frontend/admin/src/pages/AdminApp.tsx`, both `ThemeContext.tsx` files, `CartContext.tsx` | Small fix: `React.ReactNode`/`React.FormEvent` → explicit `import type { ReactNode, FormEvent }`. Needed because React 19's type packages no longer expose a global `React` namespace by default — this would have failed the build regardless of the other changes. |

### What did *not* change

- Backend (`backend/`) — untouched, it was already complete.
- Database (`database/`) — untouched.
- Nothing about the authorization model changed: the frontend still never decides who's an admin. `AdminAuthContext`'s `role` field is for UI display only (e.g. hiding an owner-only button); the backend's `authGuard` + `requireRole` middleware re-verify on every single request against the `profiles` table, and RLS denies all writes from anything but the backend's service role regardless.

## 2. Bring it up locally

If you haven't done the one-time Supabase/database setup yet, do that first (from the main `README.md`):

```bash
# 1. Create a Supabase project, then in the SQL editor run, in order:
#    database/migrations/0001_init.sql
#    database/policies/rls.sql
#    database/seed/seed.sql   (optional, dev data only)

# 2. Create your first admin user: Supabase dashboard → Authentication → Add user
#    Then in the SQL editor:
#    update profiles set role = 'owner' where email = 'you@yourcafe.com';
```

Now the part that's new this pass:

```bash
# Backend — unchanged, but needed for everything below
cd backend
cp .env.example .env
# fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (Project Settings → API)
npm install
npm run dev          # → http://localhost:4000

# Admin frontend
cd frontend/admin
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (same project, anon/public key this time)
# VITE_API_BASE_URL already defaults to http://localhost:4000
npm install
npm run dev           # → http://localhost:5174
# log in with the admin user you created above

# Customer frontend
cd frontend/customer
cp .env.example .env
# VITE_API_BASE_URL already defaults to http://localhost:4000
npm install
npm run dev           # → http://localhost:5173
```

### Sanity checks

- Admin: logging in with a non-admin Supabase account should show "This account does not have admin access" and sign you back out — it should **not** let you into the dashboard.
- Admin: create/edit/delete a category, menu item, and notice — refresh the page and confirm the changes persisted (they're now round-tripping through Postgres, not local state).
- Customer: load the menu once online, then use DevTools → Network → "Offline" and reload — the menu should still render from the IndexedDB cache, with the offline banner showing.
- Customer: make a change in the admin dashboard, then reload the customer tab (or wait up to 5 minutes / reconnect if it was offline) — it should pick up the change via the version check.
- Customer: in Chrome DevTools → Application → Manifest, confirm the app is installable (this is what makes "Add to Home Screen" work on iOS/Android).

### If `npm install` / `npm run build` surfaces errors

I verified all the new/changed files with a standalone TypeScript check, but couldn't run a real `npm install` (no network access on my end). If the build turns up anything, paste the output here and I'll fix it directly.

## 3. What happens after this

With all three steps done, the app is **functionally complete** against the original spec. What's left is verification and shipping, roughly in this order:

1. **Local verification** (above) — confirm both frontends actually build and behave as described.
2. **Security pass** — this is worth doing deliberately, not just trusting the design:
   - Try to hit `/api/admin/...` routes with no token, an expired token, and a valid token for a non-admin account — confirm 401/403 in each case.
   - Confirm the admin frontend's `.env` file (with the anon key) is safe to leak — it is, by design, but worth double-checking nothing else snuck into a frontend `.env`.
   - Grep the built frontend bundles (`npm run build`, then check `dist/assets/*.js`) for the string `service_role` or your actual service role key, to catch any accidental leakage before it ships.
3. **Deploy the backend** somewhere it can hold the service role key as a real secret (Railway, Render, Fly.io, a VPS, etc. — not a static host). Set `SUPABASE_SERVICE_ROLE_KEY` and `ALLOWED_ORIGINS` (your real frontend domains) as environment variables there, not in code.
4. **Deploy the frontends** as static builds (`npm run build` → the `dist/` folder) to something like Vercel, Netlify, or Cloudflare Pages — two separate deployments/domains, one for customer, one for admin (or the admin app behind a non-obvious subdomain/path plus its own auth, which it already has).
5. **Point production env vars** at the real backend URL and real Supabase project instead of localhost.
6. **Smoke test in production**: log in as admin, make a change, confirm it shows up on the live customer menu; test the customer PWA install flow on an actual iOS and Android device (PWA install behavior differs between them).
7. **Ongoing**: rotate the Supabase service role key if it's ever exposed by mistake; the `audit_log` table (written by `logAdminAction` on every admin write) gives you a trail if you ever need to investigate a change.

Want me to package this as one zip, or do you want the deployment step (picking hosts, setting up CI) walked through first?
