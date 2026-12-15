import type {
  ApiMessageResponse,
  ExportHistoryJsonResponse,
  HistoryListResponse,
  HistoryQueryParams,
  SaveArticleResponse,
  SavedListResponse,
} from '@/types'
import { apiClient, getApiUserId } from './apiClient'
import { ENDPOINTS } from './endpoints'

export async function getHistory(
  params: HistoryQueryParams = {}
): Promise<HistoryListResponse> {
  const { data } = await apiClient.get<HistoryListResponse>(ENDPOINTS.API.HISTORY, {
    params,
  })
  return data
}

export async function deleteHistoryItem(id: number): Promise<ApiMessageResponse> {
  const userId = getApiUserId()
  const { data } = await apiClient.delete<ApiMessageResponse>(ENDPOINTS.API.HISTORY, {
    params: { id, ...(userId ? { user_id: userId } : {}) },
  })
  return data
}

export async function clearAllHistory(): Promise<ApiMessageResponse> {
  const { data } = await apiClient.delete<ApiMessageResponse>(ENDPOINTS.API.HISTORY, {
    params: { action: 'clear_all' },
  })
  return data
}

export async function getSavedArticles(): Promise<SavedListResponse> {
  const { data } = await apiClient.get<SavedListResponse>(ENDPOINTS.API.SAVED)
  return data
}

export async function saveArticle(verificationId: number): Promise<SaveArticleResponse> {
  const { data } = await apiClient.post<SaveArticleResponse>(ENDPOINTS.API.SAVED, {
    verification_id: verificationId,
  })
  return data
}

export async function removeSavedArticle(
  idOrVerificationId: number
): Promise<ApiMessageResponse> {
  const userId = getApiUserId()
  const { data } = await apiClient.delete<ApiMessageResponse>(ENDPOINTS.API.SAVED, {
    params: { verification_id: idOrVerificationId, ...(userId ? { user_id: userId } : {}) },
  })
  return data
}

export async function exportHistoryJson(): Promise<ExportHistoryJsonResponse> {
  const { data } = await apiClient.get<ExportHistoryJsonResponse>(
    ENDPOINTS.API.EXPORT_HISTORY,
    { params: { format: 'json' } }
  )
  return data
}

export async function exportHistoryCsvBlob(): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(ENDPOINTS.API.EXPORT_HISTORY, {
    params: { format: 'csv' },
    responseType: 'blob',
  })
  return data
}
