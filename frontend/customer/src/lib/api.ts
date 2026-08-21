import type { PublicMenuResponse } from '../../../../shared/types/menu'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'

/**
 * Both calls hit the public, unauthenticated `/api/menu*` routes — no
 * session, no token, nothing customer-identifying is ever sent. Callers
 * should expect these to throw on any network failure (offline, DNS,
 * server down) so the sync layer can fall back to the IndexedDB cache.
 */
export const publicApi = {
  async getMenu(): Promise<PublicMenuResponse> {
    const res = await fetch(`${API_BASE_URL}/api/menu`)
    if (!res.ok) throw new Error(`GET /api/menu failed: ${res.status}`)
    return res.json()
  },

  async getVersion(): Promise<number> {
    const res = await fetch(`${API_BASE_URL}/api/menu/version`)
    if (!res.ok) throw new Error(`GET /api/menu/version failed: ${res.status}`)
    const data = await res.json()
    return data.version
  },
}
