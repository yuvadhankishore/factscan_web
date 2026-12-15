import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Activity,
  Bell,
  Check,
  Database,
  Globe2,
  LifeBuoy,
  Palette,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  SectionErrorBanner,
  SegmentedTabs,
  Select,
  SkeletonText,
  Textarea,
  ThemeCustomizerPanel,
} from '@/components'
import { useAuth, useBackendHealth, useToast } from '@/hooks'
import {
  clearBackendCache,
  getDomainWatchlist,
  getRadarPreferences,
  getSettings,
  isApiError,
  mutateDomainWatchlist,
  saveRadarPreferences,
  submitFeedback,
  updateSettings,
} from '@/services'
import type { DomainRuleType, FeedbackCategory, UserSettings } from '@/types'
import { normalizeDomain } from '@/utilities'

const PRESET_DOMAINS = ['reuters.com', 'bbc.com', 'who.int', 'apnews.com'] as const
const AVAILABLE_TOPICS = ['Health', 'Finance', 'Politics', 'Tech', 'General'] as const

function ToggleRow({
  label,
  description,
  checked,
  disabled,
  onToggle,
}: {
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onToggle: () => void
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 rounded-xl border p-3.5"
      style={{
        backgroundColor: 'var(--fs-surface-muted)',
        borderColor: 'var(--fs-border)',
      }}
    >
      <div className="space-y-0.5">
        <p className="text-sm font-bold">{label}</p>
        <p className="text-xs" style={{ color: 'var(--fs-text-secondary)' }}>
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={onToggle}
        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition disabled:opacity-50"
        style={{
          backgroundColor: checked ? 'var(--fs-primary)' : 'var(--fs-surface)',
          borderColor: checked ? 'var(--fs-primary)' : 'var(--fs-border-strong)',
        }}
      >
        <span
          className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform"
          style={{
            transform: checked ? 'translateX(22px)' : 'translateX(3px)',
          }}
        />
      </button>
    </div>
  )
}

