import { useMemo, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  Eye,
  Globe2,
  Lock,
  LogIn,
  ShieldAlert,
  UserPlus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Button,
  Card,
  DataTable,
  VerdictBadge,
  type TableColumn,
} from '@/components/ui'
import { useDashboardData } from '@/hooks'
import type { CategoryExposureItem, StatsResponse } from '@/types'
import { AnalysisPreviewDialog, type InspectionClaimItem } from './AnalysisPreviewDialog'
import { ClarityQuickCheckCard } from './ClarityQuickCheckCard'
import { CategoryBreakdownBars, VerdictDistributionChart } from './DashboardCharts'
import { SectionErrorBanner, StatKpiCard } from './DashboardSectionState'
import { LiveRadarSection } from './LiveRadarSection'
import { SystemTelemetryBar } from './SystemTelemetryBar'

type RecentPublicRow = StatsResponse['recentVerifications'][number]

export function GuestDashboard() {
  const dash = useDashboardData()
  const [quickInput, setQuickInput] = useState('')
  const [inspectItem, setInspectItem] = useState<InspectionClaimItem | null>(null)

  const globalStats = dash.stats.data?.globalStats
  const recentPublic = dash.stats.data?.recentVerifications ?? []

  // Derive live category counts directly from fetched Hoax Radar dispatches (no dummy counts)
  const liveRadarCategoryBreakdown: CategoryExposureItem[] = useMemo(() => {
    const counts = new Map<string, number>()
    for (const alert of dash.radar.data) {
      const cat = alert.category?.trim() || 'General'
      counts.set(cat, (counts.get(cat) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
  }, [dash.radar.data])

  const recentColumns: TableColumn<RecentPublicRow>[] = [
    {
      key: 'headline',
      header: 'Recent Public Verification',
      sortable: true,
      sortValue: (row) => row.headline.toLowerCase(),
      render: (row) => (
        <div className="max-w-md space-y-0.5">
          <p className="line-clamp-1 font-semibold">{row.headline}</p>
          <p className="text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
            {row.publisher}
          </p>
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
      header: 'Timestamp',
      render: (row) => (
        <span className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
          {row.timestamp}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Inspect',
      align: 'right',
      render: (row) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation()
            setInspectItem({
              headline: row.headline,
              publisher: row.publisher,
              verdict: row.isReal ? 'REAL' : 'FAKE',
              isReal: row.isReal,
              confidence: row.confidence,
              timestamp: row.timestamp,
            })
          }}
          leftIcon={<Eye className="h-3.5 w-3.5" />}
        >
          Inspect
        </Button>
      ),
    },
  ]

  return (
    <div className="fs-animate-in space-y-6">
      <ClarityQuickCheckCard
        roleLabel="Guest Visitor"
        inputDraft={quickInput}
        onInputDraftChange={setQuickInput}
      />

      {/* Role-Specific Guest Account Sync Unlock Banner */}
      <Card>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--fs-primary-soft)',
                color: 'var(--fs-primary)',
              }}
            >
              <Lock className="h-4 w-4" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-bold">
                Guest Workspace Active — Sign in to unlock personal records
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                You can verify unlimited claims, URLs, documents, and live hoax alerts as a guest. Signed-in FactScan accounts unlock saved history, bookmarks, weekly exposure analytics, and personal domain watchlists.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link to="/auth?mode=login">
              <Button size="sm" leftIcon={<LogIn className="h-3.5 w-3.5" />}>
                Sign In
              </Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<UserPlus className="h-3.5 w-3.5" />}
              >
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {dash.stats.error && (
        <SectionErrorBanner
          title="Unable to fetch global verification statistics"
          message={dash.stats.error}
          onRetry={() => {
            void dash.retryStats()
          }}
        />
      )}

      {/* Global Corpus Real KPI Cards (Zero Dummy Numbers) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatKpiCard
          label="Global Claims Analyzed"
          value={globalStats?.totalClaimsAnalyzed ?? 0}
          subtext="Verified MySQL corpus"
          icon={<Globe2 className="h-4 w-4" />}
          tone="primary"
          isLoading={dash.stats.isLoading}
        />
        <StatKpiCard
          label="Verified Real Claims"
          value={globalStats?.realClaimsCount ?? 0}
          subtext={`${globalStats?.realPercentage ?? 0}% of total corpus`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="real"
          isLoading={dash.stats.isLoading}
        />
        <StatKpiCard
          label="Debunked / Fake"
          value={globalStats?.fakeClaimsCount ?? 0}
          subtext={`${globalStats?.fakePercentage ?? 0}% flagged false`}
          icon={<ShieldAlert className="h-4 w-4" />}
          tone="fake"
          isLoading={dash.stats.isLoading}
        />
        <StatKpiCard
          label="Checks Today"
          value={globalStats?.todayScans ?? 0}
          subtext="Recorded across FactScan today"
          icon={<Activity className="h-4 w-4" />}
          tone="warn"
          isLoading={dash.stats.isLoading}
        />
      </div>

      {/* Global Analytics Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <VerdictDistributionChart
            title="Public Corpus Verdict Distribution"
            description="Aggregated ratio of verified authentic vs debunked claims in MySQL"
            total={globalStats?.totalClaimsAnalyzed ?? 0}
            realCount={globalStats?.realClaimsCount ?? 0}
            fakeCount={globalStats?.fakeClaimsCount ?? 0}
            isLoading={dash.stats.isLoading}
            error={dash.stats.error}
            onRetry={() => {
              void dash.retryStats()
            }}
          />
        </div>
        <div className="lg:col-span-6">
          <CategoryBreakdownBars
            title="Active Hoax Radar Categories"
            description="Topic distribution across live misinformation alerts"
            items={liveRadarCategoryBreakdown}
            isLoading={dash.radar.isLoading}
            error={dash.radar.error}
            onRetry={() => {
              void dash.retryRadar()
            }}
          />
        </div>
      </div>

      {/* Recent Public Verifications Table */}
      <div className="space-y-3">
        <div>
          <h2 className="text-base font-bold tracking-tight">
            Latest Verified Claims on Platform
          </h2>
          <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
            Most recent public verification records returned by the platform corpus
          </p>
        </div>

        <DataTable
          data={recentPublic}
          columns={recentColumns}
          getRowKey={(row) => row.id}
          isLoading={dash.stats.isLoading}
          emptyTitle="No recent public verifications found"
          emptyDescription="Run an instant check above or sign in to build personal verification records."
          onRowClick={(row) =>
            setInspectItem({
              headline: row.headline,
              publisher: row.publisher,
              verdict: row.isReal ? 'REAL' : 'FAKE',
              isReal: row.isReal,
              confidence: row.confidence,
              timestamp: row.timestamp,
            })
          }
        />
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
