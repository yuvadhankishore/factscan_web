export interface ApiError {
  status: number
  message: string
  isNetworkError: boolean
  isTimeout: boolean
  isUnauthorized: boolean
  code?: string
  endpoint?: string
}

export interface ApiMessageResponse {
  success: boolean
  message: string
}

export interface EngineHealthResponse {
  success: boolean
  status: string
  liveWireStatus: string
  dbConnected: boolean
  engineStatus?: string
  cacheFileCount: number
  cacheSizeKb: number
  memoryUsageMb?: number
  latencyMs: number
  timestamp?: string
}

export interface CheckKeyStatusResponse {
  success: boolean
  status: string
  engine: string
  database: string
  timestamp: string
}

export interface ClearCacheResponse {
  success: boolean
  clearedFiles: number
  freedKb: number
  message: string
}
