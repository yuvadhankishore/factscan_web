import { useState, type FormEvent } from 'react'
import { AlertCircle, ArrowRight, Check, Lock, Mail, User as UserIcon } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { useTheme } from '@/hooks'
import { isApiError, signup } from '@/services'
import type { User, UserSettings } from '@/types'
import {
  getPasswordStrength,
  validateEmail,
  validateFullName,
  validatePassword,
} from '@/utilities'

export interface SignupFormProps {
  onSuccess: (user: User, settings?: UserSettings, message?: string) => void
  onSwitchToLogin: () => void
}

const DEFAULT_SIGNUP_SETTINGS: UserSettings = {
  strict_verification: true,
  auto_save_history: true,
  notifications_enabled: true,
  has_custom_api_key: false,
}

export function SignupForm({ onSuccess, onSwitchToLogin }: SignupFormProps) {
  const { palette } = useTheme()
  const [fullname, setFullname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeToTerms, setAgreeToTerms] = useState(true)

  const [touched, setTouched] = useState({
    fullname: false,
    email: false,
    password: false,
    confirmPassword: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const nameError =
    touched.fullname || submitted ? validateFullName(fullname) ?? undefined : undefined
  const emailError =
    touched.email || submitted ? validateEmail(email) ?? undefined : undefined
  const passwordError =
    touched.password || submitted ? validatePassword(password) ?? undefined : undefined

  const confirmError = (() => {
    if (!touched.confirmPassword && !submitted && !confirmPassword) return undefined
    if (!confirmPassword) return 'Please confirm your password.'
    if (confirmPassword !== password) return 'Passwords do not match.'
    return undefined
  })()

  const termsError =
    submitted && !agreeToTerms
      ? 'Please agree to the Terms of Service and Privacy Policy to continue.'
      : undefined

  const strength = getPasswordStrength(password)
  const strengthColor =
    strength.score >= 4
      ? 'var(--fs-real)'
      : strength.score === 3
        ? 'var(--fs-primary)'
        : strength.score === 2
          ? 'var(--fs-uncertain)'
          : 'var(--fs-fake)'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setServerError(null)

    const errs = [
      validateFullName(fullname),
      validateEmail(email),
      validatePassword(password),
      confirmPassword !== password ? 'Passwords do not match.' : null,
      !agreeToTerms ? 'Terms must be accepted.' : null,
    ].filter(Boolean)

    if (errs.length > 0) {
      return
    }

    setIsLoading(true)
    try {
      const res = await signup({
        fullname: fullname.trim(),
        email: email.trim(),
        password,
        language: 'English',
        accent_color: palette.name,
      })

      if (!res.success || !res.user) {
        setServerError(res.message || 'Unable to create account.')
        return
      }

      onSuccess(
        res.user,
        res.settings ?? DEFAULT_SIGNUP_SETTINGS,
        res.message || 'Account created cleanly.'
      )
    } catch (err) {
      setServerError(
        isApiError(err) ? err.message : 'Signup failed. Please try again.'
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
        label="Full Name"
        type="text"
        autoComplete="name"
        placeholder="Enter your full name"
        leftIcon={<UserIcon className="h-4 w-4" />}
        value={fullname}
        onChange={(e) => {
          setFullname(e.target.value)
          if (serverError) setServerError(null)
        }}
        onBlur={() => setTouched((prev) => ({ ...prev, fullname: true }))}
        error={nameError}
        disabled={isLoading}
        required
      />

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

      <div className="space-y-2">
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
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

        {password.length > 0 && (
          <div className="space-y-1">
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className="h-1 rounded-full transition-colors"
                  style={{
                    backgroundColor:
                      strength.score >= segment ? strengthColor : 'var(--fs-border)',
                  }}
                />
              ))}
            </div>
            <p className="text-[11px] font-medium" style={{ color: strengthColor }}>
              Password strength: {strength.label}
            </p>
          </div>
        )}
      </div>

      <Input
        label="Confirm Password"
        type="password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        leftIcon={<Lock className="h-4 w-4" />}
        showPasswordToggle
        value={confirmPassword}
        onChange={(e) => {
          setConfirmPassword(e.target.value)
          if (serverError) setServerError(null)
        }}
        onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
        error={confirmError}
        disabled={isLoading}
        required
      />

      <div className="space-y-1">
        <label className="flex cursor-pointer items-start gap-2.5 text-xs">
          <button
            type="button"
            role="checkbox"
            aria-checked={agreeToTerms}
            disabled={isLoading}
            onClick={() => setAgreeToTerms((prev) => !prev)}
            className="mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border transition"
            style={{
              backgroundColor: agreeToTerms ? 'var(--fs-primary)' : 'var(--fs-input-bg)',
              borderColor: agreeToTerms ? 'var(--fs-primary)' : 'var(--fs-border-strong)',
              color: 'var(--fs-on-primary)',
            }}
          >
            {agreeToTerms && <Check className="h-3 w-3 stroke-[3]" />}
          </button>
          <span style={{ color: 'var(--fs-text-secondary)' }}>
            I agree to the FactScan AI Terms of Service and Privacy Policy.
          </span>
        </label>
        {termsError && (
          <p className="text-xs font-medium" style={{ color: 'var(--fs-fake)' }}>
            {termsError}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        fullWidth
        isLoading={isLoading}
        rightIcon={<ArrowRight className="h-4 w-4" />}
      >
        {isLoading ? 'Creating Account...' : 'Create Account'}
      </Button>

      <p
        className="pt-1 text-center text-xs"
        style={{ color: 'var(--fs-text-secondary)' }}
      >
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="cursor-pointer font-bold hover:underline"
          style={{ color: 'var(--fs-primary)' }}
        >
          Sign In
        </button>
      </p>
    </form>
  )
}
