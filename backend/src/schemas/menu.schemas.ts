import { z } from 'zod'

// Trims strings and rejects empty results — used anywhere free text must
// be meaningful (not just whitespace).
const nonEmptyTrimmed = (max: number) =>
  z.string().trim().min(1, 'This field is required').max(max)

export const categoryCreateSchema = z.object({
  name: nonEmptyTrimmed(80),
  icon: z.string().trim().max(8).default('📋'),
  displayOrder: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
})
export const categoryUpdateSchema = categoryCreateSchema.partial()

export const menuItemCreateSchema = z.object({
  categoryId: z.string().uuid('categoryId must be a valid category id'),
  name: nonEmptyTrimmed(120),
  description: z.string().trim().max(500).default(''),
  price: z.number().min(0).max(100000),
  available: z.boolean().default(true),
  popular: z.boolean().default(false),
  note: z.string().trim().max(200).optional(),
  displayOrder: z.number().int().min(0).default(0),
})
export const menuItemUpdateSchema = menuItemCreateSchema.partial()

export const noticeCreateSchema = z.object({
  message: nonEmptyTrimmed(300),
  type: z.enum(['info', 'warning']),
  active: z.boolean().default(true),
})
export const noticeUpdateSchema = noticeCreateSchema.partial()

export const idParamSchema = z.object({
  id: z.string().uuid('id must be a valid UUID'),
})
