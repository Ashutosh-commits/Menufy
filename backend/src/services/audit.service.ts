import { supabaseAdmin } from '../config/supabase.js'
import type { AuthedUser } from '../middleware/authGuard.js'

export async function logAdminAction(params: {
  actor: AuthedUser
  action: string
  entityType: string
  entityId?: string
  diff?: unknown
}) {
  const { error } = await supabaseAdmin.from('audit_log').insert({
    actor_id: params.actor.id,
    actor_email: params.actor.email,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId,
    diff: params.diff ?? null,
  })

  // Audit logging failures shouldn't take down the actual admin action —
  // log to stderr so it's visible in server logs/monitoring instead.
  if (error) {
    console.error('Failed to write audit log entry:', error.message)
  }
}
