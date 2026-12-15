import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react'
import { useToast } from '@/hooks'
import type { ToastVariant } from '@/types'

const VARIANT_META: Record<
  ToastVariant,
  { icon: typeof Info; accent: string; soft: string }
> = {
  success: {
    icon: CheckCircle2,
    accent: 'var(--fs-real)',
    soft: 'var(--fs-real-soft)',
  },
  error: {
    icon: ShieldAlert,
    accent: 'var(--fs-fake)',
    soft: 'var(--fs-fake-soft)',
  },
  warning: {
    icon: AlertTriangle,
    accent: 'var(--fs-warn)',
    soft: 'var(--fs-warn-soft)',
  },
  info: {
    icon: Info,
    accent: 'var(--fs-info)',
    soft: 'var(--fs-info-soft)',
  },
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast()

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col gap-2.5 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-full sm:max-w-sm"
    >
      {toasts.map((toast) => {
        const meta = VARIANT_META[toast.variant]
        const Icon = meta.icon
        return (
          <div
            key={toast.id}
            role="status"
            className="fs-animate-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5"
            style={{
              backgroundColor: 'var(--fs-surface)',
              borderColor: 'var(--fs-border)',
              borderLeftWidth: '3px',
              borderLeftColor: meta.accent,
              boxShadow: 'var(--fs-shadow-md)',
            }}
          >
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: meta.soft, color: meta.accent }}
            >
              <Icon className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold" style={{ color: 'var(--fs-text-primary)' }}>
                {toast.title}
              </p>
              {toast.description && (
                <p
                  className="mt-0.5 text-xs leading-relaxed"
                  style={{ color: 'var(--fs-text-secondary)' }}
                >
                  {toast.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-md p-1 transition hover:bg-[var(--fs-surface-muted)]"
              style={{ color: 'var(--fs-text-tertiary)' }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
