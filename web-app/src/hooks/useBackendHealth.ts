import { useCallback, useEffect, useState } from 'react'
import { fetchEngineHealth } from '@/services'
import type { EngineHealthResponse } from '@/types'

export interface BackendHealthState {
  data: EngineHealthResponse | null
  isLoading: boolean
  error: string | null
  refresh: () => Promise<void>
}

interface SharedHealthSnapshot {
  data: EngineHealthResponse | null
  isLoading: boolean
  error: string | null
  fetchedAt: number
}

const HEALTH_CACHE_TTL_MS = 15_000

let snapshot: SharedHealthSnapshot = {
  data: null,
  isLoading: true,
  error: null,
  fetchedAt: 0,
}

let inFlightPromise: Promise<void> | null = null
const listeners = new Set<(next: SharedHealthSnapshot) => void>()

function emitSnapshot(next: SharedHealthSnapshot) {
  snapshot = next
  listeners.forEach((listener) => listener(snapshot))
}

function getErrorMessage(err: unknown): string {
  return typeof err === 'object' && err !== null && 'message' in err
    ? String((err as { message: unknown }).message)
    : 'Unable to connect to PHP backend'
}

async function runHealthRequest(force = false): Promise<void> {
  const now = Date.now()
  if (
    !force &&
    snapshot.data &&
    now - snapshot.fetchedAt < HEALTH_CACHE_TTL_MS
  ) {
    if (snapshot.isLoading) {
      emitSnapshot({ ...snapshot, isLoading: false })
    }
    return
  }

  if (inFlightPromise) {
    return inFlightPromise
  }

  emitSnapshot({
    ...snapshot,
    isLoading: true,
    error: null,
  })

  inFlightPromise = fetchEngineHealth()
    .then((res) => {
      emitSnapshot({
        data: res,
        isLoading: false,
        error: null,
        fetchedAt: Date.now(),
      })
    })
    .catch((err) => {
      emitSnapshot({
        data: null,
        isLoading: false,
        error: getErrorMessage(err),
        fetchedAt: 0,
      })
    })
    .finally(() => {
      inFlightPromise = null
    })

  return inFlightPromise
}

/**
 * Shared engine-health subscription hook.
 * Deduplicates simultaneous `/api/engine_health.php` requests across Navbar,
 * TelemetryBar, and SettingsPage with a short 15s freshness window.
 */
export function useBackendHealth(): BackendHealthState {
  const [state, setState] = useState<SharedHealthSnapshot>(() => snapshot)

  useEffect(() => {
    listeners.add(setState)
    void runHealthRequest(false)
    return () => {
      listeners.delete(setState)
    }
  }, [])

  const refresh = useCallback(async () => {
    await runHealthRequest(true)
  }, [])

  return {
    data: state.data,
    isLoading: state.isLoading,
    error: state.error,
    refresh,
  }
}
