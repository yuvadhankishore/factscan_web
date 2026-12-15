export function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStoredJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
}

export function removeStoredItem(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore storage errors
  }
}
