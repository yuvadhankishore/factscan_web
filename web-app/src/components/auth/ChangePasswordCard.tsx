import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, KeyRound, Lock } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '@/components/ui'
import { useToast } from '@/hooks'
import { changePassword, isApiError } from '@/services'
import { getPasswordStrength, validatePassword } from '@/utilities'

export function ChangePasswordCard() {
  const { showToast } = useToast()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const currentErr =
    submitted && !currentPassword ? 'Current password is required.' : undefined

  const newErr = (() => {
    if (!submitted && !newPassword) return undefined
    const baseErr = validatePassword(newPassword, { label: 'New password' })
    if (baseErr) return baseErr
    if (currentPassword && newPassword === currentPassword) {
      return 'New password must be different from your current password.'
    }
    return undefined
  })()

  const confirmErr = (() => {
    if (!submitted && !confirmPassword) return undefined
    if (!confirmPassword) return 'Please confirm your new password.'
    if (confirmPassword !== newPassword) return 'New passwords do not match.'
    return undefined
  })()

  const strength = getPasswordStrength(newPassword)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    const baseErr = validatePassword(newPassword, { label: 'New password' })
    if (
      !currentPassword ||
      baseErr ||
      newPassword === currentPassword ||
      confirmPassword !== newPassword
    ) {
      return
    }

    setIsLoading(true)
    try {
      const res = await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      if (!res.success) {
        setErrorMessage(res.message || 'Could not update password.')
        return
      }
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSubmitted(false)
      const msg = res.message || 'Password updated cleanly.'
      setSuccessMessage(msg)
      showToast({
        variant: 'success',
        title: 'Password updated',
        description: msg,
      })
    } catch (err) {
      setErrorMessage(
        isApiError(err) ? err.message : 'Unable to update password right now.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              backgroundColor: 'var(--fs-primary-soft)',
              color: 'var(--fs-primary)',
            }}
          >
            <KeyRound className="h-4 w-4" />
          </div>
          <div>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
              Update your FactScan AI account password directly against MySQL.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--fs-fake-soft)',
                borderColor: 'var(--fs-fake)',
                color: 'var(--fs-fake)',
              }}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              className="flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--fs-real-soft)',
                borderColor: 'var(--fs-real)',
                color: 'var(--fs-real)',
              }}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <Input
            label="Current Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            leftIcon={<Lock className="h-4 w-4" />}
            showPasswordToggle
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value)
              if (errorMessage) setErrorMessage(null)
            }}
            error={currentErr}
            disabled={isLoading}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Input
                label="New Password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                leftIcon={<Lock className="h-4 w-4" />}
                showPasswordToggle
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value)
                  if (errorMessage) setErrorMessage(null)
                }}
                error={newErr}
                disabled={isLoading}
              />
              {newPassword.length > 0 && (
                <p className="text-[11px] font-medium" style={{ color: 'var(--fs-text-tertiary)' }}>
                  Strength: {strength.label}
                </p>
              )}
            </div>

            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              leftIcon={<Lock className="h-4 w-4" />}
              showPasswordToggle
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                if (errorMessage) setErrorMessage(null)
              }}
              error={confirmErr}
              disabled={isLoading}
            />
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" isLoading={isLoading}>
              {isLoading ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
