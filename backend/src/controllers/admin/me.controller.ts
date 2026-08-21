import type { Request, Response } from 'express'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  res.json({ id: req.user!.id, email: req.user!.email, role: req.role })
})
