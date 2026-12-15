import type {
  AnalyzeRequestPayload,
  AnalyzeResponse,
  ChatRequestPayload,
  ChatResponse,
  FactCheckInputType,
  FactCheckRequestPayload,
  FactCheckResponse,
  KnowledgeSearchResponse,
  MultiSourceCheckPayload,
  MultiSourceCheckResponse,
} from '@/types'
import { fileToBase64, looksLikeUrl, validateUploadFile } from '@/utilities'
import { apiClient, createUploadRequestConfig } from './apiClient'
import { ENDPOINTS } from './endpoints'

export interface UploadAnalyzeOptions {
  input?: string
  source?: string
  refresh?: boolean
  onUploadProgress?: (percent: number) => void
}

export interface UploadFactCheckOptions {
  prompt?: string
  type?: FactCheckInputType
  useBase64Json?: boolean
  onUploadProgress?: (percent: number) => void
}

export async function analyzeClaim(
  payload: AnalyzeRequestPayload
): Promise<AnalyzeResponse> {
  const rawInput = (
    payload.url ||
    payload.input ||
    payload.text ||
    payload.claim ||
    ''
  ).trim()

  const resolvedType =
    payload.type || (rawInput && looksLikeUrl(rawInput) ? 'URL' : 'TEXT')

  const { data } = await apiClient.post<AnalyzeResponse>(ENDPOINTS.API.ANALYZE, {
    ...payload,
    type: resolvedType,
    ...(payload.input === undefined && resolvedType !== 'URL' && rawInput
      ? { input: rawInput }
      : {}),
    ...(resolvedType === 'URL' && !payload.url && rawInput ? { url: rawInput } : {}),
  })
  return data
}

export async function analyzeDocumentMultipart(
  file: File,
  options: UploadAnalyzeOptions = {}
): Promise<AnalyzeResponse> {
  const validation = validateUploadFile(file, ['document'])
  if (!validation.valid) {
    throw new Error(validation.error || 'Unsupported document format.')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', 'DOCUMENT')
  if (options.input?.trim()) {
    formData.append('input', options.input.trim())
  }
  if (options.source) {
    formData.append('source', options.source)
  }
  if (options.refresh) {
    formData.append('refresh', '1')
  }

  const { data } = await apiClient.post<AnalyzeResponse>(
    ENDPOINTS.API.ANALYZE,
    formData,
    createUploadRequestConfig(options.onUploadProgress)
  )
  return data
}

export async function verifyWithFactcheckApi(
  payload: FactCheckRequestPayload
): Promise<FactCheckResponse> {
  const { data } = await apiClient.post<FactCheckResponse>(
    ENDPOINTS.API.FACTCHECK,
    payload
  )
  return data
}

export async function verifyMediaWithFactcheckApi(
  file: File,
  options: UploadFactCheckOptions = {}
): Promise<FactCheckResponse> {
  const validation = validateUploadFile(file, ['document', 'image', 'audio'])
  if (!validation.valid) {
    throw new Error(validation.error || 'Unsupported media format.')
  }

  const inferredType: FactCheckInputType =
    options.type ||
    (validation.category === 'image'
      ? 'IMAGE'
      : validation.category === 'audio'
        ? 'AUDIO'
        : 'DOCUMENT_UPLOAD')

  if (options.useBase64Json && validation.category !== 'document') {
    const encoded = await fileToBase64(file)
    return verifyWithFactcheckApi({
      input: options.prompt?.trim() || `[Uploaded ${validation.category}: ${file.name}]`,
      type: inferredType,
      image_data: encoded.base64,
      mime_type: encoded.mimeType,
    })
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', inferredType)
  if (options.prompt?.trim()) {
    formData.append('input', options.prompt.trim())
  }

  const { data } = await apiClient.post<FactCheckResponse>(
    ENDPOINTS.API.FACTCHECK,
    formData,
    createUploadRequestConfig(options.onUploadProgress)
  )
  return data
}

export async function sendChatMessage(
  payload: ChatRequestPayload
): Promise<ChatResponse> {
  const { data } = await apiClient.post<ChatResponse>(ENDPOINTS.API.CHAT, payload)
  return data
}

export async function checkMultiSource(
  payload: MultiSourceCheckPayload
): Promise<MultiSourceCheckResponse> {
  const { data } = await apiClient.post<MultiSourceCheckResponse>(
    ENDPOINTS.API.MULTI_SOURCE_CHECK,
    payload
  )
  return data
}

export async function searchKnowledge(
  query: string
): Promise<KnowledgeSearchResponse> {
  const { data } = await apiClient.get<KnowledgeSearchResponse>(
    ENDPOINTS.API.KNOWLEDGE_SEARCH,
    { params: { q: query.trim() } }
  )
  return data
}
