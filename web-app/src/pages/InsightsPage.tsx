import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Award,
  BarChart3,
  Bookmark,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import {
  ActivityTrendChart,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CategoryBreakdownBars,
  EmptyState,
  SectionErrorBanner,
  SegmentedTabs,
  Skeleton,
  SkeletonText,
  StatKpiCard,
  VerdictDistributionChart,
} from '@/components'
import type { AnalysisPeriod } from '@/hooks'
import { getPersonalAnalysis, isApiError } from '@/services'
import type { PersonalAnalysisResponse } from '@/types'

export function InsightsPage() {
  const [period, setPeriod] = useState<AnalysisPeriod>('week')
  const [data, setData] = useState<PersonalAnalysisResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const seqRef = useRef(0)

  const loadInsights = useCallback(async (target: AnalysisPeriod, refresh = false) => {
    const seq = ++seqRef.current
    setIsLoading(true)
    setError(null)
    try {
      const res = await getPersonalAnalysis(target, refresh)
      if (seq !== seqRef.current) return
      setData(res)
    } catch (err) {
      if (seq !== seqRef.current) return
      setError(
        isApiError(err) ? err.message : 'Unable to load personal insights analytics.'
      )
    } finally {
      if (seq === seqRef.current) {
        setIsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadInsights(period)
    })
    return () => {
      active = false
    }
  }, [period, loadInsights])

  const summary = data?.summary
  const rank = data?.rankProfile

  return (
    <div className="fs-animate-in space-y-6">
      {/* Header */}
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
              <BarChart3 className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Personal Insights &amp; Media Exposure Report
              </h1>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                Track verification habits, topic exposure trends, recurring suspicious narrative signals, and fact-checker rank badges.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SegmentedTabs<AnalysisPeriod>
              value={period}
              onChange={setPeriod}
              options={[
                { value: 'week', label: '7 Days' },
                { value: 'month', label: '30 Days' },
              ]}
            />
            <Button
              size="sm"
              variant="secondary"
              isLoading={isLoading}
              onClick={() => {
                void loadInsights(period, true)
              }}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        </div>
      </Card>

      {error && (
        <SectionErrorBanner
          message={error}
          onRetry={() => {
            void loadInsights(period, true)
          }}
        />
      )}

      {/* Fact-Checker Rank Banner */}
      <Card>
        {isLoading && !data ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : (
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'var(--fs-primary-soft)',
                  color: 'var(--fs-primary)',
                }}
              >
                <Award className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-wider uppercase" style={{ color: 'var(--fs-primary)' }}>
                  Fact-Checker Rank
                </p>
                <h2 className="text-lg font-extrabold tracking-tight">
                  {rank?.rankTitle || 'Fact Novice'}
                </h2>
                <p className="text-xs" style={{ color: 'var(--fs-text-secondary)' }}>
                  {rank?.totalVerified ?? 0} verified claims · {rank?.hoaxesCaught ?? 0} hoaxes flagged
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(rank?.unlockedBadges ?? []).length === 0 ? (
                <Badge tone="neutral">Verify claims to unlock badges</Badge>
              ) : (
                rank?.unlockedBadges.map((badge) => (
                  <Badge key={badge} tone="accent" icon={<Sparkles className="h-3 w-3" />}>
                    {badge}
                  </Badge>
                ))
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Summary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatKpiCard
          label="Total Analyzed"
          value={summary?.totalAnalyzed ?? 0}
          subtext="Account checks recorded"
          icon={<BarChart3 className="h-4 w-4" />}
          tone="primary"
          isLoading={isLoading && !data}
        />
        <StatKpiCard
          label="Verified Real"
          value={summary?.realCount ?? 0}
          subtext={`${summary?.realPercentage ?? 0}% authentic ratio`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="real"
          isLoading={isLoading && !data}
        />
        <StatKpiCard
          label="Flagged Fake"
          value={summary?.fakeCount ?? 0}
          subtext={`${summary?.fakePercentage ?? 0}% hoax exposure`}
          icon={<ShieldAlert className="h-4 w-4" />}
          tone="fake"
          isLoading={isLoading && !data}
        />
        <StatKpiCard
          label="Saved Bookmarks"
          value={summary?.savedArticlesCount ?? 0}
          subtext="Pinned reports"
          icon={<Bookmark className="h-4 w-4" />}
          tone="warn"
          isLoading={isLoading && !data}
          to="/saved"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ActivityTrendChart
            days={data?.activity.days ?? []}
            period={period}
            periodLabel={data?.activity.periodLabel}
            periodTotal={data?.activity.periodTotal}
            insight={data?.aiHabitInsight}
            tip={data?.literacyTip}
            onPeriodChange={setPeriod}
            isLoading={isLoading}
            error={error}
            onRetry={() => {
              void loadInsights(period, true)
            }}
          />
        </div>
        <div className="lg:col-span-5">
          <VerdictDistributionChart
            title="Exposure Breakdown"
            description="Verified Real vs Flagged Fake vs Uncertain"
            total={summary?.totalAnalyzed ?? 0}
            realCount={summary?.realCount ?? 0}
            fakeCount={summary?.fakeCount ?? 0}
            uncertainCount={summary?.uncertainCount ?? 0}
            isLoading={isLoading && !data}
            error={error}
            onRetry={() => {
              void loadInsights(period, true)
            }}
          />
        </div>
      </div>

      {/* Category Exposure & Suspicious Narrative Patterns */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <CategoryBreakdownBars
            title="Topic & Category Exposure"
            description="Distribution of claims inspected across subject areas"
            items={data?.categoryExposure ?? []}
            isLoading={isLoading && !data}
            error={error}
            onRetry={() => {
              void loadInsights(period, true)
            }}
          />
        </div>

        <div className="lg:col-span-6">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4" style={{ color: 'var(--fs-warn)' }} />
                <div>
                  <CardTitle>Suspicious Narrative Patterns</CardTitle>
                  <CardDescription>
                    Recurring manipulation tropes detected in checked items
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading && !data ? (
                <SkeletonText lines={4} />
              ) : (data?.suspiciousPatterns ?? []).length === 0 ? (
                <EmptyState
                  icon={<ShieldAlert className="h-5 w-5" />}
                  title="No recurring patterns yet"
                  description="As you scan claims, recurring clickbait or conspiracy markers are profiled here."
                />
              ) : (
                <div className="space-y-3">
                  {data?.suspiciousPatterns.map((pat) => {
                    const widthPct = Math.min(100, Math.max(8, Math.round((pat.progress || 0) * 100)))
                    return (
                      <div key={pat.title} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{pat.title}</span>
                          <span style={{ color: 'var(--fs-text-tertiary)' }}>
                            {pat.count} ({pat.label})
                          </span>
                        </div>
                        <div
                          className="h-2 w-full overflow-hidden rounded-full"
                          style={{ backgroundColor: 'var(--fs-surface-muted)' }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: 'var(--fs-warn)',
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
