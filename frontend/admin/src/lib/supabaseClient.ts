import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  // Fail loudly at startup rather than mysteriously later — a misconfigured
  // admin app should never silently fall back to a broken auth state.
  throw new Error(
    'Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill them in.',
  )
}

/**
 * This client is initialized with the **anon key only**. It is used
 * exclusively for Supabase Auth (sign in, sign out, session refresh) — it
 * never reads or writes application tables directly.
 *
 * All menu data reads/writes go through the Express API (`src/lib/api.ts`),
 * which authenticates the caller's JWT server-side and uses the Supabase
 * *service role* key that only ever lives in `backend/.env`. This client
 * never has, and must never be given, that key.
 */
export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
