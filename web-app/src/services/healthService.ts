import type {
  CheckKeyStatusResponse,
  ClearCacheResponse,
  EngineHealthResponse,
} from '@/types'
import { apiClient } from './apiClient'
import { ENDPOINTS } from './endpoints'

export async function fetchEngineHealth(): Promise<EngineHealthResponse> {
  const { data } = await apiClient.get<EngineHealthResponse>(
    ENDPOINTS.API.ENGINE_HEALTH
  )
  return data
}

export async function fetchKeyStatus(): Promise<CheckKeyStatusResponse> {
  const { data } = await apiClient.get<CheckKeyStatusResponse>(
    ENDPOINTS.API.CHECK_KEY_STATUS
  )
  return data
}

export async function clearBackendCache(): Promise<ClearCacheResponse> {
  const { data } = await apiClient.post<ClearCacheResponse>(
    ENDPOINTS.API.CLEAR_CACHE
  )
  return data
}
