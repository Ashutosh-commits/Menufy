import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Category, MenuItem, Notice } from '../../../../shared/types/menu'
import { publicApi } from '@/lib/api'
import { getCachedVersion, readCachedMenu, writeMenuToCache } from '@/lib/db'

/** How often to re-check for menu changes while the tab stays open and online. */
const BACKGROUND_SYNC_INTERVAL_MS = 5 * 60 * 1000

interface MenuDataContextType {
  categories: Category[]
  menuItems: MenuItem[]
  notices: Notice[]
  /** True only until the *first* render has data — from cache or network, whichever wins. */
  loading: boolean
  /** When the currently-shown data was last confirmed against the server. Null before the first successful sync ever. */
  lastSyncedAt: number | null
  /** Set when a background sync attempt fails (e.g. offline). Cleared on the next successful sync. */
  syncError: string | null
}

const MenuDataContext = createContext<MenuDataContextType>({
  categories: [],
  menuItems: [],
  notices: [],
  loading: true,
  lastSyncedAt: null,
  syncError: null,
})

export function MenuDataProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null)
  const [syncError, setSyncError] = useState<string | null>(null)
  const syncInFlight = useRef(false)

  function applyToState(payload: { categories: Category[]; menuItems: MenuItem[]; notices: Notice[] }) {
    setCategories(payload.categories)
    setMenuItems(payload.menuItems)
    setNotices(payload.notices)
  }

  /**
   * The full offline-first flow:
   *   1. Read whatever is cached in IndexedDB and paint it immediately —
   *      this is what makes the app usable with zero network at all.
   *   2. In the background, ask the server for the current menu version
   *      (a tiny request) and compare it to what's cached.
   *   3. Only if it's newer (or nothing was cached yet) fetch the full
   *      menu and atomically overwrite the cache, then update the UI.
   * Any failure at step 2/3 (offline, server down) is swallowed into
   * `syncError` — the cached data already on screen is left exactly as is.
   */
  async function sync() {
    if (syncInFlight.current) return
    syncInFlight.current = true
    try {
      const [cachedVersion, serverVersion] = await Promise.all([
        getCachedVersion(),
        publicApi.getVersion(),
      ])

      if (cachedVersion !== null && cachedVersion === serverVersion) {
        setLastSyncedAt(Date.now())
        setSyncError(null)
        return
      }

      const menu = await publicApi.getMenu()
      await writeMenuToCache(menu)
      applyToState(menu)
      setLastSyncedAt(Date.now())
      setSyncError(null)
    } catch {
      // Offline, DNS failure, server error, etc. — the cache (if any) is
      // already what's on screen; there's nothing to roll back.
      setSyncError('Offline — showing the last saved menu.')
    } finally {
      syncInFlight.current = false
    }
  }

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      const cached = await readCachedMenu()
      if (cancelled) return
      if (cached) {
        applyToState(cached)
        setLastSyncedAt(cached.syncedAt)
        setLoading(false)
      }
      // Always attempt a sync, whether or not a cache existed — on first
      // load with no cache this is what actually populates the app; with
      // a cache it's what silently catches up to any admin changes.
      await sync()
      if (!cancelled) setLoading(false)
    })()

    const onOnline = () => sync()
    window.addEventListener('online', onOnline)

    const interval = window.setInterval(() => {
      if (navigator.onLine) sync()
    }, BACKGROUND_SYNC_INTERVAL_MS)

    // Re-check when the tab regains focus/visibility — catches changes
    // made while the device was asleep or the tab was backgrounded.
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) sync()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      window.removeEventListener('online', onOnline)
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <MenuDataContext.Provider value={{ categories, menuItems, notices, loading, lastSyncedAt, syncError }}>
      {children}
    </MenuDataContext.Provider>
  )
}

export const useMenuData = () => useContext(MenuDataContext)
