import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/utilities'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  leftIcon?: ReactNode
  rightAdornment?: ReactNode
  showPasswordToggle?: boolean
}

export function Input({
  label,
  hint,
  error,
  leftIcon,
  rightAdornment,
  showPasswordToggle = false,
  type = 'text',
  id,
  className,
  ...props
}: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const [revealed, setRevealed] = useState(false)
  const resolvedType =
    showPasswordToggle && type === 'password' ? (revealed ? 'text' : 'password') : type

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold tracking-wide"
          style={{ color: 'var(--fs-text-secondary)' }}
        >
          {label}
        </label>
      )}

      <div
        className={cn(
          'flex h-11 items-center gap-2 rounded-xl border px-3.5 transition duration-150 focus-within:ring-2',
          className
        )}
        style={{
          backgroundColor: 'var(--fs-input-bg)',
          borderColor: error ? 'var(--fs-fake)' : 'var(--fs-border)',
          boxShadow: 'none',
          ['--tw-ring-color' as string]: error
            ? 'rgba(239, 68, 68, 0.25)'
            : 'var(--fs-primary-soft)',
        }}
      >
        {leftIcon && (
          <span className="shrink-0" style={{ color: 'var(--fs-text-tertiary)' }}>
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:opacity-60 disabled:cursor-not-allowed"
          style={{ color: 'var(--fs-text-primary)' }}
          {...props}
        />

        {showPasswordToggle && type === 'password' && (
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="shrink-0 cursor-pointer rounded-md p-1 transition hover:opacity-80"
            style={{ color: 'var(--fs-text-tertiary)' }}
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}

        {rightAdornment && <span className="shrink-0">{rightAdornment}</span>}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-xs font-medium" style={{ color: 'var(--fs-fake)' }}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}