export function SettingsPage() {
  const { user, settings: ctxSettings, setSession } = useAuth()
  const health = useBackendHealth()
  const { showToast } = useToast()

  // Verification Preferences State
  const [settings, setSettings] = useState<UserSettings>(
    ctxSettings ?? {
      strict_verification: true,
      auto_save_history: true,
      notifications_enabled: true,
    }
  )
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)

  // Domain Watchlist State
  const [trustedDomains, setTrustedDomains] = useState<string[]>([])
  const [flaggedDomains, setFlaggedDomains] = useState<string[]>([])
  const [domainInput, setDomainInput] = useState('')
  const [ruleType, setRuleType] = useState<DomainRuleType>('TRUSTED')
  const [watchlistLoading, setWatchlistLoading] = useState(true)
  const [watchlistMutating, setWatchlistMutating] = useState(false)

  // Radar Topic Preferences State
  const [topics, setTopics] = useState<string[]>(['Health', 'Finance', 'Politics', 'Tech'])
  const [topicsLoading, setTopicsLoading] = useState(true)
  const [topicsSaving, setTopicsSaving] = useState(false)

  // Cache cleanup State
  const [clearingCache, setClearingCache] = useState(false)

  // Help & Feedback State
  const [feedbackType, setFeedbackType] = useState<FeedbackCategory>('INACCURATE_SOURCE')
  const [feedbackComment, setFeedbackComment] = useState('')
  const [sendingTicket, setSendingTicket] = useState(false)

  const loadAllPreferences = useCallback(async () => {
    setSettingsLoading(true)
    setWatchlistLoading(true)
    setTopicsLoading(true)
    setSettingsError(null)

    try {
      const [stRes, wlRes, radRes] = await Promise.all([
        getSettings(),
        getDomainWatchlist(),
        getRadarPreferences(),
      ])
      if (stRes.settings) {
        setSettings(stRes.settings)
      }
      setTrustedDomains(wlRes.trusted ?? [])
      setFlaggedDomains(wlRes.flagged ?? [])
      if (radRes.topics && radRes.topics.length > 0) {
        setTopics(radRes.topics)
      }
    } catch (err) {
      setSettingsError(
        isApiError(err) ? err.message : 'Unable to sync account preferences.'
      )
    } finally {
      setSettingsLoading(false)
      setWatchlistLoading(false)
      setTopicsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadAllPreferences()
    })
    return () => {
      active = false
    }
  }, [loadAllPreferences])

  const handleToggleSetting = async (
    key: 'strict_verification' | 'auto_save_history' | 'notifications_enabled'
  ) => {
    const nextVal = !settings[key]
    const optimistic: UserSettings = { ...settings, [key]: nextVal }
    setSettings(optimistic)
    setSettingsSaving(true)
    try {
      const res = await updateSettings({ [key]: nextVal })
      setSettings(res.settings)
      if (user) {
        setSession(user, res.settings)
      }
      showToast({
        variant: 'success',
        title: 'Preference saved',
        description: res.message || 'Verification setting synced to MySQL.',
      })
    } catch (err) {
      setSettings(settings)
      showToast({
        variant: 'error',
        title: 'Update failed',
        description: isApiError(err) ? err.message : 'Unable to save setting.',
      })
    } finally {
      setSettingsSaving(false)
    }
  }

  const handleAddDomain = async (rawDomain: string, targetType: DomainRuleType) => {
    const clean = normalizeDomain(rawDomain)
    if (!clean || !clean.includes('.')) {
      showToast({
        variant: 'warning',
        title: 'Invalid domain',
        description: 'Enter a valid domain such as reuters.com or example-news.org.',
      })
      return
    }
    setWatchlistMutating(true)
    try {
      const res = await mutateDomainWatchlist({
        domain: clean,
        rule_type: targetType,
        action: 'add',
      })
      if (!res.success) {
        showToast({
          variant: 'error',
          title: 'Watchlist error',
          description: res.error || 'Could not update domain watchlist.',
        })
        return
      }
      if (res.watchlist) {
        setTrustedDomains(res.watchlist.trusted)
        setFlaggedDomains(res.watchlist.flagged)
      }
      setDomainInput('')
      showToast({
        variant: 'success',
        title: `${targetType === 'TRUSTED' ? 'Trusted' : 'Flagged'} rule added`,
        description: `${clean} updated in your personal watchlist.`,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Watchlist update failed',
        description: isApiError(err) ? err.message : 'Unable to update watchlist.',
      })
    } finally {
      setWatchlistMutating(false)
    }
  }

  const handleRemoveDomain = async (domain: string) => {
    setWatchlistMutating(true)
    try {
      const res = await mutateDomainWatchlist({ domain, action: 'remove' })
      if (res.watchlist) {
        setTrustedDomains(res.watchlist.trusted)
        setFlaggedDomains(res.watchlist.flagged)
      } else {
        setTrustedDomains((prev) => prev.filter((d) => d !== domain))
        setFlaggedDomains((prev) => prev.filter((d) => d !== domain))
      }
      showToast({
        variant: 'info',
        title: 'Rule removed',
        description: `${domain} removed from your watchlist.`,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Remove failed',
        description: isApiError(err) ? err.message : 'Unable to remove domain rule.',
      })
    } finally {
      setWatchlistMutating(false)
    }
  }

  const handleToggleTopic = async (topic: string) => {
    const exists = topics.includes(topic)
    const next = exists ? topics.filter((t) => t !== topic) : [...topics, topic]
    setTopics(next)
    setTopicsSaving(true)
    try {
      const res = await saveRadarPreferences(next)
      setTopics(res.topics ?? next)
      showToast({
        variant: 'success',
        title: 'Radar topics saved',
        description: `Monitoring ${res.topics?.length ?? next.length} categories.`,
      })
    } catch (err) {
      setTopics(topics)
      showToast({
        variant: 'error',
        title: 'Update failed',
        description: isApiError(err) ? err.message : 'Unable to save topic preferences.',
      })
    } finally {
      setTopicsSaving(false)
    }
  }

  const handleClearCache = async () => {
    setClearingCache(true)
    try {
      const res = await clearBackendCache()
      await health.refresh()
      showToast({
        variant: 'success',
        title: 'Cache cleaned',
        description: `${res.message} (${res.freedKb} KB freed).`,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Cache cleanup failed',
        description: isApiError(err) ? err.message : 'Unable to clear cache files.',
      })
    } finally {
      setClearingCache(false)
    }
  }

  const handleSubmitTicket = async (e: FormEvent) => {
    e.preventDefault()
    const clean = feedbackComment.trim()
    if (clean.length < 5) {
      showToast({
        variant: 'warning',
        title: 'Description too short',
        description: 'Enter at least 5 characters describing your inquiry or issue.',
      })
      return
    }
    setSendingTicket(true)
    try {
      const res = await submitFeedback({
        feedback_type: feedbackType,
        comment: clean,
      })
      setFeedbackComment('')
      showToast({
        variant: 'success',
        title: 'Support ticket submitted',
        description: res.message,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Submission failed',
        description: isApiError(err) ? err.message : 'Unable to submit feedback.',
      })
    } finally {
      setSendingTicket(false)
    }
  }

  return (
    <div className="fs-animate-in space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--fs-primary-soft)',
                color: 'var(--fs-primary)',
              }}
            >
              <Settings className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Verification Settings, Domain Watchlist &amp; System Controls
              </h1>
              <p className="text-xs" style={{ color: 'var(--fs-text-secondary)' }}>
                Manage FactScan AI engine rules, trusted/flagged domains, radar alerts, appearance, cache, and support tickets.
              </p>
            </div>
          </div>

          <Link to="/profile">
            <Button size="sm" variant="secondary">
              Account Profile &amp; Password →
            </Button>
          </Link>
        </div>
      </Card>

      {settingsError && (
        <SectionErrorBanner
          message={settingsError}
          onRetry={() => {
            void loadAllPreferences()
          }}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Verification Toggles (auth/settings.php) */}
        <div className="space-y-6 lg:col-span-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <div>
                  <CardTitle>Verification Preferences</CardTitle>
                  <CardDescription>
                    Synced with MySQL user_settings (shared with Android)
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {settingsLoading ? (
                <SkeletonText lines={4} />
              ) : (
                <div className="space-y-3">
                  <ToggleRow
                    label="Strict Verification Mode"
                    description="Require higher multi-source consensus before classifying a claim as REAL."
                    checked={settings.strict_verification}
                    disabled={settingsSaving}
                    onToggle={() => {
                      void handleToggleSetting('strict_verification')
                    }}
                  />
                  <ToggleRow
                    label="Auto-Save Check History"
                    description="Automatically log persistent verification scans into your account history."
                    checked={settings.auto_save_history}
                    disabled={settingsSaving}
                    onToggle={() => {
                      void handleToggleSetting('auto_save_history')
                    }}
                  />
                  <ToggleRow
                    label="Hoax Radar Notifications"
                    description="Enable alerts for breaking disinformation clusters in your subscribed topics."
                    checked={settings.notifications_enabled}
                    disabled={settingsSaving}
                    onToggle={() => {
                      void handleToggleSetting('notifications_enabled')
                    }}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Granular Hoax Radar Alert Topics (api/radar_preferences.php) */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <div>
                  <CardTitle>Hoax Radar Topic Subscriptions</CardTitle>
                  <CardDescription>
                    Select misinformation categories tracked on your Live Hoax Radar
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {topicsLoading ? (
                <SkeletonText lines={2} />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_TOPICS.map((topic) => {
                    const active = topics.includes(topic)
                    return (
                      <button
                        key={topic}
                        type="button"
                        disabled={topicsSaving}
                        onClick={() => {
                          void handleToggleTopic(topic)
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition"
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--fs-primary)',
                                borderColor: 'var(--fs-primary)',
                                color: 'var(--fs-on-primary)',
                              }
                            : {
                                backgroundColor: 'var(--fs-surface-muted)',
                                borderColor: 'var(--fs-border)',
                                color: 'var(--fs-text-secondary)',
                              }
                        }
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {topic}
                      </button>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Appearance Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <div>
                  <CardTitle>Theme &amp; Accent Palette</CardTitle>
                  <CardDescription>
                    Choose between 4 display modes and 10 curated FactScan accent palettes
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ThemeCustomizerPanel />
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Personal Domain Watchlist, Cache Cleanup, Help/Support */}
        <div className="space-y-6 lg:col-span-6">
          {/* Personal Domain Watchlist (api/domain_watchlist.php) */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <div>
                  <CardTitle>Personal Domain Watchlist</CardTitle>
                  <CardDescription>
                    Customize URL Forensics scoring with your own Trusted or Flagged publishers
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <SegmentedTabs<DomainRuleType>
                value={ruleType}
                onChange={setRuleType}
                fullWidth
                options={[
                  { value: 'TRUSTED', label: 'Trusted Source' },
                  { value: 'FLAGGED', label: 'Flagged / Untrusted' },
                ]}
              />

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void handleAddDomain(domainInput, ruleType)
                }}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <div className="min-w-0 flex-1">
                  <Input
                    placeholder="e.g. reuters.com or suspicious-news.xyz"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    disabled={watchlistMutating}
                  />
                </div>
                <Button
                  type="submit"
                  isLoading={watchlistMutating}
                  leftIcon={<Plus className="h-4 w-4" />}
                  className="h-11"
                >
                  Add
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span style={{ color: 'var(--fs-text-tertiary)' }}>Quick trust presets:</span>
                {PRESET_DOMAINS.filter((d) => !trustedDomains.includes(d)).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={watchlistMutating}
                    onClick={() => {
                      void handleAddDomain(preset, 'TRUSTED')
                    }}
                    className="fs-surface-hover cursor-pointer rounded-lg border px-2 py-0.5 font-semibold"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                      color: 'var(--fs-primary)',
                    }}
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              {watchlistLoading ? (
                <SkeletonText lines={3} />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p
                      className="text-xs font-bold uppercase"
                      style={{ color: 'var(--fs-real)' }}
                    >
                      Trusted ({trustedDomains.length})
                    </p>
                    {trustedDomains.length === 0 ? (
                      <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                        No custom trusted domains.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {trustedDomains.map((dom) => (
                          <div
                            key={dom}
                            className="flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                            style={{
                              backgroundColor: 'var(--fs-real-soft)',
                              borderColor: 'var(--fs-real-border)',
                              color: 'var(--fs-real-text)',
                            }}
                          >
                            <span className="truncate">{dom}</span>
                            <button
                              type="button"
                              onClick={() => {
                                void handleRemoveDomain(dom)
                              }}
                              aria-label={`Remove ${dom}`}
                              className="cursor-pointer opacity-75 hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p
                      className="text-xs font-bold uppercase"
                      style={{ color: 'var(--fs-fake)' }}
                    >
                      Flagged ({flaggedDomains.length})
                    </p>
                    {flaggedDomains.length === 0 ? (
                      <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                        No custom flagged domains.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {flaggedDomains.map((dom) => (
                          <div
                            key={dom}
                            className="flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                            style={{
                              backgroundColor: 'var(--fs-fake-soft)',
                              borderColor: 'var(--fs-fake-border)',
                              color: 'var(--fs-fake-text)',
                            }}
                          >
                            <span className="truncate">{dom}</span>
                            <button
                              type="button"
                              onClick={() => {
                                void handleRemoveDomain(dom)
                              }}
                              aria-label={`Remove ${dom}`}
                              className="cursor-pointer opacity-75 hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Engine Health & Cache Control (api/engine_health.php, api/clear_cache.php) */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                  <div>
                    <CardTitle>Engine Health &amp; Cache Management</CardTitle>
                    <CardDescription>
                      Non-destructive PHP temporary JSON cache cleanup (preserves MySQL history)
                    </CardDescription>
                  </div>
                </div>
                <Badge tone={health.data?.dbConnected ? 'real' : 'warn'}>
                  {health.data?.status || 'Checking...'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <p style={{ color: 'var(--fs-text-tertiary)' }}>MySQL Database</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-bold">
                    <Database className="h-3.5 w-3.5" />
                    {health.data?.dbConnected ? 'Connected' : 'Offline'}
                  </p>
                </div>
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <p style={{ color: 'var(--fs-text-tertiary)' }}>Cache Files</p>
                  <p className="tabular-nums mt-1 font-bold">
                    {health.data?.cacheFileCount ?? 0} ({health.data?.cacheSizeKb ?? 0} KB)
                  </p>
                </div>
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <p style={{ color: 'var(--fs-text-tertiary)' }}>API Latency</p>
                  <p className="tabular-nums mt-1 font-bold">
                    {health.data?.latencyMs ?? '--'} ms
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  isLoading={health.isLoading}
                  onClick={() => {
                    void health.refresh()
                  }}
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                >
                  Ping Engine
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={clearingCache}
                  onClick={() => {
                    void handleClearCache()
                  }}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Clear Temporary Cache
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Help & Feedback Ticket Form (api/feedback.php) */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <LifeBuoy className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <div>
                  <CardTitle>Help, Support &amp; Accuracy Feedback</CardTitle>
                  <CardDescription>
                    Report an inaccurate verdict or contact support via api/feedback.php
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitTicket} className="space-y-3.5">
                <Select
                  label="Ticket Category"
                  value={feedbackType}
                  onChange={(e) => setFeedbackType(e.target.value as FeedbackCategory)}
                  options={[
                    { value: 'INACCURATE_SOURCE', label: 'Report Inaccurate Analysis / Source' },
                    { value: 'DISAGREE', label: 'Dispute Verdict Classification' },
                    { value: 'AGREE', label: 'Positive Accuracy Feedback' },
                    { value: 'OTHER', label: 'General Help & Feature Inquiry' },
                  ]}
                />
                <Textarea
                  label="Message"
                  placeholder="Describe your question, bug report, or analysis feedback..."
                  rows={3}
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  disabled={sendingTicket}
                />
                <div className="flex justify-end">
                  <Button type="submit" isLoading={sendingTicket}>
                    Submit Ticket
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
