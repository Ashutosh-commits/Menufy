import Dexie, { type Table } from 'dexie'
import type { Category, MenuItem, Notice } from '../../../../shared/types/menu'

/** A single row holding the cached menu's version + when it was last synced. */
interface MenuMeta {
  id: 'menu'
  version: number
  syncedAt: number
}

/**
 * Local, offline-first cache of the public menu. This is the *only* thing
 * the customer app reads to render — network responses are written here
 * first, and the UI always reads from this cache (see MenuDataContext),
 * so a slow or absent connection never blocks a render.
 */
class MenuDatabase extends Dexie {
  categories!: Table<Category, string>
  menuItems!: Table<MenuItem, string>
  notices!: Table<Notice, string>
  meta!: Table<MenuMeta, string>

  constructor() {
    super('paloma-menu-cache')
    this.version(1).stores({
      categories: 'id, order, active',
      menuItems: 'id, categoryId, available',
      notices: 'id, active',
      meta: 'id',
    })
  }
}

export const db = new MenuDatabase()

export async function getCachedVersion(): Promise<number | null> {
  const row = await db.meta.get('menu')
  return row?.version ?? null
}

export async function readCachedMenu(): Promise<{
  categories: Category[]
  menuItems: MenuItem[]
  notices: Notice[]
  version: number
  syncedAt: number
} | null> {
  const meta = await db.meta.get('menu')
  if (!meta) return null
  const [categories, menuItems, notices] = await Promise.all([
    db.categories.orderBy('order').toArray(),
    db.menuItems.toArray(),
    db.notices.toArray(),
  ])
  return { categories, menuItems, notices, version: meta.version, syncedAt: meta.syncedAt }
}

/** Atomically replaces the entire cached menu — never a partial write. */
export async function writeMenuToCache(payload: {
  categories: Category[]
  menuItems: MenuItem[]
  notices: Notice[]
  version: number
}): Promise<void> {
  await db.transaction('rw', db.categories, db.menuItems, db.notices, db.meta, async () => {
    await Promise.all([db.categories.clear(), db.menuItems.clear(), db.notices.clear()])
    await Promise.all([
      db.categories.bulkPut(payload.categories),
      db.menuItems.bulkPut(payload.menuItems),
      db.notices.bulkPut(payload.notices),
    ])
    await db.meta.put({ id: 'menu', version: payload.version, syncedAt: Date.now() })
  })
}
