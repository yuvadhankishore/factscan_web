import { useState, type FormEvent } from 'react'
import { AlertCircle, ArrowRight, Info, Lock, Mail } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { isApiError, login } from '@/services'
import type { User, UserSettings } from '@/types'
import { validateEmail, validatePassword } from '@/utilities'

export interface LoginFormProps {
  onSuccess: (user: User, settings?: UserSettings, message?: string) => void
  onSwitchToSignup: () => void
}

export function LoginForm({ onSuccess, onSwitchToSignup }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [showRecoveryNote, setShowRecoveryNote] = useState(false)

  const emailError =
    touched.email || submitted ? validateEmail(email) ?? undefined : undefined
  const passwordError =
    touched.password || submitted
      ? validatePassword(password, { requireMinLength: false }) ?? undefined
      : undefined

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setServerError(null)

    const nextEmailErr = validateEmail(email)
    const nextPasswordErr = validatePassword(password, { requireMinLength: false })
    if (nextEmailErr || nextPasswordErr) {
      return
    }

    setIsLoading(true)
    try {
      const res = await login({
        email: email.trim(),
        password,
      })
      if (!res.success || !res.user) {
        setServerError(res.message || 'Sign in failed. Please check your credentials.')
        return
      }
      onSuccess(res.user, res.settings, res.message)
    } catch (err) {
      setServerError(
        isApiError(err) ? err.message : 'Unable to sign in right now. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--fs-fake-soft)',
            borderColor: 'var(--fs-fake)',
            color: 'var(--fs-fake)',
          }}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <Input
        label="Email Address"
        type="email"
        autoComplete="email"
        placeholder="you@gmail.com"
        leftIcon={<Mail className="h-4 w-4" />}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          if (serverError) setServerError(null)
        }}
        onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
        error={emailError}
        disabled={isLoading}
        required
      />

      <div className="space-y-1.5">
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your account password"
          leftIcon={<Lock className="h-4 w-4" />}
          showPasswordToggle
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (serverError) setServerError(null)
          }}
          onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
          error={passwordError}
          disabled={isLoading}
          required
        />

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
            Shared with FactScan AI Android accounts
          </span>
          <button
            type="button"
            onClick={() => setShowRecoveryNote((prev) => !prev)}
            className="cursor-pointer text-xs font-semibold hover:underline"
            style={{ color: 'var(--fs-primary)' }}
          >
            {showRecoveryNote ? 'Hide help' : 'Password help?'}
          </button>
        </div>
      </div>

      {showRecoveryNote && (
        <div
          className="flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--fs-surface-muted)',
            borderColor: 'var(--fs-border)',
            color: 'var(--fs-text-secondary)',
          }}
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0"
            style={{ color: 'var(--fs-primary)' }}
          />
          <div>
            <p className="font-semibold" style={{ color: 'var(--fs-text-primary)' }}>
              Password updates &amp; recovery
            </p>
            <p className="mt-0.5">
              Signed-in users can change their password directly under Account Profile &amp; Security. Automated email or OTP password reset endpoints are not configured on this backend.
            </p>
          </div>
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        fullWidth
        isLoading={isLoading}
        rightIcon={<ArrowRight className="h-4 w-4" />}
      >
        {isLoading ? 'Signing In...' : 'Sign In'}
      </Button>

      <p
        className="pt-1 text-center text-xs"
        style={{ color: 'var(--fs-text-secondary)' }}
      >
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="cursor-pointer font-bold hover:underline"
          style={{ color: 'var(--fs-primary)' }}
        >
          Create Account
        </button>
      </p>
    </form>
  )
}
