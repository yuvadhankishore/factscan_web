import type { ReactNode } from 'react'
import { Navigate, Outlet, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks'
import { AuthRequiredGatePage } from '@/pages/AuthRequiredGatePage'
import type { UserRole } from '@/types'
import { sanitizeRedirectPath } from '@/utilities'

export function GuestOnlyRoute() {
  const { isAuthenticated } = useAuth()
  const [searchParams] = useSearchParams()

  if (isAuthenticated) {
    const target = sanitizeRedirectPath(searchParams.get('redirect'), '/dashboard')
    return <Navigate to={target} replace />
  }
  return <Outlet />
}

export function AccountRequiredRoute({
  featureName,
  allowedRoles = ['authenticated'],
  children,
}: {
  featureName: string
  allowedRoles?: readonly UserRole[]
  children: ReactNode
}) {
  const { role } = useAuth()
  if (!allowedRoles.includes(role)) {
    return <AuthRequiredGatePage featureName={featureName} />
  }
  return <>{children}</>
}
