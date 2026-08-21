import { supabaseAdmin } from '../config/supabase.js'
import { AppError } from '../utils/AppError.js'
import type { Category, MenuItem, Notice, PublicMenuResponse } from '../../../shared/types/menu.js'

function mapCategory(row: any): Category {
  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    order: row.display_order,
    active: row.active,
  }
}

function mapMenuItem(row: any): MenuItem {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    halfPrice: row.half_price == null ? null : Number(row.half_price),
    hasHalfFull: Boolean(row.has_half_full),
    note: row.note ?? undefined,
    available: row.available,
    popular: row.popular,
  }
}

function mapNotice(row: any): Notice {
  return {
    id: row.id,
    message: row.message,
    type: row.type,
    active: row.active,
  }
}

/** Public, unauthenticated read: only active categories, available items, active notices. */
export async function getPublicMenu(): Promise<PublicMenuResponse> {
  const [categories, menuItems, notices, meta] = await Promise.all([
    supabaseAdmin.from('categories').select('*').eq('active', true).order('display_order'),
    supabaseAdmin.from('menu_items').select('*').eq('available', true).order('display_order'),
    supabaseAdmin.from('notices').select('*').eq('active', true),
    supabaseAdmin.from('menu_meta').select('version').eq('id', 1).single(),
  ])

  if (categories.error) throw new AppError(500, categories.error.message)
  if (menuItems.error) throw new AppError(500, menuItems.error.message)
  if (notices.error) throw new AppError(500, notices.error.message)
  if (meta.error) throw new AppError(500, meta.error.message)

  return {
    categories: categories.data.map(mapCategory),
    menuItems: menuItems.data.map(mapMenuItem),
    notices: notices.data.map(mapNotice),
    version: meta.data.version,
  }
}

export async function getMenuVersion(): Promise<number> {
  const { data, error } = await supabaseAdmin.from('menu_meta').select('version').eq('id', 1).single()
  if (error) throw new AppError(500, error.message)
  return data.version
}

/** Admin reads: everything, including inactive/unavailable rows. */
export async function getAdminMenu() {
  const [categories, menuItems, notices] = await Promise.all([
    supabaseAdmin.from('categories').select('*').order('display_order'),
    supabaseAdmin.from('menu_items').select('*').order('display_order'),
    supabaseAdmin.from('notices').select('*').order('created_at', { ascending: false }),
  ])

  if (categories.error) throw new AppError(500, categories.error.message)
  if (menuItems.error) throw new AppError(500, menuItems.error.message)
  if (notices.error) throw new AppError(500, notices.error.message)

  return {
    categories: categories.data.map(mapCategory),
    menuItems: menuItems.data.map(mapMenuItem),
    notices: notices.data.map(mapNotice),
  }
}

// ─── Categories ────────────────────────────────────────────────────────
export async function createCategory(input: {
  name: string; icon: string; displayOrder: number; active: boolean
}): Promise<Category> {
  const { data, error } = await supabaseAdmin
    .from('categories')
    .insert({ name: input.name, icon: input.icon, display_order: input.displayOrder, active: input.active })
    .select()
    .single()
  if (error) throw new AppError(400, error.message)
  return mapCategory(data)
}

export async function updateCategory(id: string, input: Partial<{
  name: string; icon: string; displayOrder: number; active: boolean
}>): Promise<Category> {
  const patch: Record<string, unknown> = {}
  if (input.name !== undefined) patch.name = input.name
  if (input.icon !== undefined) patch.icon = input.icon
  if (input.displayOrder !== undefined) patch.display_order = input.displayOrder
  if (input.active !== undefined) patch.active = input.active

  const { data, error } = await supabaseAdmin.from('categories').update(patch).eq('id', id).select().single()
  if (error) throw new AppError(400, error.message)
  if (!data) throw new AppError(404, 'Category not found')
  return mapCategory(data)
}

