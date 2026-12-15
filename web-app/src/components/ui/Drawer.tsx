import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/utilities'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  side?: 'left' | 'right'
  children: ReactNode
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'right',
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={cn(
          'fs-animate-drawer relative z-10 flex h-full w-full max-w-md flex-col border',
          side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r'
        )}
        style={{
          backgroundColor: 'var(--fs-surface)',
          borderColor: 'var(--fs-border)',
          boxShadow: 'var(--fs-shadow-lg)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--fs-border)' }}
        >
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--fs-text-primary)' }}>
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="cursor-pointer rounded-lg p-1.5 transition hover:bg-[var(--fs-surface-muted)]"
            style={{ color: 'var(--fs-text-tertiary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  )
}
