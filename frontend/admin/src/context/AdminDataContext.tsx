import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type { Category, MenuItem, Notice } from '../../../../shared/types/menu'
import { useAdminAuth } from './AdminAuthContext'
import { adminApi } from '@/lib/api'

interface AdminDataContextType {
  categories: Category[]
  menuItems: MenuItem[]
  notices: Notice[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  addMenuItem: (item: MenuItem) => Promise<void>
  updateMenuItem: (item: MenuItem) => Promise<void>
  deleteMenuItem: (id: string) => Promise<void>
  toggleAvailability: (id: string) => Promise<void>
  addCategory: (cat: Category) => Promise<void>
  updateCategory: (cat: Category) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  addNotice: (notice: Notice) => Promise<void>
  updateNotice: (notice: Notice) => Promise<void>
  deleteNotice: (id: string) => Promise<void>
}

const AdminDataContext = createContext<AdminDataContextType>(null!)

/**
 * Every mutator here calls the authenticated Express admin API and then
 * updates local state from the server's response — never optimistically
 * and never using the client-generated placeholder id the forms attach to
 * new records (`updateMenuItem`/`addMenuItem` etc. get called with a temp
 * `id` like `${Date.now()}-...`; the real id always comes back from
 * Postgres on create).
 *
 * The backend re-validates the session + role on every call and performs
 * the write with the Supabase service role key — this context never has
 * that key and never talks to Supabase directly. If a call fails (expired
 * session, network error, 403 from a revoked role, validation error),
 * nothing here is changed and `error` is set for the UI to surface.
 */
export function AdminDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAdminAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!session) return
    setLoading(true)
    setError(null)
    try {
      const [cats, items, notes] = await Promise.all([
        adminApi.listCategories(session.accessToken),
        adminApi.listMenuItems(session.accessToken),
        adminApi.listNotices(session.accessToken),
      ])
      setCategories(cats)
      setMenuItems(items)
      setNotices(notes)
    } catch {
      setError('Could not load menu data. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [session])

  useEffect(() => {
    if (session) {
      refresh()
    } else {
      // Signed out — drop everything rather than let stale admin data
      // linger in memory or get displayed under a different account.
      setCategories([])
      setMenuItems([])
      setNotices([])
    }
  }, [session, refresh])

  function requireToken() {
    if (!session) throw new Error('Not authenticated')
    return session.accessToken
  }

  // Swallows the error after recording it rather than throwing, since the
  // existing UI fires these mutators without awaiting or catching them —
  // an unhandled rejection here would otherwise surface as a console error
  // with no user-visible feedback. `error` is exposed for the UI to render.
  async function withErrorHandling(fn: () => Promise<void>) {
    try {
      await fn()
      setError(null)
    } catch {
      setError('That change could not be saved. Please try again.')
    }
  }

  // ─── Menu items ──────────────────────────────────────────────────────
  const addMenuItem = (item: MenuItem) =>
    withErrorHandling(async () => {
      const { id: _tempId, ...body } = item
      const created = await adminApi.createMenuItem(requireToken(), body)
      setMenuItems(prev => [...prev, created])
    })

  const updateMenuItem = (item: MenuItem) =>
    withErrorHandling(async () => {
      const { id, ...body } = item
      const updated = await adminApi.updateMenuItem(requireToken(), id, body)
      setMenuItems(prev => prev.map(i => (i.id === id ? updated : i)))
    })

  const deleteMenuItem = (id: string) =>
    withErrorHandling(async () => {
      await adminApi.deleteMenuItem(requireToken(), id)
      setMenuItems(prev => prev.filter(i => i.id !== id))
    })

  const toggleAvailability = (id: string) =>
    withErrorHandling(async () => {
      const updated = await adminApi.toggleAvailability(requireToken(), id)
      setMenuItems(prev => prev.map(i => (i.id === id ? updated : i)))
    })

  // ─── Categories ──────────────────────────────────────────────────────
  const addCategory = (cat: Category) =>
    withErrorHandling(async () => {
      const { id: _tempId, ...body } = cat
      const created = await adminApi.createCategory(requireToken(), body)
      setCategories(prev => [...prev, created])
    })

  const updateCategory = (cat: Category) =>
    withErrorHandling(async () => {
      const { id, ...body } = cat
      const updated = await adminApi.updateCategory(requireToken(), id, body)
      setCategories(prev => prev.map(c => (c.id === id ? updated : c)))
    })

  const deleteCategory = (id: string) =>
    withErrorHandling(async () => {
      await adminApi.deleteCategory(requireToken(), id)
      setCategories(prev => prev.filter(c => c.id !== id))
    })

  // ─── Notices ─────────────────────────────────────────────────────────
  const addNotice = (n: Notice) =>
    withErrorHandling(async () => {
      const { id: _tempId, ...body } = n
      const created = await adminApi.createNotice(requireToken(), body)
      setNotices(prev => [...prev, created])
    })

  const updateNotice = (n: Notice) =>
    withErrorHandling(async () => {
      const { id, ...body } = n
      const updated = await adminApi.updateNotice(requireToken(), id, body)
      setNotices(prev => prev.map(x => (x.id === id ? updated : x)))
    })

  const deleteNotice = (id: string) =>
    withErrorHandling(async () => {
      await adminApi.deleteNotice(requireToken(), id)
      setNotices(prev => prev.filter(n => n.id !== id))
    })

  return (
    <AdminDataContext.Provider
      value={{
        categories, menuItems, notices, loading, error, refresh,
        addMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability,
        addCategory, updateCategory, deleteCategory,
        addNotice, updateNotice, deleteNotice,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  )
}

export const useAdminData = () => useContext(AdminDataContext)
