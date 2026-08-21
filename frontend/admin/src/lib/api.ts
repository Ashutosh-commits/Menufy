import type { Category, MenuItem, Notice } from '../../../../shared/types/menu'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

/**
 * Every call here requires a fresh access token from the caller — this
 * module never caches or stores one itself. The token is the *only* thing
 * that identifies the caller to the backend; the backend independently
 * re-checks the caller's role against the `profiles` table on every
 * request. Nothing about "is this an admin" is decided here or trusted
 * from anywhere in this frontend.
 */
async function request<T>(
  path: string,
  accessToken: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...options.headers,
    },
  })

  if (res.status === 204) {
    return undefined as T
  }

  let body: unknown = null
  const text = await res.text()
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = text
    }
  }

  if (!res.ok) {
    const message =
      (body && typeof body === 'object' && 'error' in body && typeof (body as any).error === 'string'
        ? (body as any).error
        : undefined) ?? res.statusText ?? 'Request failed'
    throw new ApiError(res.status, message)
  }

  return body as T
}

export interface Me {
  id: string
  email: string
  role: 'owner' | 'staff'
}

export const adminApi = {
  getMe: (token: string) => request<Me>('/api/admin/me', token),

  listCategories: (token: string) => request<Category[]>('/api/admin/categories', token),
  createCategory: (token: string, body: Omit<Category, 'id'>) =>
    request<Category>('/api/admin/categories', token, {
      method: 'POST',
      body: JSON.stringify(toCategoryPayload(body)),
    }),
  updateCategory: (token: string, id: string, body: Partial<Omit<Category, 'id'>>) =>
    request<Category>(`/api/admin/categories/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(toCategoryPayload(body)),
    }),
  deleteCategory: (token: string, id: string) =>
    request<void>(`/api/admin/categories/${id}`, token, { method: 'DELETE' }),

  listMenuItems: (token: string) => request<MenuItem[]>('/api/admin/menu-items', token),
  createMenuItem: (token: string, body: Omit<MenuItem, 'id'>) =>
    request<MenuItem>('/api/admin/menu-items', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateMenuItem: (token: string, id: string, body: Partial<Omit<MenuItem, 'id'>>) =>
    request<MenuItem>(`/api/admin/menu-items/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  toggleAvailability: (token: string, id: string) =>
    request<MenuItem>(`/api/admin/menu-items/${id}/toggle-availability`, token, { method: 'PATCH' }),
  deleteMenuItem: (token: string, id: string) =>
    request<void>(`/api/admin/menu-items/${id}`, token, { method: 'DELETE' }),

  listNotices: (token: string) => request<Notice[]>('/api/admin/notices', token),
  createNotice: (token: string, body: Omit<Notice, 'id'>) =>
    request<Notice>('/api/admin/notices', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateNotice: (token: string, id: string, body: Partial<Omit<Notice, 'id'>>) =>
    request<Notice>(`/api/admin/notices/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteNotice: (token: string, id: string) =>
    request<void>(`/api/admin/notices/${id}`, token, { method: 'DELETE' }),
}

/** Category's public shape uses `order`; the API's schema uses `displayOrder`. */
function toCategoryPayload(body: Partial<Omit<Category, 'id'>>) {
  const { order, ...rest } = body
  return { ...rest, ...(order !== undefined ? { displayOrder: order } : {}) }
}
