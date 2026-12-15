import { Flame, Radar, Search, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  SegmentedTabs,
  Skeleton,
  VerdictBadge,
} from '@/components/ui'
import type { HoaxRadarAlert, TrendingClaim, ViralCluster } from '@/types'
import type { InspectionClaimItem } from './AnalysisPreviewDialog'
import { SectionErrorBanner } from './DashboardSectionState'

const RADAR_CATEGORIES = ['All', 'Health', 'Finance', 'Politics', 'Tech']

export function LiveRadarSection({
  trending,
  trendingLoading,
  trendingError,
  onRetryTrending,
  alerts,
  alertsLoading,
  alertsError,
  onRetryAlerts,
  clusters,
  clustersLoading,
  clustersError,
  onRetryClusters,
  selectedCategory,
  onCategoryChange,
  onInspectClaim,
  onQuickVerifyText,
}: {
  trending: TrendingClaim[]
  trendingLoading: boolean
  trendingError: string | null
  onRetryTrending: () => void
  alerts: HoaxRadarAlert[]
  alertsLoading: boolean
  alertsError: string | null
  onRetryAlerts: () => void
  clusters: ViralCluster[]
  clustersLoading: boolean
  clustersError: string | null
  onRetryClusters: () => void
  selectedCategory: string
  onCategoryChange: (cat: string) => void
  onInspectClaim: (item: InspectionClaimItem) => void
  onQuickVerifyText: (claimText: string) => void
}) {
  return (
    <div className="space-y-6">
      {/* Trending Debunked Claims Feed */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'var(--fs-fake-soft)',
                  color: 'var(--fs-fake)',
                }}
              >
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <CardTitle>Trending Debunked &amp; Verified Claims</CardTitle>
                <CardDescription>
                  Live claims surfaced from FactScan intelligence wires and history corpus
                </CardDescription>
              </div>
            </div>
            <Link to="/hoax-radar">
              <Button variant="ghost" size="sm">
                Open Hoax Radar →
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {trendingLoading ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <Skeleton key={idx} className="h-36 rounded-2xl" />
              ))}
            </div>
          ) : trendingError ? (
            <SectionErrorBanner message={trendingError} onRetry={onRetryTrending} />
          ) : trending.length === 0 ? (
            <EmptyState
              icon={<TrendingUp className="h-5 w-5" />}
              title="No trending claims available"
              description="Live claim wires will populate once new verifications are analyzed."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {trending.slice(0, 6).map((claim) => (
                <div
                  key={claim.id}
                  className="fs-surface-hover flex flex-col justify-between gap-3 rounded-2xl border p-4"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <VerdictBadge verdict={claim.verdict} confidence={claim.confidence} />
                      {claim.category && <Badge tone="neutral">{claim.category}</Badge>}
                    </div>
                    <h4 className="line-clamp-2 text-sm font-bold leading-snug">
                      {claim.headline}
                    </h4>
                    <p
                      className="line-clamp-2 text-xs leading-relaxed"
                      style={{ color: 'var(--fs-text-secondary)' }}
                    >
                      {claim.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: 'var(--fs-border)' }}>
                    <span
                      className="truncate text-[11px]"
                      style={{ color: 'var(--fs-text-tertiary)' }}
                    >
                      {claim.publisher}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          onInspectClaim({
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
                      >
                        Inspect
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onQuickVerifyText(claim.headline)}
                        leftIcon={<Search className="h-3 w-3" />}
                      >
                        Verify
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bottom 2-Col Split: Live Hoax Radar Alerts + Viral Clusters */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card className="h-full">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Radar className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                  <div>
                    <CardTitle>Live Hoax Radar Alerts</CardTitle>
                    <CardDescription>
                      Disinformation dispatches filtered by category
                    </CardDescription>
                  </div>
                </div>
                <SegmentedTabs<string>
                  value={selectedCategory}
                  onChange={onCategoryChange}
                  options={RADAR_CATEGORIES.map((c) => ({ value: c, label: c }))}
                />
              </div>
            </CardHeader>
            <CardContent>
              {alertsLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((idx) => (
                    <Skeleton key={idx} className="h-20 rounded-xl" />
                  ))}
                </div>
              ) : alertsError ? (
                <SectionErrorBanner message={alertsError} onRetry={onRetryAlerts} />
              ) : alerts.length === 0 ? (
                <EmptyState
                  icon={<Radar className="h-5 w-5" />}
                  title={`No alerts in "${selectedCategory}"`}
                  description="Switch category filters above to inspect other dispatches."
                />
              ) : (
                <div className="space-y-2.5">
                  {alerts.slice(0, 5).map((alert) => (
                    <div
                      key={alert.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <VerdictBadge verdict={alert.verdict} />
                          <Badge tone="neutral">{alert.category}</Badge>
                          <span
                            className="text-[11px]"
                            style={{ color: 'var(--fs-text-tertiary)' }}
                          >
                            {alert.sourceName}
                          </span>
                        </div>
                        <p className="truncate text-sm font-bold">{alert.title}</p>
                        <p
                          className="line-clamp-1 text-xs"
                          style={{ color: 'var(--fs-text-secondary)' }}
                        >
                          {alert.summary}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0"
                        onClick={() => onQuickVerifyText(alert.title)}
                      >
                        Check Claim
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4" style={{ color: 'var(--fs-warn)' }} />
                <div>
                  <CardTitle>Viral Spread Clusters</CardTitle>
                  <CardDescription>
                    Most frequently submitted claim variations tracked across users
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {clustersLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((idx) => (
                    <Skeleton key={idx} className="h-16 rounded-xl" />
                  ))}
                </div>
              ) : clustersError ? (
                <SectionErrorBanner message={clustersError} onRetry={onRetryClusters} />
              ) : clusters.length === 0 ? (
                <EmptyState
                  icon={<Flame className="h-5 w-5" />}
                  title="No viral spikes tracked"
                  description="Repeated similar submissions automatically group into spread clusters."
                />
              ) : (
                <div className="space-y-2.5">
                  {clusters.slice(0, 5).map((cluster) => (
                    <div
                      key={cluster.fingerprint}
                      className="flex items-center justify-between gap-3 rounded-xl border p-3"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <VerdictBadge verdict={cluster.verdict} />
                          <span
                            className="tabular-nums text-[11px] font-bold"
                            style={{ color: 'var(--fs-warn)' }}
                          >
                            {cluster.spread_count}x reports
                          </span>
                        </div>
                        <p className="truncate text-xs font-semibold">
                          {cluster.canonical_claim}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onQuickVerifyText(cluster.canonical_claim)}
                      >
                        Check
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
