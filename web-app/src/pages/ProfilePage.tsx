import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChangePasswordCard,
  Input,
  LogoutButton,
  Select,
  SkeletonText,
} from '@/components'
import { useAuth, useTheme, useToast } from '@/hooks'
import { isApiError, updateProfile } from '@/services'
import { ACCENT_PALETTES } from '@/store'
import type { User, UserSettings } from '@/types'
import { validateEmail, validateFullName } from '@/utilities'

const LANGUAGE_OPTIONS = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'French', label: 'French' },
  { value: 'German', label: 'German' },
  { value: 'Tamil', label: 'Tamil' },
]

function ProfileDetailsForm({
  user,
  settings,
  onSaved,
}: {
  user: User
  settings: UserSettings | null
  onSaved: (nextUser: User, nextSettings: UserSettings, message: string) => void
}) {
  const { palette, setPalette } = useTheme()

  const [fullname, setFullname] = useState(user.fullname)
  const [email, setEmail] = useState(user.email)
  const [language, setLanguage] = useState(user.language || 'English')
  const [accentChoice, setAccentChoice] = useState(() => {
    const raw = user.accent_color?.trim()
    if (!raw || raw.toLowerCase() === 'blue') return palette.name
    const matched = ACCENT_PALETTES.find(
      (p) =>
        p.name.toLowerCase() === raw.toLowerCase() ||
        p.hex.toLowerCase() === raw.toLowerCase()
    )
    return matched ? matched.name : palette.name
  })

  const [submitted, setSubmitted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)

  const nameError = submitted ? validateFullName(fullname) ?? undefined : undefined
  const emailError = submitted ? validateEmail(email) ?? undefined : undefined

  const paletteOptions = ACCENT_PALETTES.map((p) => ({
    value: p.name,
    label: p.name,
  }))

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setFormError(null)
    setFormSuccess(null)

    const nextNameErr = validateFullName(fullname)
    const nextEmailErr = validateEmail(email)
    if (nextNameErr || nextEmailErr) {
      return
    }

    setIsSaving(true)
    try {
      const res = await updateProfile({
        fullname: fullname.trim(),
        email: email.trim(),
        language,
        accent_color: accentChoice,
      })

      if (!res.success || !res.profile) {
        setFormError(res.message || 'Unable to update profile.')
        return
      }

      const matched = ACCENT_PALETTES.find((p) => p.name === accentChoice)
      if (matched) {
        setPalette(matched)
      }

      const msg = res.message || 'Profile updated cleanly.'
      setFormSuccess(msg)
      onSaved(
        {
          id: res.profile.id,
          fullname: res.profile.fullname,
          email: res.profile.email,
          language: res.profile.language,
          accent_color: res.profile.accent_color,
          created_at: res.profile.created_at ?? user.created_at,
        },
        res.profile.settings,
        msg
      )
    } catch (err) {
      setFormError(
        isApiError(err) ? err.message : 'Unable to save profile changes.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
      {formError && (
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
          <span>{formError}</span>
        </div>
      )}

      {formSuccess && (
        <div
          className="flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--fs-real-soft)',
            borderColor: 'var(--fs-real)',
            color: 'var(--fs-real)',
          }}
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formSuccess}</span>
        </div>
      )}

      <Input
        label="Full Name"
        type="text"
        leftIcon={<UserIcon className="h-4 w-4" />}
        value={fullname}
        onChange={(e) => {
          setFullname(e.target.value)
          if (formError) setFormError(null)
        }}
        error={nameError}
        disabled={isSaving}
      />

      <Input
        label="Email Address"
        type="email"
        leftIcon={<Mail className="h-4 w-4" />}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          if (formError) setFormError(null)
        }}
        error={emailError}
        disabled={isSaving}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Preferred Language"
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={isSaving}
        />
        <Select
          label="Synced Accent Palette"
          options={paletteOptions}
          value={accentChoice}
          onChange={(e) => setAccentChoice(e.target.value)}
          disabled={isSaving}
        />
      </div>

      <div className="flex items-center justify-between pt-2">
        <span className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
          Strict verification:{' '}
          {settings?.strict_verification !== false ? 'Enabled' : 'Standard'}
        </span>
        <Button type="submit" isLoading={isSaving}>
          {isSaving ? 'Saving...' : 'Save Profile'}
        </Button>
      </div>
    </form>
  )
}

export function ProfilePage() {
  const { user, settings, isHydratingSession, setSession, refreshSession } = useAuth()
  const { setPalette } = useTheme()
  const { showToast } = useToast()

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [syncRevision, setSyncRevision] = useState(0)

  if (!user) {
    return null
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      const updated = await refreshSession()
      if (updated) {
        if (updated.accent_color) {
          const normalizedAccent = updated.accent_color.trim().toLowerCase()
          const matchedPalette = ACCENT_PALETTES.find(
            (p) =>
              p.name.toLowerCase() === normalizedAccent ||
              p.hex.toLowerCase() === normalizedAccent
          )
          if (matchedPalette) {
            setPalette(matchedPalette)
          }
        }
        setSyncRevision((prev) => prev + 1)
        showToast({
          variant: 'info',
          title: 'Account synced',
          description: 'Fetched latest account details from MySQL.',
        })
      }
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="fs-animate-in space-y-6">
      {/* Top Account Identity Summary */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold"
              style={{
                backgroundColor: 'var(--fs-primary)',
                color: 'var(--fs-on-primary)',
              }}
            >
              {user.fullname.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-extrabold tracking-tight">
                  {user.fullname}
                </h1>
                <Badge tone="real">Authenticated Member</Badge>
              </div>
              <p className="truncate text-sm" style={{ color: 'var(--fs-text-secondary)' }}>
                {user.email}
              </p>
              <div
                className="flex flex-wrap items-center gap-4 pt-0.5 text-xs"
                style={{ color: 'var(--fs-text-tertiary)' }}
              >
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Account ID #{user.id}
                </span>
                {user.created_at && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Member since {new Date(user.created_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              isLoading={isRefreshing || isHydratingSession}
              onClick={() => {
                void handleRefresh()
              }}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Sync Session
            </Button>
            <LogoutButton size="sm" />
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Details Editor */}
        <div className="lg:col-span-6">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
              <CardDescription>
                Changes update your MySQL account shared with FactScan AI Android.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isHydratingSession ? (
                <SkeletonText lines={5} />
              ) : (
                <ProfileDetailsForm
                  key={`${user.id}-${syncRevision}`}
                  user={user}
                  settings={settings}
                  onSaved={(nextUser, nextSettings, msg) => {
                    setSession(nextUser, nextSettings)
                    showToast({
                      variant: 'success',
                      title: 'Profile saved',
                      description: msg,
                    })
                  }}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Account Security / Password Update */}
        <div className="space-y-6 lg:col-span-6">
          <ChangePasswordCard />
        </div>
      </div>
    </div>
  )
}
