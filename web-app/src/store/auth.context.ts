import { createContext } from 'react'
import type { User, UserRole, UserSettings } from '@/types'

export interface AuthContextValue {
  user: User | null
  settings: UserSettings | null
  role: UserRole
  isAuthenticated: boolean
  isHydratingSession: boolean
  setSession: (user: User, settings?: UserSettings) => void
  refreshSession: () => Promise<User | null>
  clearSession: () => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
