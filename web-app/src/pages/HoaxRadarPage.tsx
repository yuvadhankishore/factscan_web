import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Bell,
  Flame,
  Radar,
  RefreshCw,
  Search,
  TrendingUp,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  AnalysisPreviewDialog,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  SectionErrorBanner,
  SegmentedTabs,
  Skeleton,
  VerdictBadge,
  type InspectionClaimItem,
} from '@/components'
import {
  getHoaxRadar,
  getNotifications,
  getTrendingClaims,
  getViralClusters,
  isApiError,
} from '@/services'
import { useDebouncedValue } from '@/hooks'
import type {
  HoaxRadarAlert,
  NotificationItem,
  TrendingClaim,
  ViralCluster,
} from '@/types'

const RADAR_CATEGORIES = ['All', 'Health', 'Finance', 'Politics', 'Tech']

export function HoaxRadarPage() {
  const [category, setCategory] = useState<string>('All')
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearch = useDebouncedValue(searchTerm, 200)
  const [inspectItem, setInspectItem] = useState<InspectionClaimItem | null>(null)
  const radarSeqRef = useRef(0)

  const [alerts, setAlerts] = useState<HoaxRadarAlert[]>([])
  const [alertsLoading, setAlertsLoading] = useState(true)
  const [alertsError, setAlertsError] = useState<string | null>(null)

  const [clusters, setClusters] = useState<ViralCluster[]>([])
  const [clustersLoading, setClustersLoading] = useState(true)
  const [clustersError, setClustersError] = useState<string | null>(null)

  const [trending, setTrending] = useState<TrendingClaim[]>([])
  const [trendingLoading, setTrendingLoading] = useState(true)
  const [trendingError, setTrendingError] = useState<string | null>(null)

  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [notifsLoading, setNotifsLoading] = useState(true)
  const [notifsError, setNotifsError] = useState<string | null>(null)

  const fetchRadar = useCallback(async (cat: string, refresh = false) => {
    const seq = ++radarSeqRef.current
    setAlertsLoading(true)
    setAlertsError(null)
    try {
      const res = await getHoaxRadar({ category: cat, limit: 30, refresh })
      if (seq !== radarSeqRef.current) return
      setAlerts(res.alerts ?? [])
    } catch (err) {
      if (seq !== radarSeqRef.current) return
      setAlertsError(isApiError(err) ? err.message : 'Unable to fetch Live Hoax Radar.')
    } finally {
      if (seq === radarSeqRef.current) {
        setAlertsLoading(false)
      }
    }
  }, [])

  const fetchClustersAndTrending = useCallback(async () => {
    setClustersLoading(true)
    setTrendingLoading(true)
    setClustersError(null)
    setTrendingError(null)

    try {
      const clRes = await getViralClusters(25)
      setClusters(clRes.clusters ?? [])
    } catch (err) {
      setClustersError(
        isApiError(err) ? err.message : 'Unable to fetch viral hoax clusters.'
      )
    } finally {
      setClustersLoading(false)
    }

    try {
      const trRes = await getTrendingClaims()
      setTrending(trRes.trending ?? [])
    } catch (err) {
      setTrendingError(
        isApiError(err) ? err.message : 'Unable to fetch trending debunk claims.'
      )
    } finally {
      setTrendingLoading(false)
    }
  }, [])

  const fetchNotifs = useCallback(async () => {
    setNotifsLoading(true)
    setNotifsError(null)
    try {
      const res = await getNotifications(20)
      setNotifications(res.notifications ?? [])
    } catch (err) {
      setNotifsError(
        isApiError(err)
          ? err.message
          : 'Unable to fetch server notification history.'
      )
    } finally {
      setNotifsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void fetchRadar(category)
    })
    return () => {
      active = false
    }
  }, [category, fetchRadar])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void fetchClustersAndTrending()
      void fetchNotifs()
    })
    return () => {
      active = false
    }
  }, [fetchClustersAndTrending, fetchNotifs])

  const filteredAlerts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    if (!q) return alerts
    return alerts.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.sourceName.toLowerCase().includes(q)
    )
  }, [alerts, debouncedSearch])

  const filteredClusters = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    if (!q) return clusters
    return clusters.filter(
      (c) =>
        c.canonical_claim.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    )
  }, [clusters, debouncedSearch])

  return (
    <div className="fs-animate-in space-y-6">
      {/* Header & Controls */}
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--fs-primary-soft)',
                color: 'var(--fs-primary)',
              }}
            >
              <Radar className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Live Hoax Radar &amp; Viral Clusters
              </h1>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                Real-time disinformation dispatches, coordinated viral cluster spikes, and server alert archives.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SegmentedTabs<string>
              value={category}
              onChange={setCategory}
              options={RADAR_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Button
              size="sm"
              variant="secondary"
              isLoading={alertsLoading}
              onClick={() => {
                void fetchRadar(category, true)
                void fetchClustersAndTrending()
              }}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Force Refresh
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <Input
            placeholder="Filter alerts, rumors, publishers, or keywords..."
            leftIcon={<Search className="h-4 w-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      {/* Main Feed + Clusters Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Radar Dispatches ({filteredAlerts.length})</CardTitle>
              <CardDescription>
                Aggregated from MySQL alerts, viral spikes, and live debunk wires
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alertsLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2, 3].map((idx) => (
                    <Skeleton key={idx} className="h-24 rounded-xl" />
                  ))}
                </div>
              ) : alertsError ? (
                <SectionErrorBanner
                  message={alertsError}
                  onRetry={() => {
                    void fetchRadar(category, true)
                  }}
                />
              ) : filteredAlerts.length === 0 ? (
                <EmptyState
                  icon={<Radar className="h-5 w-5" />}
                  title="No matching radar alerts"
                  description="Adjust category filters or clear your search query."
                />
              ) : (
                <div className="space-y-3">
                  {filteredAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="space-y-2 rounded-2xl border p-4"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <VerdictBadge verdict={alert.verdict} />
                          <Badge tone="neutral">{alert.category}</Badge>
                          <Badge
                            tone={
                              alert.severity === 'CRITICAL' || alert.severity === 'HIGH'
                                ? 'fake'
                                : 'warn'
                            }
                          >
                            {alert.severity}
                          </Badge>
                        </div>
                        <span className="text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
                          {alert.sourceName} · {alert.timestamp}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold leading-snug">{alert.title}</h3>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                        {alert.summary}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="tabular-nums text-[11px] font-semibold" style={{ color: 'var(--fs-warn)' }}>
                          Spread signal: {alert.spreadCount}
                        </span>
                        <div className="flex items-center gap-2">
                          <Link to={`/copilot?context=${encodeURIComponent(alert.title)}`}>
                            <Button size="sm" variant="secondary">
                              Analyze in CoPilot
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Viral Spread Clusters */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4" style={{ color: 'var(--fs-warn)' }} />
                <div>
                  <CardTitle>Viral Spread Clusters ({filteredClusters.length})</CardTitle>
                  <CardDescription>
                    Normalized claim variations tracked across submissions
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {clustersLoading ? (
                <div className="space-y-2.5">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 rounded-xl" />
                  ))}
                </div>
              ) : clustersError ? (
                <SectionErrorBanner
                  message={clustersError}
                  onRetry={() => {
                    void fetchClustersAndTrending()
                  }}
                />
              ) : filteredClusters.length === 0 ? (
                <EmptyState
                  icon={<Flame className="h-5 w-5" />}
                  title="No clusters matched"
                  description="Repeated similar claims submitted by users populate here."
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredClusters.slice(0, 8).map((cl) => (
                    <div
                      key={cl.fingerprint}
                      className="rounded-xl border p-3"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <VerdictBadge verdict={cl.verdict} />
                        <span
                          className="tabular-nums text-xs font-extrabold"
                          style={{ color: 'var(--fs-warn)' }}
                        >
                          {cl.spread_count}x spikes
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-semibold leading-snug">
                        {cl.canonical_claim}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="truncate" style={{ color: 'var(--fs-text-tertiary)' }}>
                          Keywords: {cl.keywords}
                        </span>
                        <Link
                          to={`/copilot?context=${encodeURIComponent(cl.canonical_claim)}`}
                          className="shrink-0 font-bold hover:underline"
                          style={{ color: 'var(--fs-primary)' }}
                        >
                          Verify →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Database Push Notification History (api/notifications.php) */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <div>
                  <CardTitle>Alert Notification History</CardTitle>
                  <CardDescription>
                    Server push alert log via api/notifications.php
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {notifsLoading ? (
                <div className="space-y-2">
                  {[0, 1].map((i) => (
                    <Skeleton key={i} className="h-14 rounded-xl" />
                  ))}
                </div>
              ) : notifsError ? (
                <SectionErrorBanner
                  title="Server notification table unavailable"
                  message={notifsError}
                  onRetry={() => {
                    void fetchNotifs()
                  }}
                />
              ) : notifications.length === 0 ? (
                <EmptyState
                  icon={<Bell className="h-5 w-5" />}
                  title="No push notifications recorded"
                  description="Automated viral spike alerts logged by the server appear here."
                />
              ) : (
                <div className="space-y-2">
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border p-3 text-xs"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <VerdictBadge verdict={n.verdict} confidence={n.confidence} />
                        <span style={{ color: 'var(--fs-text-tertiary)' }}>
                          {n.created_at}
                        </span>
                      </div>
                      <p className="mt-1 font-bold">{n.title}</p>
                      <p style={{ color: 'var(--fs-text-secondary)' }}>{n.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Trending Claims Explorer */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" style={{ color: 'var(--fs-fake)' }} />
            <div>
              <CardTitle>Trending Fact-Checks &amp; Debunk Reports</CardTitle>
              <CardDescription>
                Inspect multi-source consensus scores across recent viral items
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {trendingLoading ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : trendingError ? (
            <SectionErrorBanner
              message={trendingError}
              onRetry={() => {
                void fetchClustersAndTrending()
              }}
            />
          ) : trending.length === 0 ? (
            <EmptyState
              icon={<TrendingUp className="h-5 w-5" />}
              title="No trending claims available"
              description="Trending claims refresh automatically as articles are analyzed."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {trending.map((claim) => (
                <div
                  key={claim.id}
                  onClick={() =>
                    setInspectItem({
                      headline: claim.headline,
                      publisher: claim.publisher,
                      verdict: claim.verdict,
                      isReal: claim.isReal,
                      confidence: claim.confidence,
                      timestamp: claim.timestamp,
                      summary: claim.summary,
                      whyThisResult: claim.multiSourceSummary || claim.summary,
                      reasoningSteps: claim.keyFindings,
                      category: claim.category,
                    })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setInspectItem({
                        headline: claim.headline,
                        publisher: claim.publisher,
                        verdict: claim.verdict,
                        isReal: claim.isReal,
                        confidence: claim.confidence,
                        timestamp: claim.timestamp,
                        summary: claim.summary,
                        whyThisResult: claim.multiSourceSummary || claim.summary,
                        reasoningSteps: claim.keyFindings,
                        category: claim.category,
                      })
                    }
                  }}
                  className="fs-surface-hover cursor-pointer space-y-2 rounded-2xl border p-4 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <VerdictBadge verdict={claim.verdict} confidence={claim.confidence} />
                    <Badge tone="neutral">{claim.category}</Badge>
                  </div>
                  <p className="line-clamp-2 text-sm font-bold leading-snug">
                    {claim.headline}
                  </p>
                  <p
                    className="line-clamp-2 text-xs"
                    style={{ color: 'var(--fs-text-secondary)' }}
                  >
                    {claim.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AnalysisPreviewDialog
        item={inspectItem}
        onClose={() => setInspectItem(null)}
      />
    </div>
  )
}
