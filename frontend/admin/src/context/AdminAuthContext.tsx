import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { adminApi, ApiError } from '@/lib/api'

type Role = 'owner' | 'staff'

interface Session {
  email: string
  role: Role
  /** Current Supabase access token — sent as `Authorization: Bearer` on every API call. */
  accessToken: string
}

interface AdminAuthContextType {
  session: Session | null
  /** True while the initial session is being restored from storage, or a login is in flight. */
  loading: boolean
  /** Set when a login attempt or profile lookup fails, for display near the form. */
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
}

const AdminAuthContext = createContext<AdminAuthContextType>(null!)

/**
 * Real Supabase Auth.
 *
 *   1. login() calls supabase.auth.signInWithPassword({ email, password }).
 *      Supabase verifies the credential; nothing here does.
 *   2. On any valid session (fresh login, restored session, or a token
 *      refresh), the current access token is exchanged for a role by
 *      calling GET /api/admin/me — the backend looks up the caller's role
 *      fresh from the `profiles` table on every request. This context
 *      never invents or assumes a role.
 *   3. `session.accessToken` is attached as `Authorization: Bearer` on
 *      every request to the Express API (see src/lib/api.ts).
 *   4. `session.role` here is for UI display only (e.g. hiding an
 *      owner-only nav item) — it is never the actual authorization
 *      boundary. The backend independently re-checks the role on every
 *      admin request, and RLS denies writes from anything but the
 *      backend's service role regardless of what this context believes.
 *
 * If a signed-in Supabase user has no matching `profiles` row (e.g. an
 * account that was never granted admin access), the profile lookup fails
 * with 403 and the user is signed out — a valid Supabase session alone is
 * never treated as admin access.
 */
export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const resolveSession = useCallback(async (accessToken: string, email: string | undefined): Promise<boolean> => {
    try {
      const me = await adminApi.getMe(accessToken)
      setSession({ email: email ?? me.email, role: me.role, accessToken })
      setError(null)
      return true
    } catch (err) {
      // A valid Supabase login with no admin profile (or a revoked one) is
      // not admin access. Sign them out rather than leaving a half session.
      await supabase.auth.signOut()
      setSession(null)
      setError(
        err instanceof ApiError && err.status === 403
          ? 'This account does not have admin access.'
          : 'Could not verify admin access. Please try again.',
      )
      return false
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    supabase.auth.getSession().then(async ({ data }) => {
      if (cancelled) return
      if (data.session) {
        await resolveSession(data.session.access_token, data.session.user.email)
      }
      if (!cancelled) setLoading(false)
    })

    // Keeps `session.accessToken` current across silent token refreshes,
    // and clears local state immediately on sign-out from any tab.
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (cancelled) return
      if (event === 'SIGNED_OUT' || !newSession) {
        setSession(null)
        return
      }
      if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        await resolveSession(newSession.access_token, newSession.user.email)
      }
    })

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [resolveSession])

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError || !data.session) {
      setError('Incorrect email or password.')
      setLoading(false)
      return false
    }
    const ok = await resolveSession(data.session.access_token, data.session.user.email)
    setLoading(false)
    return ok
  }

  const logout = () => {
    supabase.auth.signOut()
    setSession(null)
  }

  return (
    <AdminAuthContext.Provider value={{ session, loading, error, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export const useAdminAuth = () => useContext(AdminAuthContext)
