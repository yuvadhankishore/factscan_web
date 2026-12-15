export const BLOCKED_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'invalid.com',
  'sample.com',
])

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i

export function validateEmail(rawEmail: string): string | null {
  const email = rawEmail.trim()
  if (!email) {
    return 'Email address is required.'
  }
  if (email.length > 255) {
    return 'Email address cannot exceed 255 characters.'
  }
  const atIndex = email.lastIndexOf('@')
  const domain = atIndex >= 0 ? email.slice(atIndex + 1).toLowerCase() : ''
  if (!EMAIL_PATTERN.test(email) || BLOCKED_EMAIL_DOMAINS.has(domain)) {
    return 'Please enter a valid email address (e.g. name@gmail.com).'
  }
  return null
}

export function validateFullName(rawName: string): string | null {
  const name = rawName.trim()
  if (!name) {
    return 'Full name is required.'
  }
  if (name.length < 2) {
    return 'Full name must be at least 2 characters.'
  }
  if (name.length > 100) {
    return 'Full name cannot exceed 100 characters.'
  }
  return null
}

export function validatePassword(
  password: string,
  options: { requireMinLength?: boolean; label?: string } = {}
): string | null {
  const { requireMinLength = true, label = 'Password' } = options
  if (!password) {
    return `${label} is required.`
  }
  if (requireMinLength && password.length < 8) {
    return `${label} must be at least 8 characters.`
  }
  return null
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4
  label: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong'
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password || password.length < 8) {
    return { score: password ? 1 : 0, label: 'Too short' }
  }
  let score = 1
  if (password.length >= 12) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1

  const clamped = Math.min(4, score) as 1 | 2 | 3 | 4
  const labels: Record<1 | 2 | 3 | 4, PasswordStrength['label']> = {
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  }
  return { score: clamped, label: labels[clamped] }
}

export function sanitizeRedirectPath(
  rawRedirect: string | null | undefined,
  fallback = '/dashboard'
): string {
  if (!rawRedirect) return fallback
  const trimmed = rawRedirect.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback
  }
  if (
    trimmed.startsWith('/auth') ||
    trimmed.startsWith('/login') ||
    trimmed.startsWith('/signup') ||
    trimmed.startsWith('/register')
  ) {
    return fallback
  }
  return trimmed
}
