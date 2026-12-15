import type { ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, Skeleton } from '@/components/ui'

export interface StatKpiCardProps {
  label: string
  value: string | number
  subtext?: string
  icon: ReactNode
  tone?: 'primary' | 'real' | 'fake' | 'warn' | 'neutral'
  isLoading?: boolean
  to?: string
}

const TONE_VARS: Record<
  NonNullable<StatKpiCardProps['tone']>,
  { bg: string; color: string }
> = {
  primary: { bg: 'var(--fs-primary-soft)', color: 'var(--fs-primary)' },
  real: { bg: 'var(--fs-real-soft)', color: 'var(--fs-real)' },
  fake: { bg: 'var(--fs-fake-soft)', color: 'var(--fs-fake)' },
  warn: { bg: 'var(--fs-warn-soft)', color: 'var(--fs-warn)' },
  neutral: { bg: 'var(--fs-surface-muted)', color: 'var(--fs-text-secondary)' },
}

export function StatKpiCard({
  label,
  value,
  subtext,
  icon,
  tone = 'primary',
  isLoading = false,
  to,
}: StatKpiCardProps) {
  const palette = TONE_VARS[tone]

  const body = (
    <Card
      variant={to ? 'interactive' : 'default'}
      className="h-full"
    >
      {isLoading ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-8 w-8 rounded-xl" />
          </div>
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-3 w-32" />
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-xs font-semibold"
              style={{ color: 'var(--fs-text-tertiary)' }}
            >
              {label}
            </span>
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: palette.bg, color: palette.color }}
            >
              {icon}
            </span>
          </div>
          <p
            className="tabular-nums text-2xl font-extrabold tracking-tight"
            style={{ color: 'var(--fs-text-primary)' }}
          >
            {value}
          </p>
          {subtext && (
            <p className="text-xs" style={{ color: 'var(--fs-text-secondary)' }}>
              {subtext}
            </p>
          )}
        </div>
      )}
    </Card>
  )

  return to ? (
    <Link to={to} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  )
}

export function SectionErrorBanner({
  title = 'Unable to load section',
  message,
  onRetry,
}: {
  title?: string
  message: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
      style={{
        backgroundColor: 'var(--fs-fake-soft)',
        borderColor: 'var(--fs-fake-border)',
        color: 'var(--fs-fake-text)',
      }}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="text-xs font-bold">{title}</p>
          <p className="mt-0.5 text-xs opacity-90">{message}</p>
        </div>
      </div>

      {onRetry && (
        <Button
          size="sm"
          variant="secondary"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
        >
          Retry
        </Button>
      )}
    </div>
  )
}
