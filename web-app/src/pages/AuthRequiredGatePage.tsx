import { Lock, LogIn, ShieldCheck, UserPlus } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export function AuthRequiredGatePage({ featureName }: { featureName: string }) {
  const { pathname, search } = useLocation()
  const redirectTarget = encodeURIComponent(`${pathname}${search}`)

  return (
    <div className="mx-auto max-w-lg py-10">
      <Card>
        <div className="flex flex-col items-center text-center">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--fs-primary-soft)',
              color: 'var(--fs-primary)',
            }}
          >
            <Lock className="h-5 w-5" />
          </div>

          <h2 className="mt-4 text-lg font-bold">
            Account Sign-In Required for {featureName}
          </h2>
          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: 'var(--fs-text-secondary)' }}
          >
            Guest visitors can run instant URL, document, and claim checks in the workspace. Signed-in FactScan accounts unlock persistent {featureName.toLowerCase()} backed by MySQL.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to={`/auth?mode=login&redirect=${redirectTarget}`}>
              <Button leftIcon={<LogIn className="h-4 w-4" />}>Sign In</Button>
            </Link>
            <Link to={`/auth?mode=signup&redirect=${redirectTarget}`}>
              <Button variant="secondary" leftIcon={<UserPlus className="h-4 w-4" />}>
                Create Account
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline" leftIcon={<ShieldCheck className="h-4 w-4" />}>
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
