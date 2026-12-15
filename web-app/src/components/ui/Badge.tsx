import type { HTMLAttributes, ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Clock, Radio, ShieldAlert } from 'lucide-react'
import { cn } from '@/utilities'

export type BadgeTone = 'neutral' | 'accent' | 'real' | 'fake' | 'warn' | 'info'
export type VerdictType = 'REAL' | 'FAKE' | 'MISLEADING' | 'UNVERIFIED' | 'UNCERTAIN'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  icon?: ReactNode
}

function getToneStyles(tone: BadgeTone) {
  switch (tone) {
    case 'real':
      return {
        backgroundColor: 'var(--fs-real-soft)',
        borderColor: 'var(--fs-real-border)',
        color: 'var(--fs-real-text)',
      }
    case 'fake':
      return {
        backgroundColor: 'var(--fs-fake-soft)',
        borderColor: 'var(--fs-fake-border)',
        color: 'var(--fs-fake-text)',
      }
    case 'warn':
      return {
        backgroundColor: 'var(--fs-warn-soft)',
        borderColor: 'var(--fs-warn-border)',
        color: 'var(--fs-warn-text)',
      }
    case 'info':
      return {
        backgroundColor: 'var(--fs-info-soft)',
        borderColor: 'var(--fs-info-border)',
        color: 'var(--fs-info-text)',
      }
    case 'accent':
      return {
        backgroundColor: 'var(--fs-primary-soft)',
        borderColor: 'var(--fs-primary)',
        color: 'var(--fs-primary)',
      }
    default:
      return {
        backgroundColor: 'var(--fs-surface-muted)',
        borderColor: 'var(--fs-border)',
        color: 'var(--fs-text-secondary)',
      }
  }
}

export function Badge({
  tone = 'neutral',
  icon,
  className,
  children,
  style,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase',
        className
      )}
      style={{ ...getToneStyles(tone), ...style }}
      {...props}
    >
      {icon}
      {children}
    </span>
  )
}

export function VerdictBadge({
  verdict,
  confidence,
}: {
  verdict: VerdictType | string
  confidence?: number
}) {
  const normalized = verdict.toUpperCase()
  const config: Record<
    string,
    { label: string; tone: BadgeTone; icon: ReactNode }
  > = {
    REAL: {
      label: 'Verified Real',
      tone: 'real',
      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    },
    FAKE: {
      label: 'Flagged Fake',
      tone: 'fake',
      icon: <ShieldAlert className="h-3.5 w-3.5" />,
    },
    MISLEADING: {
      label: 'Misleading',
      tone: 'warn',
      icon: <AlertTriangle className="h-3.5 w-3.5" />,
    },
    UNVERIFIED: {
      label: 'Unverified',
      tone: 'warn',
      icon: <Clock className="h-3.5 w-3.5" />,
    },
    UNCERTAIN: {
      label: 'Uncertain',
      tone: 'warn',
      icon: <Clock className="h-3.5 w-3.5" />,
    },
  }

  const meta = config[normalized] ?? config.UNVERIFIED

  return (
    <Badge tone={meta.tone} icon={meta.icon}>
      <span>{meta.label}</span>
      {typeof confidence === 'number' && (
        <span className="tabular-nums opacity-85">· {confidence}%</span>
      )}
    </Badge>
  )
}

export function FreshnessBadge({ label = 'LIVE 2026' }: { label?: string }) {
  return (
    <Badge tone="info" icon={<Radio className="h-3 w-3" />}>
      {label}
    </Badge>
  )
}
