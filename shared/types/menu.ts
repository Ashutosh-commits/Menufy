/**
 * Shared domain types for the cafe menu app.
 *
 * These mirror the future database schema (see /database/migrations) and are
 * intended to be the single source of truth for shapes exchanged between the
 * backend API and both frontends. Once the backend exists, both the
 * `customer` and `admin` apps should import from this file rather than
 * declaring their own copies.
 */

export interface Category {
  id: string
  name: string
  icon: string
  order: number
  active: boolean
}

export interface MenuItem {
  id: string
  categoryId: string
  name: string
  description: string
  price: number
  note?: string
  available: boolean
  popular?: boolean
}

export interface Notice {
  id: string
  message: string
  type: 'info' | 'warning'
  active: boolean
}

/** Shape returned by GET /api/menu (public, unauthenticated) */
export interface PublicMenuResponse {
  categories: Category[]
  menuItems: MenuItem[]
  notices: Notice[]
  version: number
}
