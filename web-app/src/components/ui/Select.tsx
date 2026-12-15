import { useId, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utilities'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
  error?: string
}

export function Select({
  label,
  options,
  error,
  id,
  className,
  ...props
}: SelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold tracking-wide"
          style={{ color: 'var(--fs-text-secondary)' }}
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          id={selectId}
          aria-invalid={Boolean(error)}
          className={cn(
            'h-11 w-full cursor-pointer appearance-none rounded-xl border pr-9 pl-3.5 text-sm font-medium outline-none transition focus:ring-2',
            className
          )}
          style={{
            backgroundColor: 'var(--fs-input-bg)',
            borderColor: error ? 'var(--fs-fake)' : 'var(--fs-border)',
            color: 'var(--fs-text-primary)',
            ['--tw-ring-color' as string]: 'var(--fs-primary-soft)',
          }}
          {...props}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              style={{
                backgroundColor: 'var(--fs-surface)',
                color: 'var(--fs-text-primary)',
              }}
            >
              {opt.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2"
          style={{ color: 'var(--fs-text-tertiary)' }}
        />
      </div>

      {error && (
        <p className="text-xs font-medium" style={{ color: 'var(--fs-fake)' }}>
          {error}
        </p>
      )}
    </div>
  )
}
