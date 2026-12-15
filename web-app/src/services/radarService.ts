import type {
  HoaxRadarResponse,
  MarkNotificationReadResponse,
  NotificationsResponse,
  TrendingResponse,
  TrustedSourcesResponse,
  ViralClustersResponse,
} from '@/types'
import { resolveSafeImageUrl } from '@/utilities'
import { apiClient } from './apiClient'
import { ENDPOINTS } from './endpoints'

export interface HoaxRadarQuery {
  category?: string
  topics?: string[]
  limit?: number
  refresh?: boolean
}

export interface TrustedSourcesQuery {
  category?: string
  q?: string
}

export async function getTrendingClaims(): Promise<TrendingResponse> {
  const { data } = await apiClient.get<TrendingResponse>(ENDPOINTS.API.TRENDING)
  return data
}

export async function getHoaxRadar(
  query: HoaxRadarQuery = {}
): Promise<HoaxRadarResponse> {
  const { data } = await apiClient.get<HoaxRadarResponse>(ENDPOINTS.API.HOAX_RADAR, {
    params: {
      ...(query.category ? { category: query.category } : {}),
      ...(query.topics && query.topics.length > 0
        ? { topics: query.topics.join(',') }
        : {}),
      ...(query.limit !== undefined ? { limit: query.limit } : {}),
      ...(query.refresh ? { refresh: 1 } : {}),
    },
  })
  return data
}

export async function getViralClusters(limit = 20): Promise<ViralClustersResponse> {
  const { data } = await apiClient.get<ViralClustersResponse>(
    ENDPOINTS.API.VIRAL_CLUSTERS,
    { params: { limit } }
  )
  return data
}

export async function getNotifications(limit = 20): Promise<NotificationsResponse> {
  const { data } = await apiClient.get<NotificationsResponse>(
    ENDPOINTS.API.NOTIFICATIONS,
    { params: { limit } }
  )
  return data
}

export async function markNotificationRead(
  alertId: number
): Promise<MarkNotificationReadResponse> {
  const { data } = await apiClient.post<MarkNotificationReadResponse>(
    ENDPOINTS.API.NOTIFICATIONS,
    { alert_id: alertId }
  )
  return data
}

export async function getTrustedSources(
  query: TrustedSourcesQuery = {}
): Promise<TrustedSourcesResponse> {
  const { data } = await apiClient.get<TrustedSourcesResponse>(
    ENDPOINTS.API.TRUSTED_SOURCES,
    { params: query }
  )

  return {
    ...data,
    sources: (data.sources ?? []).map((src) => ({
      ...src,
      iconUrl: resolveSafeImageUrl(src.iconUrl),
    })),
  }
}
