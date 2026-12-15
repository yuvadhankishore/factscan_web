import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCheck, Radar, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionErrorBanner } from '@/components/dashboard/DashboardSectionState'
import {
  Badge,
  Button,
  EmptyState,
  SegmentedTabs,
  Skeleton,
  VerdictBadge,
} from '@/components/ui'
import { useToast } from '@/hooks'
import { getHoaxRadar, isApiError, markNotificationRead } from '@/services'
import type { HoaxRadarAlert } from '@/types'

const CATEGORIES = ['All', 'Health', 'Finance', 'Politics', 'Tech']
const DRAWER_CACHE_TTL_MS = 25_000
const drawerRadarCache = new Map<string, { alerts: HoaxRadarAlert[]; ts: number }>()

export function HoaxRadarDrawerContent({
  onClose,
}: {
  onClose: () => void
}) {
  const { showToast } = useToast()
  const [category, setCategory] = useState<string>('All')
  const [alerts, setAlerts] = useState<HoaxRadarAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [seenIds, setSeenIds] = useState<number[]>([])
  const reqSeqRef = useRef(0)

  const loadAlerts = useCallback(async (targetCat: string, forceRefresh = false) => {
    const cached = drawerRadarCache.get(targetCat)
    if (!forceRefresh && cached && Date.now() - cached.ts < DRAWER_CACHE_TTL_MS) {
      setAlerts(cached.alerts)
      setError(null)
      setIsLoading(false)
      return
    }

    const seq = ++reqSeqRef.current
    setIsLoading(true)
    setError(null)
    try {
      const res = await getHoaxRadar({
        category: targetCat,
        limit: 12,
        refresh: forceRefresh,
      })
      if (seq !== reqSeqRef.current) return
      const nextAlerts = res.alerts ?? []
      drawerRadarCache.set(targetCat, { alerts: nextAlerts, ts: Date.now() })
      setAlerts(nextAlerts)
    } catch (err) {
      if (seq !== reqSeqRef.current) return
      setError(isApiError(err) ? err.message : 'Unable to reach Live Hoax Radar.')
    } finally {
      if (seq === reqSeqRef.current) {
        setIsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadAlerts(category)
    })
    return () => {
      active = false
    }
  }, [category, loadAlerts])

  const handleMarkSeen = async (alertId: number) => {
    if (seenIds.includes(alertId)) return
    setSeenIds((prev) => [...prev, alertId])
    if (alertId > 0 && alertId < 10000) {
      try {
        await markNotificationRead(alertId)
      } catch {
        // DB update is best-effort for persisted alert IDs
      }
    }
    showToast({
      variant: 'info',
      title: 'Alert acknowledged',
      description: 'Marked as reviewed in this session.',
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedTabs<string>
          value={category}
          onChange={setCategory}
          options={CATEGORIES.map((c) => ({ value: c, label: c }))}
        />
        <Button
          size="sm"
          variant="ghost"
          isLoading={isLoading}
          onClick={() => {
            void loadAlerts(category, true)
          }}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
        >
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <SectionErrorBanner
          message={error}
          onRetry={() => {
            void loadAlerts(category, true)
          }}
        />
      ) : alerts.length === 0 ? (
        <EmptyState
          icon={<Radar className="h-5 w-5" />}
          title="No alerts in this category"
          description="Try selecting 'All' or refreshing live RSS debunk wires."
        />
      ) : (
        <div className="space-y-2.5">
          {alerts.map((alert) => {
            const isSeen = seenIds.includes(alert.id)
            return (
              <div
                key={alert.id}
                className="space-y-2 rounded-xl border p-3.5"
                style={{
                  backgroundColor: 'var(--fs-surface-muted)',
                  borderColor: 'var(--fs-border)',
                  opacity: isSeen ? 0.65 : 1,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <VerdictBadge verdict={alert.verdict} />
                    <Badge tone="neutral">{alert.category}</Badge>
                    {alert.severity && (
                      <Badge
                        tone={
                          alert.severity === 'CRITICAL' || alert.severity === 'HIGH'
                            ? 'fake'
                            : 'warn'
                        }
                      >
                        {alert.severity}
                      </Badge>
                    )}
                  </div>
                  <span className="text-[10px]" style={{ color: 'var(--fs-text-tertiary)' }}>
                    {alert.sourceName}
                  </span>
                </div>

                <p className="text-xs font-bold leading-snug">{alert.title}</p>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                  {alert.summary}
                </p>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Link
                    to={`/copilot?context=${encodeURIComponent(alert.title)}`}
                    onClick={onClose}
                  >
                    <Button size="sm" variant="secondary">
                      Investigate in CoPilot
                    </Button>
                  </Link>
                  {!isSeen && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        void handleMarkSeen(alert.id)
                      }}
                      leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
                    >
                      Acknowledge
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Link to="/hoax-radar" onClick={onClose} className="block pt-1">
        <Button fullWidth>Open Full Hoax Radar Workspace</Button>
      </Link>
    </div>
  )
}
