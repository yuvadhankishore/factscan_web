import type {
  DomainBatchCheckResponse,
  DomainCheckResponse,
  DomainWatchlistMutationPayload,
  DomainWatchlistMutationResponse,
  DomainWatchlistResponse,
  FeedbackPayload,
  FeedbackResponse,
  RadarPreferencesResponse,
} from '@/types'
import { apiClient } from './apiClient'
import { ENDPOINTS } from './endpoints'

export async function getDomainWatchlist(): Promise<DomainWatchlistResponse> {
  const { data } = await apiClient.get<DomainWatchlistResponse>(
    ENDPOINTS.API.DOMAIN_WATCHLIST
  )
  return data
}

export async function checkDomainStatus(domain: string): Promise<DomainCheckResponse> {
  const { data } = await apiClient.get<DomainCheckResponse>(
    ENDPOINTS.API.DOMAIN_WATCHLIST,
    { params: { check: domain } }
  )
  return data
}

export async function batchCheckDomains(
  domains: string[]
): Promise<DomainBatchCheckResponse> {
  const { data } = await apiClient.get<DomainBatchCheckResponse>(
    ENDPOINTS.API.DOMAIN_WATCHLIST,
    { params: { batch: domains.join(',') } }
  )
  return data
}

export async function mutateDomainWatchlist(
  payload: DomainWatchlistMutationPayload
): Promise<DomainWatchlistMutationResponse> {
  const { data } = await apiClient.post<DomainWatchlistMutationResponse>(
    ENDPOINTS.API.DOMAIN_WATCHLIST,
    payload
  )
  return data
}

export async function getRadarPreferences(): Promise<RadarPreferencesResponse> {
  const { data } = await apiClient.get<RadarPreferencesResponse>(
    ENDPOINTS.API.RADAR_PREFERENCES
  )
  return data
}

export async function saveRadarPreferences(
  topics: string[]
): Promise<RadarPreferencesResponse> {
  const { data } = await apiClient.post<RadarPreferencesResponse>(
    ENDPOINTS.API.RADAR_PREFERENCES,
    { topics }
  )
  return data
}

export async function submitFeedback(
  payload: FeedbackPayload
): Promise<FeedbackResponse> {
  const { data } = await apiClient.post<FeedbackResponse>(
    ENDPOINTS.API.FEEDBACK,
    payload
  )
  return data
}
