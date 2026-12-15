import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useToast } from '@/hooks'
import {
  getProfile,
  isApiError,
  logout as logoutRequest,
  registerUnauthorizedHandler,
  setApiUserId,
} from '@/services'
import type { User, UserRole, UserSettings } from '@/types'
import { readStoredJson, removeStoredItem, writeStoredJson } from '@/utilities'
import { AuthContext } from './auth.context'

const USER_SESSION_KEY = 'factscan_user_session'
const USER_SETTINGS_KEY = 'factscan_user_settings'

export function AuthProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast()

  const [user, setUser] = useState<User | null>(() => {
    const stored = readStoredJson<User | null>(USER_SESSION_KEY, null)
    const valid = stored && stored.id > 0 ? stored : null
    setApiUserId(valid?.id ?? null)
    return valid
  })

  const [settings, setSettings] = useState<UserSettings | null>(() =>
    readStoredJson<UserSettings | null>(USER_SETTINGS_KEY, null)
  )

  const [isHydratingSession, setIsHydratingSession] = useState<boolean>(() => {
    const stored = readStoredJson<User | null>(USER_SESSION_KEY, null)
    return Boolean(stored && stored.id > 0)
  })

  const userRef = useRef<User | null>(user)

  useEffect(() => {
    userRef.current = user
    setApiUserId(user?.id ?? null)
  }, [user])

  const setSession = useCallback((nextUser: User, nextSettings?: UserSettings) => {
    userRef.current = nextUser
    setApiUserId(nextUser.id)
    setUser(nextUser)
    writeStoredJson(USER_SESSION_KEY, nextUser)

    if (nextSettings) {
      setSettings(nextSettings)
      writeStoredJson(USER_SETTINGS_KEY, nextSettings)
    }
  }, [])

  const clearSession = useCallback(() => {
    userRef.current = null
    setApiUserId(null)
    setUser(null)
    setSettings(null)
    setIsHydratingSession(false)
    removeStoredItem(USER_SESSION_KEY)
    removeStoredItem(USER_SETTINGS_KEY)
  }, [])

  const refreshSession = useCallback(async (): Promise<User | null> => {
    const active = userRef.current
    if (!active || active.id <= 0) {
      return null
    }
    try {
      const res = await getProfile()
      if (res.success && res.profile) {
        const nextUser: User = {
          id: res.profile.id,
          fullname: res.profile.fullname,
          email: res.profile.email,
          language: res.profile.language,
          accent_color: res.profile.accent_color,
          created_at: res.profile.created_at,
        }
        setSession(nextUser, res.profile.settings)
        return nextUser
      }
    } catch (err) {
      if (isApiError(err) && err.status === 404) {
        clearSession()
        showToast({
          variant: 'warning',
          title: 'Account unavailable',
          description: 'Stored session no longer exists on the server and was cleared.',
        })
        return null
      }
      // 401 errors are automatically cleared via registerUnauthorizedHandler
    }
    return userRef.current
  }, [clearSession, setSession, showToast])

  const signOut = useCallback(async (): Promise<void> => {
    try {
      await logoutRequest()
    } catch {
      // Proceed cleanly with client-side session revocation even if network drops
    } finally {
      clearSession()
      showToast({
        variant: 'info',
        title: 'Signed out',
        description: 'Your FactScan AI session has been closed cleanly.',
      })
    }
  }, [clearSession, showToast])

  // Verify stored session against MySQL/PHP backend cleanly on initial app load
  useEffect(() => {
    if (!userRef.current || userRef.current.id <= 0) {
      return
    }
    let cancelled = false
    getProfile()
      .then((res) => {
        if (cancelled) return
        if (res.success && res.profile) {
          const syncedUser: User = {
            id: res.profile.id,
            fullname: res.profile.fullname,
            email: res.profile.email,
            language: res.profile.language,
            accent_color: res.profile.accent_color,
            created_at: res.profile.created_at,
          }
          setSession(syncedUser, res.profile.settings)
        }
      })
      .catch((err) => {
        if (cancelled) return
        if (isApiError(err) && err.status === 404) {
          clearSession()
          showToast({
            variant: 'warning',
            title: 'Session cleared',
            description: 'Stored account was not found in MySQL. Please sign in again.',
          })
        }
        // Non-401/404 network errors preserve local session while server reconnects
      })
      .finally(() => {
        if (!cancelled) {
          setIsHydratingSession(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [clearSession, setSession, showToast])

  // Sync logout / login across multiple browser tabs
  useEffect(() => {
    const onStorage = (evt: StorageEvent) => {
      if (evt.key !== USER_SESSION_KEY) return
      const nextStored = readStoredJson<User | null>(USER_SESSION_KEY, null)
      if (!nextStored || nextStored.id <= 0) {
        clearSession()
      } else {
        const nextSettings = readStoredJson<UserSettings | null>(USER_SETTINGS_KEY, null)
        userRef.current = nextStored
        setApiUserId(nextStored.id)
        setUser(nextStored)
        setSettings(nextSettings)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [clearSession])

  // Clear local session cleanly whenever PHP rejects protected calls with HTTP 401
  useEffect(() => {
    return registerUnauthorizedHandler(() => {
      if (!userRef.current) return
      clearSession()
      showToast({
        variant: 'warning',
        title: 'Session expired',
        description: 'Please sign in again to access saved workspaces and history.',
      })
    })
  }, [clearSession, showToast])

  const isAuthenticated = Boolean(user && user.id > 0)
  const role: UserRole = isAuthenticated ? 'authenticated' : 'guest'

  const contextValue = useMemo(
    () => ({
      user,
      settings,
      role,
      isAuthenticated,
      isHydratingSession,
      setSession,
      refreshSession,
      clearSession,
      signOut,
    }),
    [
      user,
      settings,
      role,
      isAuthenticated,
      isHydratingSession,
      setSession,
      refreshSession,
      clearSession,
      signOut,
    ]
  )

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}
