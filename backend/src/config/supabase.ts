import { createClient } from '@supabase/supabase-js'
import { env } from './env.js'

/**
 * Service-role Supabase client.
 *
 * This key bypasses Row Level Security entirely, which is exactly why it
 * must only exist here, server-side. Every write in this codebase goes
 * through this client, and only after `authGuard` + `requireRole` have
 * independently verified the caller.
 */
export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})
