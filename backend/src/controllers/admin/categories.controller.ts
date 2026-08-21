import type { Request, Response } from 'express'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as menuService from '../../services/menu.service.js'
import { logAdminAction } from '../../services/audit.service.js'

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const menu = await menuService.getAdminMenu()
  res.json(menu.categories)
})

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await menuService.createCategory(req.body)
  await logAdminAction({ actor: req.user!, action: 'create_category', entityType: 'category', entityId: category.id, diff: req.body })
  res.status(201).json(category)
})

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await menuService.updateCategory(req.params.id, req.body)
  await logAdminAction({ actor: req.user!, action: 'update_category', entityType: 'category', entityId: category.id, diff: req.body })
  res.json(category)
})

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  await menuService.deleteCategory(req.params.id)
  await logAdminAction({ actor: req.user!, action: 'delete_category', entityType: 'category', entityId: req.params.id })
  res.status(204).send()
})
