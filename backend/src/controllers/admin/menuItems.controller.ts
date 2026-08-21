import type { Request, Response } from 'express'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as menuService from '../../services/menu.service.js'
import { logAdminAction } from '../../services/audit.service.js'

export const listMenuItems = asyncHandler(async (_req: Request, res: Response) => {
  const menu = await menuService.getAdminMenu()
  res.json(menu.menuItems)
})

export const createMenuItem = asyncHandler(async (req: Request, res: Response) => {
  const item = await menuService.createMenuItem(req.body)
  await logAdminAction({ actor: req.user!, action: 'create_menu_item', entityType: 'menu_item', entityId: item.id, diff: req.body })
  res.status(201).json(item)
})

export const updateMenuItem = asyncHandler(async (req: Request, res: Response) => {
  const item = await menuService.updateMenuItem(req.params.id, req.body)
  await logAdminAction({ actor: req.user!, action: 'update_menu_item', entityType: 'menu_item', entityId: item.id, diff: req.body })
  res.json(item)
})

export const toggleAvailability = asyncHandler(async (req: Request, res: Response) => {
  const menu = await menuService.getAdminMenu()
  const current = menu.menuItems.find(i => i.id === req.params.id)
  if (!current) {
    res.status(404).json({ error: 'Menu item not found' })
    return
  }
  const item = await menuService.updateMenuItem(req.params.id, { available: !current.available })
  await logAdminAction({ actor: req.user!, action: 'toggle_availability', entityType: 'menu_item', entityId: item.id, diff: { available: item.available } })
  res.json(item)
})

export const deleteMenuItem = asyncHandler(async (req: Request, res: Response) => {
  await menuService.deleteMenuItem(req.params.id)
  await logAdminAction({ actor: req.user!, action: 'delete_menu_item', entityType: 'menu_item', entityId: req.params.id })
  res.status(204).send()
})
