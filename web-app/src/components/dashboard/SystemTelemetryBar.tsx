import { Activity, Database, RefreshCw, Server } from 'lucide-react'
import { Badge, Button, Card, Skeleton } from '@/components/ui'
import type { BackendHealthState } from '@/hooks'
import type { StatsResponse } from '@/types'

export function SystemTelemetryBar({
  health,
  stats,
  onRefreshAll,
}: {
  health: BackendHealthState
  stats: StatsResponse | null
  onRefreshAll: () => void
}) {
  const isOnline = Boolean(health.data?.success && !health.error)

  return (
    <Card noPadding className="px-4 py-3.5 sm:px-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {health.isLoading ? (
            <Skeleton className="h-5 w-64" />
          ) : (
            <>
              <Badge tone={isOnline ? 'real' : 'fake'}>
                <Activity className="h-3 w-3" />
                {isOnline ? health.data?.status || 'ONLINE' : 'OFFLINE'}
              </Badge>
              <span
                className="inline-flex items-center gap-1.5"
                style={{ color: 'var(--fs-text-secondary)' }}
              >
                <Database className="h-3.5 w-3.5" />
                MySQL: {health.data?.dbConnected ? 'Connected' : 'Unavailable'}
              </span>
              <span
                className="tabular-nums inline-flex items-center gap-1.5"
                style={{ color: 'var(--fs-text-secondary)' }}
              >
                <Server className="h-3.5 w-3.5" />
                Latency: {health.data?.latencyMs ?? '--'} ms · Cache:{' '}
                {health.data?.cacheFileCount ?? 0} files ({health.data?.cacheSizeKb ?? 0} KB)
              </span>
              {stats?.globalStats && (
                <span className="tabular-nums" style={{ color: 'var(--fs-text-tertiary)' }}>
                  Global corpus: {stats.globalStats.totalClaimsAnalyzed} claims ({stats.globalStats.todayScans} today)
                </span>
              )}
            </>
          )}
        </div>

        <Button
          size="sm"
          variant="secondary"
          isLoading={health.isLoading}
          onClick={onRefreshAll}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
        >
          Refresh Workspace
        </Button>
      </div>
    </Card>
  )
}
