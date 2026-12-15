import { Activity, RefreshCw, WifiOff } from 'lucide-react'
import { useBackendHealth } from '@/hooks'

export function BackendStatusPill() {
  const { data, isLoading, error, refresh } = useBackendHealth()
  const isOnline = Boolean(data?.success && data.dbConnected)

  return (
    <button
      type="button"
      onClick={() => void refresh()}
      title="Click to re-check PHP & MySQL backend status"
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-90"
      style={{
        backgroundColor: 'var(--fs-card)',
        borderColor: 'var(--fs-border)',
        color: 'var(--fs-text-primary)',
      }}
    >
      {isLoading ? (
        <RefreshCw className="h-3.5 w-3.5 animate-spin text-sky-400" />
      ) : isOnline ? (
        <Activity className="h-3.5 w-3.5 text-emerald-400" />
      ) : (
        <WifiOff className="h-3.5 w-3.5 text-amber-400" />
      )}
      <span>
        {isLoading
          ? 'Checking Backend...'
          : isOnline
            ? `Backend Online · ${data?.latencyMs ?? 0}ms`
            : error
              ? 'Backend Offline'
              : 'DB Offline'}
      </span>
    </button>
  )
}
