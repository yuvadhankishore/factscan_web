import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ToastItem, ToastPayload } from '@/types'
import { ToastContext } from './toast.context'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((handle) => window.clearTimeout(handle))
      timers.clear()
    }
  }, [])

  const dismissToast = useCallback((id: string) => {
    const existing = timersRef.current.get(id)
    if (existing !== undefined) {
      window.clearTimeout(existing)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    ({ title, description, variant = 'info', durationMs = 4200 }: ToastPayload): string => {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

      const next: ToastItem = { id, title, description, variant, durationMs }
      setToasts((prev) => [next, ...prev].slice(0, 4))

      if (durationMs > 0) {
        const handle = window.setTimeout(() => dismissToast(id), durationMs)
        timersRef.current.set(id, handle)
      }
      return id
    },
    [dismissToast]
  )

  const clearToasts = useCallback(() => {
    timersRef.current.forEach((handle) => window.clearTimeout(handle))
    timersRef.current.clear()
    setToasts([])
  }, [])

  const value = useMemo(
    () => ({ toasts, showToast, dismissToast, clearToasts }),
    [toasts, showToast, dismissToast, clearToasts]
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}
