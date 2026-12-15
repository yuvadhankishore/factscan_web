import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utilities'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-12 px-5 text-sm rounded-xl gap-2.5',
  icon: 'h-9 w-9 p-0 rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className,
  disabled,
  children,
  style,
  type = 'button',
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isLoading)

  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'shadow-sm hover:brightness-105 active:translate-y-px',
    secondary: 'border hover:brightness-95 active:translate-y-px',
    outline:
      'border bg-transparent hover:bg-[var(--fs-surface-muted)] hover:border-[var(--fs-border-strong)] active:translate-y-px',
    ghost: 'bg-transparent hover:bg-[var(--fs-surface-muted)] active:translate-y-px',
    danger: 'border hover:brightness-105 active:translate-y-px',
  }

  const inlineStyle = (() => {
    if (variant === 'primary') {
      return {
        backgroundColor: 'var(--fs-primary)',
        color: 'var(--fs-on-primary)',
        ...style,
      }
    }
    if (variant === 'secondary') {
      return {
        backgroundColor: 'var(--fs-surface-muted)',
        borderColor: 'var(--fs-border)',
        color: 'var(--fs-text-primary)',
        ...style,
      }
    }
    if (variant === 'outline') {
      return {
        borderColor: 'var(--fs-border-strong)',
        color: 'var(--fs-text-primary)',
        ...style,
      }
    }
    if (variant === 'danger') {
      return {
        backgroundColor: 'var(--fs-fake)',
        borderColor: 'var(--fs-fake)',
        color: '#ffffff',
        ...style,
      }
    }
    return {
      color: 'var(--fs-text-secondary)',
      ...style,
    }
  })()

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55',
        SIZE_CLASSES[size],
        variantClasses[variant],
        fullWidth && 'w-full',
        className
      )}
      style={{
        outlineColor: 'var(--fs-primary)',
        ...inlineStyle,
      }}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && rightIcon}
    </button>
  )
}
