import { lazy, Suspense } from 'react'
import { FactCheckResultSkeleton } from '@/components/ui/Skeleton'
import { useAuth } from '@/hooks'

const MemberDashboard = lazy(() =>
  import('@/components/dashboard/MemberDashboard').then((m) => ({
    default: m.MemberDashboard,
  }))
)
const GuestDashboard = lazy(() =>
  import('@/components/dashboard/GuestDashboard').then((m) => ({
    default: m.GuestDashboard,
  }))
)

export function DashboardPage() {
  const { role } = useAuth()

  return (
    <Suspense fallback={<FactCheckResultSkeleton />}>
      {role === 'authenticated' ? <MemberDashboard /> : <GuestDashboard />}
    </Suspense>
  )
}
