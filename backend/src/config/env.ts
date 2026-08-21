import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),

  // Supabase project config. SERVICE_ROLE_KEY is the powerful key that
  // bypasses RLS — it must only ever live here, in the backend's process
  // env, and must never be sent to any frontend, logged, or committed.
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),

  // Comma-separated list of allowed CORS origins, e.g.
  // "https://menu.yourcafe.com,https://admin.yourcafe.com"
  ALLOWED_ORIGINS: z.string().min(1),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:')
  console.error(parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = parsed.data

export const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map(o => o.trim()).filter(Boolean)
