import { useState } from 'react'
import {
  Award,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Eye,
  FileSearch,
  History,
  ShieldAlert,
  Sparkles,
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
  DataTable,
  SkeletonText,
  VerdictBadge,
  type TableColumn,
} from '@/components/ui'
import { useAuth, useDashboardData } from '@/hooks'
import type { HistoryItem } from '@/types'
import { AnalysisPreviewDialog, type InspectionClaimItem } from './AnalysisPreviewDialog'
import { ClarityQuickCheckCard } from './ClarityQuickCheckCard'
import {
  ActivityTrendChart,
  CategoryBreakdownBars,
  VerdictDistributionChart,
} from './DashboardCharts'
import { SectionErrorBanner, StatKpiCard } from './DashboardSectionState'
import { LiveRadarSection } from './LiveRadarSection'
import { SystemTelemetryBar } from './SystemTelemetryBar'

export function MemberDashboard() {
  const { user } = useAuth()
  const dash = useDashboardData()

  const [quickInput, setQuickInput] = useState('')
  const [inspectItem, setInspectItem] = useState<InspectionClaimItem | null>(null)

  const summary = dash.personalAnalysis.data?.summary
  const userStats = dash.stats.data?.userStats
  const rank = dash.personalAnalysis.data?.rankProfile

  const totalAnalyzed = summary?.totalAnalyzed ?? userStats?.totalScans ?? 0
  const realCount = summary?.realCount ?? userStats?.realScans ?? 0
  const fakeCount = summary?.fakeCount ?? userStats?.fakeScans ?? 0
  const uncertainCount = summary?.uncertainCount ?? 0
  const savedCount =
    summary?.savedArticlesCount ?? userStats?.savedArticlesCount ?? 0

  const realPct =
    summary?.realPercentage ??
    (totalAnalyzed > 0 ? Math.round((realCount / totalAnalyzed) * 100) : 0)
  const fakePct =
    summary?.fakePercentage ??
    (totalAnalyzed > 0 ? Math.round((fakeCount / totalAnalyzed) * 100) : 0)

  const kpiLoading =
    (dash.stats.isLoading || dash.personalAnalysis.isLoading) &&
    !userStats &&
    !summary

  const historyColumns: TableColumn<HistoryItem>[] = [
    {
      key: 'headline',
      header: 'Claim / Headline',
      sortable: true,
      sortValue: (row) => row.headline.toLowerCase(),
      render: (row) => (
        <div className="max-w-md space-y-1">
          <p className="line-clamp-1 font-semibold">{row.headline}</p>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <Badge tone="neutral">{row.inputType || 'TEXT'}</Badge>
            <span style={{ color: 'var(--fs-text-tertiary)' }}>{row.publisher}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'verdict',
      header: 'Verdict',
      sortable: true,
      sortValue: (row) => (row.isReal ? 1 : 0),
      render: (row) => (
        <VerdictBadge
          verdict={row.isReal ? 'REAL' : 'FAKE'}
          confidence={row.confidence}
        />
      ),
    },
    {
      key: 'confidence',
      header: 'Confidence',
      align: 'right',
      sortable: true,
      sortValue: (row) => row.confidence,
      render: (row) => (
        <span className="tabular-nums font-bold">{row.confidence}%</span>
      ),
    },
    {
      key: 'timestamp',
      header: 'Verified At',
      render: (row) => (
        <span className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
          {row.timestamp}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            size="icon"
            variant="ghost"
            disabled={dash.togglingBookmarkId === row.id}
            onClick={() => {
              void dash.toggleSaveHistoryItem(row)
            }}
            aria-label={row.isSaved ? 'Remove bookmark' : 'Save bookmark'}
            title={row.isSaved ? 'Remove bookmark' : 'Save article'}
          >
            {row.isSaved ? (
              <BookmarkCheck className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              setInspectItem({
                headline: row.headline,
                publisher: row.publisher,
                verdict: row.isReal ? 'REAL' : 'FAKE',
                isReal: row.isReal,
                confidence: row.confidence,
                timestamp: row.timestamp,
                summary: row.summary,
                whyThisResult: row.whyThisResult,
                reasoningSteps: row.reasoningSteps,
                verifiedSources: row.verifiedSources,
              })
            }
            leftIcon={<Eye className="h-3.5 w-3.5" />}
          >
            View
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="fs-animate-in space-y-6">
      <ClarityQuickCheckCard
        userName={user?.fullname}
        roleLabel="Authenticated Member"
        inputDraft={quickInput}
        onInputDraftChange={setQuickInput}
        onVerificationComplete={() => {
          void dash.refreshAll()
        }}
      />

      {dash.stats.error && dash.personalAnalysis.error && (
        <SectionErrorBanner
          title="Unable to sync personal dashboard metrics"
          message={dash.personalAnalysis.error || dash.stats.error}
          onRetry={() => {
            void dash.refreshAll()
          }}
        />
      )}

      {/* Personal Member KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatKpiCard
          label="Total Checks"
          value={totalAnalyzed}
          subtext="Account history records"
          icon={<FileSearch className="h-4 w-4" />}
          tone="primary"
          isLoading={kpiLoading}
          to="/history"
        />
        <StatKpiCard
          label="Verified Real"
          value={realCount}
          subtext={`${realPct}% authentic rate`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="real"
          isLoading={kpiLoading}
        />
        <StatKpiCard
          label="Flagged Fake"
          value={fakeCount}
          subtext={`${fakePct}% misinformation caught`}
          icon={<ShieldAlert className="h-4 w-4" />}
          tone="fake"
          isLoading={kpiLoading}
        />
        <StatKpiCard
          label="Saved & Rank"
          value={savedCount}
          subtext={rank?.rankTitle ? `Rank: ${rank.rankTitle}` : 'Bookmarked reports'}
          icon={<Award className="h-4 w-4" />}
          tone="warn"
          isLoading={kpiLoading}
          to="/saved"
        />
      </div>

      {/* Charts Row 1: Daily Activity Timeline + Verdict Breakdown Donut */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ActivityTrendChart
            days={dash.personalAnalysis.data?.activity.days ?? []}
            period={dash.period}
            periodLabel={dash.personalAnalysis.data?.activity.periodLabel}
            periodTotal={dash.personalAnalysis.data?.activity.periodTotal}
            insight={dash.personalAnalysis.data?.aiHabitInsight}
            tip={dash.personalAnalysis.data?.literacyTip}
            onPeriodChange={dash.setPeriod}
            isLoading={dash.personalAnalysis.isLoading}
            error={dash.personalAnalysis.error}
            onRetry={() => {
              void dash.retryPersonalAnalysis()
            }}
          />
        </div>
        <div className="lg:col-span-5">
          <VerdictDistributionChart
            title="Your Verdict Breakdown"
            description="Distribution across your personal verification checks"
            total={totalAnalyzed}
            realCount={realCount}
            fakeCount={fakeCount}
            uncertainCount={uncertainCount}
            isLoading={kpiLoading}
            error={dash.personalAnalysis.error}
            onRetry={() => {
              void dash.retryPersonalAnalysis()
            }}
          />
        </div>
      </div>

      {/* Charts Row 2: Category Exposure + Rank & Suspicious Signal Patterns */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <CategoryBreakdownBars
            title="Personal Category Exposure"
            description="Topics appearing most frequently in your verified claims"
            items={dash.personalAnalysis.data?.categoryExposure ?? []}
            isLoading={dash.personalAnalysis.isLoading}
            error={dash.personalAnalysis.error}
            onRetry={() => {
              void dash.retryPersonalAnalysis()
            }}
          />
        </div>

        <div className="lg:col-span-6">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Fact-Checker Rank &amp; Signals</CardTitle>
                  <CardDescription>
                    Achievement profile and recurring misinformation patterns
                  </CardDescription>
                </div>
                <Link to="/insights">
                  <Button variant="ghost" size="sm">
                    Full Insights →
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {dash.personalAnalysis.isLoading ? (
                <SkeletonText lines={4} />
              ) : dash.personalAnalysis.error ? (
                <SectionErrorBanner
                  message={dash.personalAnalysis.error}
                  onRetry={() => {
                    void dash.retryPersonalAnalysis()
                  }}
                />
              ) : (
                <>
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: 'var(--fs-primary-soft)',
                          color: 'var(--fs-primary)',
                        }}
                      >
                        <Award className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold">
                          {rank?.rankTitle || 'Fact-Check Member'}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: 'var(--fs-text-tertiary)' }}
                        >
                          {rank?.totalVerified ?? totalAnalyzed} verified ·{' '}
                          {rank?.hoaxesCaught ?? fakeCount} hoaxes caught
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(rank?.unlockedBadges ?? []).map((badge) => (
                        <Badge key={badge} tone="accent" icon={<Sparkles className="h-3 w-3" />}>
                          {badge}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {dash.personalAnalysis.data?.suspiciousPatterns &&
                    dash.personalAnalysis.data.suspiciousPatterns.length > 0 && (
                      <div className="space-y-2">
                        <p
                          className="text-xs font-bold tracking-wider uppercase"
                          style={{ color: 'var(--fs-text-tertiary)' }}
                        >
                          Detected Narrative Patterns
                        </p>
                        {dash.personalAnalysis.data.suspiciousPatterns
                          .slice(0, 3)
                          .map((pattern) => (
                            <div
                              key={pattern.title}
                              className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                              style={{
                                backgroundColor: 'var(--fs-surface-muted)',
                                borderColor: 'var(--fs-border)',
                              }}
                            >
                              <span className="font-semibold">{pattern.title}</span>
                              <Badge tone="warn">
                                {pattern.count} ({pattern.label})
                              </Badge>
                            </div>
                          ))}
                      </div>
                    )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Member Recent Verification History Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
            <div>
              <h2 className="text-base font-bold tracking-tight">
                Your Recent Verifications
              </h2>
              <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                Click any row to inspect reasoning steps and verified citations
              </p>
            </div>
          </div>
          <Link to="/history">
            <Button variant="secondary" size="sm">
              Open Full History →
            </Button>
          </Link>
        </div>

        {dash.recentHistory.error ? (
          <SectionErrorBanner
            message={dash.recentHistory.error}
            onRetry={() => {
              void dash.retryHistory()
            }}
          />
        ) : (
          <DataTable
            data={dash.recentHistory.data}
            columns={historyColumns}
            getRowKey={(row) => row.id}
            isLoading={dash.recentHistory.isLoading}
            emptyTitle="No verification checks saved yet"
            emptyDescription="Run an analysis above or open URL Forensics to create your first MySQL verification record."
            onRowClick={(row) =>
              setInspectItem({
                headline: row.headline,
                publisher: row.publisher,
                verdict: row.isReal ? 'REAL' : 'FAKE',
                isReal: row.isReal,
                confidence: row.confidence,
                timestamp: row.timestamp,
                summary: row.summary,
                whyThisResult: row.whyThisResult,
                reasoningSteps: row.reasoningSteps,
                verifiedSources: row.verifiedSources,
              })
            }
          />
        )}
      </div>

      {/* Live Trending, Hoax Radar & Viral Clusters */}
      <LiveRadarSection
        trending={dash.trending.data}
        trendingLoading={dash.trending.isLoading}
        trendingError={dash.trending.error}
        onRetryTrending={() => {
          void dash.retryTrending()
        }}
        alerts={dash.radar.data}
        alertsLoading={dash.radar.isLoading}
        alertsError={dash.radar.error}
        onRetryAlerts={() => {
          void dash.retryRadar()
        }}
        clusters={dash.clusters.data}
        clustersLoading={dash.clusters.isLoading}
        clustersError={dash.clusters.error}
        onRetryClusters={() => {
          void dash.retryClusters()
        }}
        selectedCategory={dash.radarCategory}
        onCategoryChange={dash.setRadarCategory}
        onInspectClaim={setInspectItem}
        onQuickVerifyText={(claimText) => {
          setQuickInput(claimText)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />

      <SystemTelemetryBar
        health={dash.health}
        stats={dash.stats.data}
        onRefreshAll={() => {
          void dash.refreshAll()
        }}
      />

      <AnalysisPreviewDialog
        item={inspectItem}
        onClose={() => setInspectItem(null)}
        onVerifyInToolkit={(text) => {
          setQuickInput(text)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
    </div>
  )
}
