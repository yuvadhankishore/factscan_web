import type { HTMLAttributes } from 'react'
import { cn } from '@/utilities'

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn('fs-shimmer rounded-lg', className)}
      {...props}
    />
  )
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: lines }).map((_, idx) => (
        <Skeleton
          key={idx}
          className={cn('h-3.5', idx === lines - 1 ? 'w-3/5' : 'w-full')}
        />
      ))}
    </div>
  )
}

export function FactCheckResultSkeleton() {
  return (
    <div
      className="space-y-4 rounded-2xl border p-6"
      style={{
        backgroundColor: 'var(--fs-card)',
        borderColor: 'var(--fs-border)',
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-5 w-44 rounded-full" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <Skeleton className="h-6 w-5/6" />
      <Skeleton className="h-6 w-2/3" />
      <div className="grid gap-4 pt-2 sm:grid-cols-3">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      <SkeletonText lines={3} />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      className="overflow-hidden rounded-2xl border p-4"
      style={{
        backgroundColor: 'var(--fs-card)',
        borderColor: 'var(--fs-border)',
      }}
    >
      <div className="space-y-3">
        <Skeleton className="h-9 w-full rounded-xl" />
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="grid grid-cols-4 gap-3 py-1">
            <Skeleton className="col-span-2 h-4" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4" />
          </div>
        ))}
      </div>
    </div>
  )
}
