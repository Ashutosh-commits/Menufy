import type { NextFunction, Request, Response } from 'express'
import { supabaseAdmin } from '../config/supabase.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export interface AuthedUser {
  id: string
  email: string | undefined
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthedUser
      role?: 'owner' | 'staff'
    }
  }
}

/**
 * Verifies the bearer token against Supabase Auth (a real round trip to
 * Supabase, not just decoding the JWT locally) and attaches the resulting
 * user to `req.user`.
 *
 * This only establishes WHO the caller is. It intentionally says nothing
 * about WHAT they're allowed to do — that's `requireRole`'s job, and it's
 * kept separate on purpose so every admin route has to explicitly opt in
 * to a role requirement rather than accidentally inheriting one.
 */
export const authGuard = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : undefined

  if (!token) {
    throw new AppError(401, 'Missing or invalid Authorization header')
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token)

  if (error || !data.user) {
    throw new AppError(401, 'Invalid or expired session')
  }

  req.user = { id: data.user.id, email: data.user.email }
  next()
})
