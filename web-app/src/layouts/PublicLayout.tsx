import { Link, Outlet } from 'react-router-dom'
import { BrandMark } from '@/components/BrandMark'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/Button'
import { ToastContainer } from '@/components/ui/Toast'

export function PublicLayout() {
  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: 'var(--fs-bg)',
        color: 'var(--fs-text-primary)',
      }}
    >
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: 'var(--fs-surface)',
          borderColor: 'var(--fs-border)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <BrandMark />
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <Link to="/auth">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="sm">Open Workspace</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <ToastContainer />
    </div>
  )
}
