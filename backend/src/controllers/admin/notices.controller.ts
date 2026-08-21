import type { Request, Response } from 'express'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as menuService from '../../services/menu.service.js'
import { logAdminAction } from '../../services/audit.service.js'

export const listNotices = asyncHandler(async (_req: Request, res: Response) => {
  const menu = await menuService.getAdminMenu()
  res.json(menu.notices)
})

export const createNotice = asyncHandler(async (req: Request, res: Response) => {
  const notice = await menuService.createNotice(req.body)
  await logAdminAction({ actor: req.user!, action: 'create_notice', entityType: 'notice', entityId: notice.id, diff: req.body })
  res.status(201).json(notice)
})

export const updateNotice = asyncHandler(async (req: Request, res: Response) => {
  const notice = await menuService.updateNotice(req.params.id, req.body)
  await logAdminAction({ actor: req.user!, action: 'update_notice', entityType: 'notice', entityId: notice.id, diff: req.body })
  res.json(notice)
})

export const deleteNotice = asyncHandler(async (req: Request, res: Response) => {
  await menuService.deleteNotice(req.params.id)
  await logAdminAction({ actor: req.user!, action: 'delete_notice', entityType: 'notice', entityId: req.params.id })
  res.status(204).send()
})
