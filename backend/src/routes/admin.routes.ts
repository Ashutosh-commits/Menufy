import { Router } from 'express'
import { authGuard } from '../middleware/authGuard.js'
import { requireRole } from '../middleware/requireRole.js'
import { adminWriteLimiter } from '../middleware/rateLimiters.js'
import { validateBody, validateParams } from '../middleware/validate.js'
import {
  categoryCreateSchema, categoryUpdateSchema,
  menuItemCreateSchema, menuItemUpdateSchema,
  noticeCreateSchema, noticeUpdateSchema,
  idParamSchema,
} from '../schemas/menu.schemas.js'
import * as categoriesController from '../controllers/admin/categories.controller.js'
import * as menuItemsController from '../controllers/admin/menuItems.controller.js'
import * as noticesController from '../controllers/admin/notices.controller.js'
import * as meController from '../controllers/admin/me.controller.js'

export const adminRouter = Router()

// Every route below requires: a verified Supabase session (authGuard), AND
// an explicit role check (requireRole) looked up fresh from the database.
// Both 'owner' and 'staff' can manage day-to-day menu content; nothing here
// is currently owner-only, but the plumbing supports adding that later
// (e.g. requireRole('owner') on a future "manage staff accounts" route)
// without restructuring anything.
adminRouter.use(authGuard)

adminRouter.get('/me', requireRole('owner', 'staff'), meController.getMe)

// ─── Categories ─────────────────────────────────────────────────────────
adminRouter.get('/categories', requireRole('owner', 'staff'), categoriesController.listCategories)
adminRouter.post(
  '/categories',
  adminWriteLimiter, requireRole('owner', 'staff'), validateBody(categoryCreateSchema),
  categoriesController.createCategory,
)
adminRouter.patch(
  '/categories/:id',
  adminWriteLimiter, requireRole('owner', 'staff'), validateParams(idParamSchema), validateBody(categoryUpdateSchema),
  categoriesController.updateCategory,
)
adminRouter.delete(
  '/categories/:id',
  adminWriteLimiter, requireRole('owner', 'staff'), validateParams(idParamSchema),
  categoriesController.deleteCategory,
)

// ─── Menu items ─────────────────────────────────────────────────────────
adminRouter.get('/menu-items', requireRole('owner', 'staff'), menuItemsController.listMenuItems)
adminRouter.post(
  '/menu-items',
  adminWriteLimiter, requireRole('owner', 'staff'), validateBody(menuItemCreateSchema),
  menuItemsController.createMenuItem,
)
adminRouter.patch(
  '/menu-items/:id',
  adminWriteLimiter, requireRole('owner', 'staff'), validateParams(idParamSchema), validateBody(menuItemUpdateSchema),
  menuItemsController.updateMenuItem,
)
adminRouter.patch(
  '/menu-items/:id/toggle-availability',
  adminWriteLimiter, requireRole('owner', 'staff'), validateParams(idParamSchema),
  menuItemsController.toggleAvailability,
)
adminRouter.delete(
  '/menu-items/:id',
  adminWriteLimiter, requireRole('owner', 'staff'), validateParams(idParamSchema),
  menuItemsController.deleteMenuItem,
)

// ─── Notices ────────────────────────────────────────────────────────────
adminRouter.get('/notices', requireRole('owner', 'staff'), noticesController.listNotices)
adminRouter.post(
  '/notices',
  adminWriteLimiter, requireRole('owner', 'staff'), validateBody(noticeCreateSchema),
  noticesController.createNotice,
)
adminRouter.patch(
  '/notices/:id',
  adminWriteLimiter, requireRole('owner', 'staff'), validateParams(idParamSchema), validateBody(noticeUpdateSchema),
  noticesController.updateNotice,
)
adminRouter.delete(
  '/notices/:id',
  adminWriteLimiter, requireRole('owner', 'staff'), validateParams(idParamSchema),
  noticesController.deleteNotice,
)
