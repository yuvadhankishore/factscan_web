import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, ConfirmDialog, type ButtonSize, type ButtonVariant } from '@/components/ui'
import { useAuth } from '@/hooks'

export interface LogoutButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  label?: string
  compact?: boolean
  redirectTo?: string
  confirmBeforeLogout?: boolean
  onAfterLogout?: () => void
  className?: string
}

export function LogoutButton({
  variant = 'outline',
  size = 'sm',
  label = 'Sign Out',
  compact = false,
  redirectTo = '/auth',
  confirmBeforeLogout = true,
  onAfterLogout,
  className,
}: LogoutButtonProps) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const performLogout = async () => {
    setIsLoggingOut(true)
    try {
      await signOut()
      setConfirmOpen(false)
      onAfterLogout?.()
      navigate(redirectTo, { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={compact ? 'icon' : size}
        isLoading={isLoggingOut && !confirmBeforeLogout}
        onClick={() => {
          if (confirmBeforeLogout) {
            setConfirmOpen(true)
          } else {
            void performLogout()
          }
        }}
        leftIcon={compact ? undefined : <LogOut className="h-3.5 w-3.5" />}
        aria-label={label}
        title={label}
        className={className}
      >
        {compact ? <LogOut className="h-4 w-4" /> : label}
      </Button>

      {confirmBeforeLogout && (
        <ConfirmDialog
          open={confirmOpen}
          onClose={() => {
            if (!isLoggingOut) setConfirmOpen(false)
          }}
          onConfirm={() => {
            void performLogout()
          }}
          title="Sign out of FactScan AI?"
          message="Your active session will end on this browser. Your verified history and bookmarks remain safely stored in your MySQL account."
          confirmLabel="Sign Out"
          cancelLabel="Stay Signed In"
          danger
          isLoading={isLoggingOut}
        />
      )}
    </>
  )
}
