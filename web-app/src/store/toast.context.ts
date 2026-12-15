import { createContext } from 'react'
import type { ToastItem, ToastPayload } from '@/types'

export interface ToastContextValue {
  toasts: ToastItem[]
  showToast: (payload: ToastPayload) => string
  dismissToast: (id: string) => void
  clearToasts: () => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
