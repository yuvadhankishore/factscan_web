import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth, useBackendHealth, useToast } from '@/hooks'
import {
  getAppStats,
  getHistory,
  getHoaxRadar,
  getPersonalAnalysis,
  getTrendingClaims,
  getViralClusters,
  isApiError,
  removeSavedArticle,
  saveArticle,
} from '@/services'
import type {
  HistoryItem,
  HoaxRadarAlert,
  PersonalAnalysisResponse,
  StatsResponse,
  TrendingClaim,
  ViralCluster,
} from '@/types'

export type AnalysisPeriod = 'week' | 'month'

interface AsyncSlice<T> {
  data: T
  isLoading: boolean
  error: string | null
}

function getErrMessage(err: unknown, fallback: string): string {
  if (isApiError(err)) return err.message
  return err instanceof Error ? err.message : fallback
}

export function useDashboardData() {
  const { isAuthenticated, user } = useAuth()
  const { showToast } = useToast()
  const health = useBackendHealth()

  const [period, setPeriod] = useState<AnalysisPeriod>('week')
  const [radarCategory, setRadarCategory] = useState<string>('All')
  const [togglingBookmarkId, setTogglingBookmarkId] = useState<number | null>(null)
  const radarSeqRef = useRef(0)
  const paSeqRef = useRef(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const [stats, setStats] = useState<AsyncSlice<StatsResponse | null>>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [trending, setTrending] = useState<AsyncSlice<TrendingClaim[]>>({
    data: [],
    isLoading: true,
    error: null,
  })
  const [radar, setRadar] = useState<AsyncSlice<HoaxRadarAlert[]>>({
    data: [],
    isLoading: true,
    error: null,
  })
  const [clusters, setClusters] = useState<AsyncSlice<ViralCluster[]>>({
    data: [],
    isLoading: true,
    error: null,
  })
  const [personalAnalysis, setPersonalAnalysis] = useState<
    AsyncSlice<PersonalAnalysisResponse | null>
  >({
    data: null,
    isLoading: false,
    error: null,
  })
  const [recentHistory, setRecentHistory] = useState<AsyncSlice<HistoryItem[]>>({
    data: [],
    isLoading: false,
    error: null,
  })

  const loadStats = useCallback(async () => {
    setStats((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const res = await getAppStats()
      setStats({ data: res, isLoading: false, error: null })
    } catch (err) {
      setStats({
        data: null,
        isLoading: false,
        error: getErrMessage(err, 'Failed to load workspace statistics.'),
      })
    }
  }, [])

  const loadTrending = useCallback(async () => {
    setTrending((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const res = await getTrendingClaims()
      setTrending({ data: res.trending ?? [], isLoading: false, error: null })
    } catch (err) {
      setTrending({
        data: [],
        isLoading: false,
        error: getErrMessage(err, 'Failed to load trending debunks.'),
      })
    }
  }, [])

  const loadRadar = useCallback(async (category: string) => {
    const seq = ++radarSeqRef.current
    setRadar((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const res = await getHoaxRadar({ category, limit: 8 })
      if (!mountedRef.current || seq !== radarSeqRef.current) return
      setRadar({ data: res.alerts ?? [], isLoading: false, error: null })
    } catch (err) {
      if (!mountedRef.current || seq !== radarSeqRef.current) return
      setRadar({
        data: [],
        isLoading: false,
        error: getErrMessage(err, 'Failed to load Live Hoax Radar alerts.'),
      })
    }
  }, [])

  const loadClusters = useCallback(async () => {
    setClusters((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const res = await getViralClusters(6)
      setClusters({ data: res.clusters ?? [], isLoading: false, error: null })
    } catch (err) {
      setClusters({
        data: [],
        isLoading: false,
        error: getErrMessage(err, 'Failed to load viral hoax clusters.'),
      })
    }
  }, [])

  const loadPersonalAnalysis = useCallback(
    async (targetPeriod: AnalysisPeriod, refresh = false) => {
      if (!isAuthenticated) return
      const seq = ++paSeqRef.current
      setPersonalAnalysis((prev) => ({ ...prev, isLoading: true, error: null }))
      try {
        const res = await getPersonalAnalysis(targetPeriod, refresh)
        if (!mountedRef.current || seq !== paSeqRef.current) return
        setPersonalAnalysis({ data: res, isLoading: false, error: null })
      } catch (err) {
        if (!mountedRef.current || seq !== paSeqRef.current) return
        setPersonalAnalysis({
          data: null,
          isLoading: false,
          error: getErrMessage(err, 'Failed to load personal analytics.'),
        })
      }
    },
    [isAuthenticated]
  )

  const loadRecentHistory = useCallback(async () => {
    if (!isAuthenticated) return
    setRecentHistory((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const res = await getHistory({ page: 1, limit: 8 })
      setRecentHistory({ data: res.history ?? [], isLoading: false, error: null })
    } catch (err) {
      setRecentHistory({
        data: [],
        isLoading: false,
        error: getErrMessage(err, 'Failed to load your verification history.'),
      })
    }
  }, [isAuthenticated])

  // Initial load for shared public streams (depends on user.id to refresh userStats too)
  const userIdKey = user?.id ?? 0

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadStats()
      void loadTrending()
      void loadClusters()
    })
    return () => {
      active = false
    }
  }, [userIdKey, loadStats, loadTrending, loadClusters])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadRadar(radarCategory)
    })
    return () => {
      active = false
    }
  }, [radarCategory, loadRadar])

  useEffect(() => {
    if (!isAuthenticated || userIdKey <= 0) {
      return
    }
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadPersonalAnalysis(period)
    })
    return () => {
      active = false
    }
  }, [isAuthenticated, userIdKey, period, loadPersonalAnalysis])

  useEffect(() => {
    if (!isAuthenticated || userIdKey <= 0) {
      return
    }
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadRecentHistory()
    })
    return () => {
      active = false
    }
  }, [isAuthenticated, userIdKey, loadRecentHistory])

  // Quietly keep Web dashboard & activity synced with mobile searches when tab is active or focused
  useEffect(() => {
    if (!isAuthenticated || userIdKey <= 0) {
      return
    }
    const quietSync = () => {
      if (document.visibilityState !== 'visible') return
      void getPersonalAnalysis(period, true)
        .then((res) => {
          if (mountedRef.current) {
            setPersonalAnalysis({ data: res, isLoading: false, error: null })
          }
        })
        .catch(() => {})
      void getHistory({ page: 1, limit: 8 })
        .then((res) => {
          if (mountedRef.current) {
            setRecentHistory({ data: res.history ?? [], isLoading: false, error: null })
          }
        })
        .catch(() => {})
    }

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        quietSync()
      }
    }

    window.addEventListener('focus', onVisibilityOrFocus)
    document.addEventListener('visibilitychange', onVisibilityOrFocus)
    const intervalId = window.setInterval(quietSync, 8000)

    return () => {
      window.removeEventListener('focus', onVisibilityOrFocus)
      document.removeEventListener('visibilitychange', onVisibilityOrFocus)
      window.clearInterval(intervalId)
    }
  }, [isAuthenticated, userIdKey, period])

  const refreshAll = useCallback(async () => {
    await Promise.all([
      health.refresh(),
      loadStats(),
      loadTrending(),
      loadRadar(radarCategory),
      loadClusters(),
      ...(isAuthenticated
        ? [loadPersonalAnalysis(period, true), loadRecentHistory()]
        : []),
    ])
  }, [
    health,
    loadStats,
    loadTrending,
    loadRadar,
    radarCategory,
    loadClusters,
    isAuthenticated,
    loadPersonalAnalysis,
    period,
    loadRecentHistory,
  ])

  const toggleSaveHistoryItem = useCallback(
    async (item: HistoryItem) => {
      if (!isAuthenticated) return
      setTogglingBookmarkId(item.id)
      try {
        if (item.isSaved) {
          await removeSavedArticle(item.id)
          setRecentHistory((prev) => ({
            ...prev,
            data: prev.data.map((row) =>
              row.id === item.id ? { ...row, isSaved: false } : row
            ),
          }))
          showToast({
            variant: 'info',
            title: 'Bookmark removed',
            description: 'Article removed from your saved workspace.',
          })
        } else {
          await saveArticle(item.id)
          setRecentHistory((prev) => ({
            ...prev,
            data: prev.data.map((row) =>
              row.id === item.id ? { ...row, isSaved: true } : row
            ),
          }))
          showToast({
            variant: 'success',
            title: 'Article bookmarked',
            description: 'Saved to your persistent fact-check bookmarks.',
          })
        }
        void Promise.all([loadStats(), loadPersonalAnalysis(period, true)])
      } catch (err) {
        showToast({
          variant: 'error',
          title: 'Bookmark update failed',
          description: getErrMessage(err, 'Unable to update bookmark.'),
        })
      } finally {
        setTogglingBookmarkId(null)
      }
    },
    [isAuthenticated, loadPersonalAnalysis, loadStats, period, showToast]
  )

  return {
    health,
    stats,
    trending,
    radar,
    clusters,
    personalAnalysis: isAuthenticated
      ? personalAnalysis
      : { data: null, isLoading: false, error: null },
    recentHistory: isAuthenticated
      ? recentHistory
      : { data: [], isLoading: false, error: null },
    period,
    setPeriod,
    radarCategory,
    setRadarCategory,
    togglingBookmarkId,
    toggleSaveHistoryItem,
    refreshAll,
    retryStats: loadStats,
    retryTrending: loadTrending,
    retryRadar: () => loadRadar(radarCategory),
    retryClusters: loadClusters,
    retryPersonalAnalysis: () => loadPersonalAnalysis(period, true),
    retryHistory: loadRecentHistory,
  }
}
