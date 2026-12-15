import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'
import type { ApiError } from '@/types'
import { env } from '../utilities/env'
import { ENDPOINTS } from './endpoints'

type UnauthorizedHandler = (error: ApiError) => void

const USER_SESSION_STORAGE_KEY = 'factscan_user_session'

function readStoredSessionUserId(): number | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(USER_SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { id?: unknown } | null
    if (!parsed || typeof parsed !== 'object') return null
    const id = Number(parsed.id)
    return Number.isInteger(id) && id > 0 ? id : null
  } catch {
    return null
  }
}

let currentUserId: number | null = readStoredSessionUserId()
let unauthorizedHandler: UnauthorizedHandler | null = null
let unauthorizedDispatched = false

/**
 * Endpoints whose PHP CORS headers do NOT declare `X-User-Id` in
 * `Access-Control-Allow-Headers` or are public credential-entry routes.
 */
const SKIP_USER_ID_HEADER_PATHS: readonly string[] = [
  ENDPOINTS.AUTH.LOGIN,
  ENDPOINTS.AUTH.SIGNUP,
  ENDPOINTS.API.HOAX_RADAR,
  ENDPOINTS.API.VIRAL_CLUSTERS,
  ENDPOINTS.API.ENGINE_HEALTH,
  ENDPOINTS.API.CLEAR_CACHE,
  ENDPOINTS.API.CHECK_KEY_STATUS,
  ENDPOINTS.API.KNOWLEDGE_SEARCH,
]

const AUTH_CREDENTIAL_ENDPOINTS: readonly string[] = [
  ENDPOINTS.AUTH.LOGIN,
  ENDPOINTS.AUTH.SIGNUP,
]

function isSameOriginUrl(baseUrl: string): boolean {
  if (!baseUrl || baseUrl.startsWith('/')) {
    return true
  }
  if (typeof window === 'undefined') {
    return false
  }
  try {
    return new URL(baseUrl, window.location.origin).origin === window.location.origin
  } catch {
    return false
  }
}

function matchesEndpoint(url: string | undefined, targets: readonly string[]): boolean {
  if (!url) return false
  const cleanUrl = url.split('?')[0].replace(/^\/+/, '')
  return targets.some((target) => cleanUrl === target || cleanUrl.endsWith(`/${target}`))
}

export function setApiUserId(userId: number | null): void {
  const validId = userId !== null && userId > 0 ? userId : null
  currentUserId = validId
  if (validId !== null) {
    unauthorizedDispatched = false
  }
}

export function getApiUserId(): number | null {
  return currentUserId
}

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): () => void {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null
    }
  }
}

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    'message' in value &&
    'isNetworkError' in value
  )
}

export function normalizeApiError(error: unknown, endpoint?: string): ApiError {
  if (isApiError(error)) {
    return error
  }

  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ message?: string; error?: string }>
    const status = axiosErr.response?.status ?? 0
    const isTimeout =
      axiosErr.code === 'ECONNABORTED' ||
      axiosErr.code === 'ETIMEDOUT' ||
      /timeout/i.test(axiosErr.message)
    const isNetworkError = !axiosErr.response && !isTimeout
    const isUnauthorized = status === 401

    const serverMsg = axiosErr.response?.data?.message || axiosErr.response?.data?.error
    let message = serverMsg

    if (!message) {
      if (isTimeout) {
        message = 'Verification request timed out. Please try again.'
      } else if (isNetworkError) {
        message =
          'Unable to reach FactScan AI backend. Ensure XAMPP Apache is running and proxy settings match.'
      } else if (status >= 500) {
        message = 'Server error occurred while communicating with FactScan AI backend.'
      } else {
        message = axiosErr.message || 'Unexpected API error occurred.'
      }
    }

    return {
      status,
      message,
      isNetworkError,
      isTimeout,
      isUnauthorized,
      code: axiosErr.code,
      endpoint: endpoint || axiosErr.config?.url,
    }
  }

  return {
    status: 0,
    message: error instanceof Error ? error.message : 'Unexpected error occurred.',
    isNetworkError: false,
    isTimeout: false,
    isUnauthorized: false,
    endpoint,
  }
}

const sameOriginBackend = isSameOriginUrl(env.apiBaseUrl)

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  // Credentials (PHPSESSID cookies) are enabled on same-origin Vite proxy or same-host builds.
  // Cross-origin calls against `Access-Control-Allow-Origin: *` must omit credentials per browser CORS spec.
  withCredentials: sameOriginBackend,
  headers: {
    Accept: 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  config.withCredentials = sameOriginBackend

  const effectiveUserId = currentUserId ?? readStoredSessionUserId()

  if (
    effectiveUserId !== null &&
    !matchesEndpoint(config.url, SKIP_USER_ID_HEADER_PATHS)
  ) {
    config.headers.set('X-User-Id', String(effectiveUserId))
  }

  // Let browser assign `multipart/form-data; boundary=...` automatically for FormData uploads.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.delete('Content-Type')
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const reqUrl = axios.isAxiosError(error) ? error.config?.url : undefined
    const normalized = normalizeApiError(error, reqUrl)

    if (
      normalized.isUnauthorized &&
      !matchesEndpoint(reqUrl, AUTH_CREDENTIAL_ENDPOINTS) &&
      !unauthorizedDispatched &&
      unauthorizedHandler
    ) {
      unauthorizedDispatched = true
      unauthorizedHandler(normalized)
    }

    return Promise.reject(normalized)
  }
)

export function createUploadRequestConfig(
  onUploadProgress?: (percent: number) => void
): AxiosRequestConfig {
  return {
    timeout: Math.max(env.apiTimeoutMs, 60000),
    onUploadProgress: onUploadProgress
      ? (evt) => {
          const total = evt.total ?? 0
          if (total > 0) {
            onUploadProgress(Math.min(100, Math.round((evt.loaded / total) * 100)))
          }
        }
      : undefined,
  }
}
