import { env } from './env'

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 // 10 MB

export const SUPPORTED_DOCUMENT_EXTENSIONS = ['pdf', 'docx', 'txt', 'md', 'csv'] as const
export const SUPPORTED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'] as const
export const SUPPORTED_AUDIO_EXTENSIONS = ['mp3', 'wav', 'm4a', 'aac', 'ogg'] as const

export type UploadFileCategory = 'document' | 'image' | 'audio'

export interface UploadValidationResult {
  valid: boolean
  category: UploadFileCategory | 'unknown'
  extension: string
  error?: string
}

/**
 * Validates file type and size before posting multipart payloads to PHP endpoints.
 */
export function validateUploadFile(
  file: File,
  allowedCategories: UploadFileCategory[] = ['document', 'image']
): UploadValidationResult {
  const parts = file.name.toLowerCase().split('.')
  const extension = parts.length > 1 ? parts[parts.length - 1] : ''

  let category: UploadFileCategory | 'unknown' = 'unknown'
  if ((SUPPORTED_DOCUMENT_EXTENSIONS as readonly string[]).includes(extension)) {
    category = 'document'
  } else if ((SUPPORTED_IMAGE_EXTENSIONS as readonly string[]).includes(extension)) {
    category = 'image'
  } else if ((SUPPORTED_AUDIO_EXTENSIONS as readonly string[]).includes(extension)) {
    category = 'audio'
  }

  if (category === 'unknown' || !allowedCategories.includes(category)) {
    return {
      valid: false,
      category,
      extension,
      error: `Unsupported file type ".${extension || 'unknown'}". Allowed formats: ${allowedCategories
        .map((c) => {
          if (c === 'document') return SUPPORTED_DOCUMENT_EXTENSIONS.join(', ').toUpperCase()
          if (c === 'image') return SUPPORTED_IMAGE_EXTENSIONS.join(', ').toUpperCase()
          return SUPPORTED_AUDIO_EXTENSIONS.join(', ').toUpperCase()
        })
        .join(' / ')}.`,
    }
  }

  if (file.size <= 0) {
    return {
      valid: false,
      category,
      extension,
      error: 'Selected file is empty.',
    }
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      category,
      extension,
      error: 'File exceeds the 10 MB upload limit.',
    }
  }

  return {
    valid: true,
    category,
    extension,
  }
}

/**
 * Encodes a browser File object into base64 payload + MIME type for multimodal factcheck calls.
 */
export function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read selected file.'))
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : ''
      const commaIdx = raw.indexOf(',')
      const base64 = commaIdx >= 0 ? raw.slice(commaIdx + 1) : raw
      resolve({
        base64,
        mimeType: file.type || 'application/octet-stream',
      })
    }
    reader.readAsDataURL(file)
  })
}

/**
 * Validates and resolves backend/external image or favicon URLs safely for browser rendering.
 */
export function resolveSafeImageUrl(
  rawUrl?: string | null,
  backendBase: string = env.phpBackendUrl
): string | null {
  if (!rawUrl) return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  // Reject unsafe schemes such as javascript: or vbscript:
  if (/^(javascript|vbscript):/i.test(trimmed)) {
    return null
  }

  if (trimmed.startsWith('data:image/')) {
    return trimmed
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      return parsed.href
    } catch {
      return null
    }
  }

  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`
  }

  // Relative backend asset path
  const normalizedBase = backendBase.replace(/\/+$/, '')
  const normalizedPath = trimmed.replace(/^\/+/, '')
  return `${normalizedBase}/${normalizedPath}`
}

/**
 * Generates clean 1-2 character fallback initials for publisher avatars when iconUrl fails to load.
 */
export function getPublisherMonogram(name?: string | null): string {
  const clean = (name ?? '').trim()
  if (!clean) return 'FS'
  const words = clean.split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return clean.slice(0, 2).toUpperCase()
}

/**
 * Derives a clean /favicon.ico URL from a publisher site URL when iconUrl is omitted.
 */
export function deriveSiteFaviconUrl(siteUrl?: string | null): string | null {
  if (!siteUrl) return null
  const safe = resolveSafeImageUrl(siteUrl)
  if (!safe) return null
  try {
    const parsed = new URL(safe)
    return `${parsed.origin}/favicon.ico`
  } catch {
    return null
  }
}
