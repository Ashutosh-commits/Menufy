import type { Request, Response } from 'express'
import { asyncHandler } from '../utils/asyncHandler.js'
import { getPublicMenu, getMenuVersion } from '../services/menu.service.js'

export const getMenu = asyncHandler(async (_req: Request, res: Response) => {
  const menu = await getPublicMenu()
  res.json(menu)
})

export const getVersion = asyncHandler(async (_req: Request, res: Response) => {
  const version = await getMenuVersion()
  res.json({ version })
})