export async function deleteCategory(id: string): Promise<void> {
  const { error, count } = await supabaseAdmin.from('categories').delete({ count: 'exact' }).eq('id', id)
  if (error) {
    // Postgres restrict FK (menu_items.category_id) throws here if items still reference it.
    throw new AppError(409, 'Cannot delete a category that still has menu items — move or delete them first')
  }
  if (!count) throw new AppError(404, 'Category not found')
}

// ─── Menu items ────────────────────────────────────────────────────────
export async function createMenuItem(input: {
  categoryId: string; name: string; description: string; price: number
  halfPrice?: number | null; hasHalfFull: boolean
  available: boolean; popular: boolean; note?: string; displayOrder: number
}): Promise<MenuItem> {
  const { data, error } = await supabaseAdmin
    .from('menu_items')
    .insert({
      category_id: input.categoryId,
      name: input.name,
      description: input.description,
      price: input.price,
      half_price: input.halfPrice ?? null,
      has_half_full: input.hasHalfFull,
      available: input.available,
      popular: input.popular,
      note: input.note ?? null,
      display_order: input.displayOrder,
    })
    .select()
    .single()
  if (error) throw new AppError(400, error.message)
  return mapMenuItem(data)
}

export async function updateMenuItem(id: string, input: Partial<{
  categoryId: string; name: string; description: string; price: number
  halfPrice: number | null; hasHalfFull: boolean
  available: boolean; popular: boolean; note: string; displayOrder: number
}>): Promise<MenuItem> {
  const patch: Record<string, unknown> = {}
  if (input.categoryId !== undefined) patch.category_id = input.categoryId
  if (input.name !== undefined) patch.name = input.name
  if (input.description !== undefined) patch.description = input.description
  if (input.price !== undefined) patch.price = input.price
  if (input.halfPrice !== undefined) patch.half_price = input.halfPrice
  if (input.hasHalfFull !== undefined) patch.has_half_full = input.hasHalfFull
  if (input.available !== undefined) patch.available = input.available
  if (input.popular !== undefined) patch.popular = input.popular
  if (input.note !== undefined) patch.note = input.note || null
  if (input.displayOrder !== undefined) patch.display_order = input.displayOrder

  const { data, error } = await supabaseAdmin.from('menu_items').update(patch).eq('id', id).select().single()
  if (error) throw new AppError(400, error.message)
  if (!data) throw new AppError(404, 'Menu item not found')
  return mapMenuItem(data)
}

export async function deleteMenuItem(id: string): Promise<void> {
  const { error, count } = await supabaseAdmin.from('menu_items').delete({ count: 'exact' }).eq('id', id)
  if (error) throw new AppError(400, error.message)
  if (!count) throw new AppError(404, 'Menu item not found')
}

// ─── Notices ───────────────────────────────────────────────────────────
export async function createNotice(input: {
  message: string; type: 'info' | 'warning'; active: boolean
}): Promise<Notice> {
  const { data, error } = await supabaseAdmin
    .from('notices')
    .insert({ message: input.message, type: input.type, active: input.active })
    .select()
    .single()
  if (error) throw new AppError(400, error.message)
  return mapNotice(data)
}

export async function updateNotice(id: string, input: Partial<{
  message: string; type: 'info' | 'warning'; active: boolean
}>): Promise<Notice> {
  const patch: Record<string, unknown> = {}
  if (input.message !== undefined) patch.message = input.message
  if (input.type !== undefined) patch.type = input.type
  if (input.active !== undefined) patch.active = input.active

  const { data, error } = await supabaseAdmin.from('notices').update(patch).eq('id', id).select().single()
  if (error) throw new AppError(400, error.message)
  if (!data) throw new AppError(404, 'Notice not found')
  return mapNotice(data)
}

export async function deleteNotice(id: string): Promise<void> {
  const { error, count } = await supabaseAdmin.from('notices').delete({ count: 'exact' }).eq('id', id)
  if (error) throw new AppError(400, error.message)
  if (!count) throw new AppError(404, 'Notice not found')
}
