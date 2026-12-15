import type { ReactNode } from 'react'

export interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border px-6 py-12 text-center"
      style={{
        backgroundColor: 'var(--fs-card)',
        borderColor: 'var(--fs-border)',
      }}
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{
          backgroundColor: 'var(--fs-primary-soft)',
          color: 'var(--fs-primary)',
        }}
      >
        {icon}
      </div>
      <h3 className="mt-4 text-base font-bold" style={{ color: 'var(--fs-text-primary)' }}>
        {title}
      </h3>
      <p
        className="mt-1.5 max-w-md text-xs leading-relaxed"
        style={{ color: 'var(--fs-text-tertiary)' }}
      >
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
