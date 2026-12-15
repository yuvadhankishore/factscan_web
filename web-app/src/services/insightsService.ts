import type { PersonalAnalysisResponse, StatsResponse } from '@/types'
import { apiClient } from './apiClient'
import { ENDPOINTS } from './endpoints'

export async function getPersonalAnalysis(
  period: 'week' | 'month' = 'week',
  refresh = false
): Promise<PersonalAnalysisResponse> {
  const { data } = await apiClient.get<PersonalAnalysisResponse>(
    ENDPOINTS.API.PERSONAL_ANALYSIS,
    {
      params: {
        period,
        ...(refresh ? { refresh: 1 } : {}),
      },
    }
  )
  return data
}

export async function getAppStats(): Promise<StatsResponse> {
  const { data } = await apiClient.get<StatsResponse>(ENDPOINTS.API.STATS)
  return data
}
