import type { ReactNode } from 'react'
import { cn } from '@/utilities'

export interface TabOption<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

export interface SegmentedTabsProps<T extends string> {
  options: TabOption<T>[]
  value: T
  onChange: (value: T) => void
  fullWidth?: boolean
  className?: string
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  fullWidth = false,
  className,
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        'max-w-full items-center gap-1 overflow-x-auto rounded-xl border p-1',
        fullWidth ? 'flex w-full' : 'inline-flex',
        className
      )}
      style={{
        backgroundColor: 'var(--fs-surface-muted)',
        borderColor: 'var(--fs-border)',
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-150',
              fullWidth && 'flex-1',
              !active && 'hover:opacity-85'
            )}
            style={
              active
                ? {
                    backgroundColor: 'var(--fs-primary)',
                    color: 'var(--fs-on-primary)',
                    boxShadow: 'var(--fs-shadow-sm)',
                  }
                : {
                    color: 'var(--fs-text-secondary)',
                  }
            }
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}
