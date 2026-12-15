import type { HTMLAttributes } from 'react'
import { cn } from '@/utilities'

export type CardVariant = 'default' | 'muted' | 'interactive'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  noPadding?: boolean
}

export function Card({
  variant = 'default',
  noPadding = false,
  className,
  style,
  children,
  ...props
}: CardProps) {
  const bg =
    variant === 'muted' ? 'var(--fs-surface-muted)' : 'var(--fs-card)'

  return (
    <div
      className={cn(
        'rounded-2xl border transition duration-150',
        !noPadding && 'p-5 sm:p-6',
        variant === 'interactive' &&
          'fs-surface-hover cursor-pointer hover:-translate-y-0.5',
        className
      )}
      style={{
        backgroundColor: bg,
        borderColor: 'var(--fs-border)',
        boxShadow: 'var(--fs-shadow-sm)',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mb-4 flex items-start justify-between gap-3', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('text-base font-bold tracking-tight', className)}
      style={{ color: 'var(--fs-text-primary)' }}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('mt-1 text-xs leading-relaxed', className)}
      style={{ color: 'var(--fs-text-tertiary)' }}
      {...props}
    >
      {children}
    </p>
  )
}

export function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('space-y-3', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4',
        className
      )}
      style={{ borderColor: 'var(--fs-border)' }}
      {...props}
    >
      {children}
    </div>
  )
}
