export interface Category {
  id: string
  name: string
  icon: string
  order: number
  active: boolean
}

export type Portion = 'half' | 'full'

export interface MenuItem {
  id: string
  categoryId: string
  name: string
  description: string
  /** Full-quantity price. */
  price: number
  /** Optional half-quantity price. Used only when hasHalfFull is enabled. */
  halfPrice?: number | null
  /** Whether customers can choose Half vs Full for this item. */
  hasHalfFull: boolean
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

export interface PublicMenuResponse {
  categories: Category[]
  menuItems: MenuItem[]
  notices: Notice[]
  version: number
}
