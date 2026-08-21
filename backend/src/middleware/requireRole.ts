import type { NextFunction, Request, Response } from 'express'
import { supabaseAdmin } from '../config/supabase.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

type Role = 'owner' | 'staff'

/**
 * Must run after `authGuard`. Looks up the authenticated user's role
 * directly from the `profiles` table — every single call, not cached, not
 * read from the JWT payload — and rejects if it isn't one of `allowed`.
 *
 * This is deliberately redundant with the database's RLS policies. RLS
 * protects the data even if this middleware were ever misconfigured or
 * bypassed some other way; this middleware gives fast, explicit 403s and
 * lets each route declare precisely which roles it needs (e.g. deleting a
 * category might be owner-only, while editing a price is fine for staff).
 */
export const requireRole = (...allowed: Role[]) =>
  asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError(401, 'Not authenticated')
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', req.user.id)
      .single()

    if (error || !data) {
      throw new AppError(403, 'No admin profile found for this account')
    }

    const role = data.role as Role

    if (!allowed.includes(role)) {
      throw new AppError(403, 'You do not have permission to perform this action')
    }

    req.role = role
    next()
  })
