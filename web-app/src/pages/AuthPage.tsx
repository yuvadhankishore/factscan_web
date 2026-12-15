import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, LoginForm, SegmentedTabs, SignupForm } from '@/components'
import { useAuth, useTheme, useToast } from '@/hooks'
import { ACCENT_PALETTES } from '@/store'
import type { User, UserSettings } from '@/types'
import { sanitizeRedirectPath } from '@/utilities'

export type AuthMode = 'login' | 'signup'

export interface AuthPageProps {
  defaultMode?: AuthMode
}

export function AuthPage({ defaultMode = 'login' }: AuthPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setSession } = useAuth()
  const { setPalette } = useTheme()
  const { showToast } = useToast()

  const queryMode = searchParams.get('mode')
  const initialMode: AuthMode =
    queryMode === 'signup' || queryMode === 'register'
      ? 'signup'
      : queryMode === 'login'
        ? 'login'
        : defaultMode

  const [mode, setMode] = useState<AuthMode>(initialMode)
  const redirectTarget = sanitizeRedirectPath(searchParams.get('redirect'), '/dashboard')

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode)
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('mode', nextMode)
    setSearchParams(nextParams, { replace: true })
  }

  const handleAuthSuccess = (
    user: User,
    settings?: UserSettings,
    message?: string
  ) => {
    setSession(user, settings)

    if (user.accent_color) {
      const normalizedAccent = user.accent_color.trim().toLowerCase()
      const matchedPalette = ACCENT_PALETTES.find(
        (p) =>
          p.name.toLowerCase() === normalizedAccent ||
          p.hex.toLowerCase() === normalizedAccent
      )
      if (matchedPalette) {
        setPalette(matchedPalette)
      }
    }

    const firstName = user.fullname.trim().split(/\s+/)[0] || 'Fact Checker'
    showToast({
      variant: 'success',
      title: mode === 'login' ? `Welcome back, ${firstName}` : 'Account created',
      description:
        message ||
        'Your FactScan AI session and synced database profile are active.',
    })

    navigate(redirectTarget, { replace: true })
  }

  return (
    <div className="fs-animate-in space-y-5">
      <div className="space-y-1.5">
        <p
          className="text-[11px] font-bold tracking-[0.12em] uppercase"
          style={{ color: 'var(--fs-primary)' }}
        >
          {mode === 'login' ? 'Account Sign In' : 'Start With The Facts'}
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {mode === 'login'
            ? 'Welcome back to FactScan AI'
            : 'Create your FactScan account'}
        </h1>
        <p className="text-sm" style={{ color: 'var(--fs-text-secondary)' }}>
          {mode === 'login'
            ? 'Use your FactScan AI email and password — shared across Android and web.'
            : 'Sync verification history, bookmarks, domain watchlists, and personal insights.'}
        </p>
      </div>

      <SegmentedTabs<AuthMode>
        value={mode}
        onChange={handleModeChange}
        fullWidth
        options={[
          { value: 'login', label: 'Sign In' },
          { value: 'signup', label: 'Create Account' },
        ]}
      />

      <Card>
        {mode === 'login' ? (
          <LoginForm
            onSuccess={handleAuthSuccess}
            onSwitchToSignup={() => handleModeChange('signup')}
          />
        ) : (
          <SignupForm
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => handleModeChange('login')}
          />
        )}
      </Card>
    </div>
  )
}
