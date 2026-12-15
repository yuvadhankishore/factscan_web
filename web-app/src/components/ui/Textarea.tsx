import { useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/utilities'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
  showCharCount?: boolean
}

export function Textarea({
  label,
  hint,
  error,
  showCharCount = false,
  value,
  maxLength,
  id,
  className,
  rows = 4,
  ...props
}: TextareaProps) {
  const autoId = useId()
  const textareaId = id ?? autoId
  const length = typeof value === 'string' ? value.length : 0

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-xs font-semibold tracking-wide"
          style={{ color: 'var(--fs-text-secondary)' }}
        >
          {label}
        </label>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        className={cn(
          'w-full resize-y rounded-xl border p-3.5 text-sm leading-relaxed outline-none transition duration-150 focus:ring-2 placeholder:opacity-60',
          className
        )}
        style={{
          backgroundColor: 'var(--fs-input-bg)',
          borderColor: error ? 'var(--fs-fake)' : 'var(--fs-border)',
          color: 'var(--fs-text-primary)',
          ['--tw-ring-color' as string]: error
            ? 'rgba(239, 68, 68, 0.25)'
            : 'var(--fs-primary-soft)',
        }}
        {...props}
      />

      <div className="flex items-center justify-between gap-2 text-xs">
        <div>
          {error ? (
            <span className="font-medium" style={{ color: 'var(--fs-fake)' }}>
              {error}
            </span>
          ) : hint ? (
            <span style={{ color: 'var(--fs-text-tertiary)' }}>{hint}</span>
          ) : null}
        </div>
        {showCharCount && (
          <span className="tabular-nums" style={{ color: 'var(--fs-text-tertiary)' }}>
            {length}
            {maxLength ? ` / ${maxLength}` : ' chars'}
          </span>
        )}
      </div>
    </div>
  )
}
