import { BarChart3, PieChart, Sparkles } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  SegmentedTabs,
  Skeleton,
  SkeletonText,
} from '@/components/ui'
import type { AnalysisPeriod } from '@/hooks'
import type { CategoryExposureItem, PersonalAnalysisDay } from '@/types'
import { SectionErrorBanner } from './DashboardSectionState'

export function VerdictDistributionChart({
  title,
  description,
  total,
  realCount,
  fakeCount,
  uncertainCount = 0,
  isLoading,
  error,
  onRetry,
}: {
  title: string
  description: string
  total: number
  realCount: number
  fakeCount: number
  uncertainCount?: number
  isLoading: boolean
  error: string | null
  onRetry?: () => void
}) {
  const safeTotal = Math.max(0, total)
  const radius = 46
  const strokeWidth = 13
  const circumference = 2 * Math.PI * radius

  const realFrac = safeTotal > 0 ? realCount / safeTotal : 0
  const fakeFrac = safeTotal > 0 ? fakeCount / safeTotal : 0
  const uncertainFrac = safeTotal > 0 ? uncertainCount / safeTotal : 0

  const realDash = realFrac * circumference
  const fakeDash = fakeFrac * circumference
  const uncertainDash = uncertainFrac * circumference

  const realPct = safeTotal > 0 ? Math.round((realCount / safeTotal) * 100) : 0
  const fakePct = safeTotal > 0 ? Math.round((fakeCount / safeTotal) * 100) : 0
  const uncertainPct =
    safeTotal > 0 ? Math.round((uncertainCount / safeTotal) * 100) : 0

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <PieChart className="h-4 w-4 shrink-0" style={{ color: 'var(--fs-primary)' }} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Skeleton className="h-28 w-28 rounded-full" />
            <div className="flex-1 space-y-2">
              <SkeletonText lines={3} />
            </div>
          </div>
        ) : error ? (
          <SectionErrorBanner message={error} onRetry={onRetry} />
        ) : safeTotal === 0 ? (
          <EmptyState
            icon={<PieChart className="h-5 w-5" />}
            title="No distribution yet"
            description="Analyze claims or URLs to populate your verdict breakdown chart."
          />
        ) : (
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative flex h-[126px] w-[126px] shrink-0 items-center justify-center">
              <svg width={126} height={126} className="-rotate-90 transform">
                <circle
                  cx={63}
                  cy={63}
                  r={radius}
                  fill="none"
                  stroke="var(--fs-border)"
                  strokeWidth={strokeWidth}
                />
                {realDash > 0 && (
                  <circle
                    cx={63}
                    cy={63}
                    r={radius}
                    fill="none"
                    stroke="var(--fs-real)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${realDash} ${circumference}`}
                    strokeDashoffset={0}
                  />
                )}
                {fakeDash > 0 && (
                  <circle
                    cx={63}
                    cy={63}
                    r={radius}
                    fill="none"
                    stroke="var(--fs-fake)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${fakeDash} ${circumference}`}
                    strokeDashoffset={-realDash}
                  />
                )}
                {uncertainDash > 0 && (
                  <circle
                    cx={63}
                    cy={63}
                    r={radius}
                    fill="none"
                    stroke="var(--fs-warn)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${uncertainDash} ${circumference}`}
                    strokeDashoffset={-(realDash + fakeDash)}
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="tabular-nums text-2xl font-extrabold">{safeTotal}</span>
                <span
                  className="text-[10px] font-bold tracking-wider uppercase"
                  style={{ color: 'var(--fs-text-tertiary)' }}
                >
                  Total
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--fs-real)' }}
                    />
                    Verified Real
                  </span>
                  <span className="tabular-nums">
                    {realCount} ({realPct}%)
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--fs-surface-muted)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${realPct}%`, backgroundColor: 'var(--fs-real)' }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--fs-fake)' }}
                    />
                    Flagged Fake
                  </span>
                  <span className="tabular-nums">
                    {fakeCount} ({fakePct}%)
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--fs-surface-muted)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${fakePct}%`, backgroundColor: 'var(--fs-fake)' }}
                  />
                </div>
              </div>

              {uncertainCount > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: 'var(--fs-warn)' }}
                      />
                      Uncertain / Misleading
                    </span>
                    <span className="tabular-nums">
                      {uncertainCount} ({uncertainPct}%)
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--fs-surface-muted)' }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${uncertainPct}%`,
                        backgroundColor: 'var(--fs-warn)',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function ActivityTrendChart({
  days,
  period,
  periodLabel,
  periodTotal,
  insight,
  tip,
  onPeriodChange,
  isLoading,
  error,
  onRetry,
}: {
  days: PersonalAnalysisDay[]
  period: AnalysisPeriod
  periodLabel?: string
  periodTotal?: number
  insight?: string
  tip?: string
  onPeriodChange: (next: AnalysisPeriod) => void
  isLoading: boolean
  error: string | null
  onRetry?: () => void
}) {
  const maxCount = Math.max(1, ...days.map((d) => d.count))

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Verification Activity</CardTitle>
            <CardDescription>
              {periodLabel
                ? `${periodLabel} · ${periodTotal ?? 0} total checks`
                : 'Daily claim verification cadence'}
            </CardDescription>
          </div>
          <SegmentedTabs<AnalysisPeriod>
            value={period}
            onChange={onPeriodChange}
            options={[
              { value: 'week', label: '7 Days' },
              { value: 'month', label: '30 Days' },
            ]}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-36 w-full rounded-xl" />
            <SkeletonText lines={2} />
          </div>
        ) : error ? (
          <SectionErrorBanner message={error} onRetry={onRetry} />
        ) : days.length === 0 ? (
          <EmptyState
            icon={<BarChart3 className="h-5 w-5" />}
            title="No recent timeline activity"
            description="Verified checks run on web or Android appear on your daily timeline."
          />
        ) : (
          <>
            <div className="flex h-36 items-end gap-1.5 pt-4 sm:gap-2">
              {days.map((d) => {
                const pct =
                  d.count > 0
                    ? Math.max(14, Math.round((d.count / maxCount) * 100))
                    : 6
                return (
                  <div
                    key={d.date || d.day}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    title={`${d.day} (${d.date}): ${d.count} checks`}
                  >
                    <span
                      className="tabular-nums text-[10px] font-bold"
                      style={{
                        color: d.isToday
                          ? 'var(--fs-primary)'
                          : 'var(--fs-text-tertiary)',
                      }}
                    >
                      {d.count}
                    </span>
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        className="w-full max-w-[26px] rounded-t-md transition-all duration-300"
                        style={{
                          height: `${pct}%`,
                          backgroundColor: d.isToday
                            ? 'var(--fs-primary)'
                            : d.count > 0
                              ? 'var(--fs-secondary)'
                              : 'var(--fs-surface-muted)',
                          opacity: d.count > 0 ? 1 : 0.7,
                        }}
                      />
                    </div>
                    <span
                      className="truncate text-[10px] font-semibold"
                      style={{
                        color: d.isToday
                          ? 'var(--fs-primary)'
                          : 'var(--fs-text-tertiary)',
                      }}
                    >
                      {d.day}
                    </span>
                  </div>
                )
              })}
            </div>

            {(insight || tip) && (
              <div
                className="space-y-1.5 rounded-xl border p-3 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--fs-surface-muted)',
                  borderColor: 'var(--fs-border)',
                  color: 'var(--fs-text-secondary)',
                }}
              >
                {insight && (
                  <p className="flex items-start gap-2">
                    <Sparkles
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: 'var(--fs-primary)' }}
                    />
                    <span>{insight}</span>
                  </p>
                )}
                {tip && (
                  <p style={{ color: 'var(--fs-text-tertiary)' }}>
                    <strong style={{ color: 'var(--fs-text-primary)' }}>Tip:</strong> {tip}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

export function CategoryBreakdownBars({
  title,
  description,
  items,
  isLoading,
  error,
  onRetry,
}: {
  title: string
  description: string
  items: CategoryExposureItem[]
  isLoading: boolean
  error: string | null
  onRetry?: () => void
}) {
  const maxVal = Math.max(1, ...items.map((item) => item.count))

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <BarChart3 className="h-4 w-4 shrink-0" style={{ color: 'var(--fs-primary)' }} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <SkeletonText lines={4} />
        ) : error ? (
          <SectionErrorBanner message={error} onRetry={onRetry} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<BarChart3 className="h-5 w-5" />}
            title="No topic data available"
            description="Topic distribution populates automatically from verified stories and radar alerts."
          />
        ) : (
          <div className="space-y-3">
            {items.slice(0, 6).map((item) => {
              const widthPct = Math.max(8, Math.round((item.count / maxVal) * 100))
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span style={{ color: 'var(--fs-text-primary)' }}>
                      {item.category}
                    </span>
                    <span
                      className="tabular-nums"
                      style={{ color: 'var(--fs-text-secondary)' }}
                    >
                      {item.count}
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--fs-surface-muted)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: 'var(--fs-primary)',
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
  )
}
