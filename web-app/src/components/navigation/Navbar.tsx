import { Bell, Menu, Palette, Search } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { LogoutButton } from '@/components/auth/LogoutButton'
import { BackendStatusPill } from '@/components/BackendStatusPill'
import { BrandMark } from '@/components/BrandMark'
import { Badge, Button } from '@/components/ui'
import { useAuth } from '@/hooks'
import { NAV_GROUPS } from './navConfig'

export interface NavbarProps {
  onOpenMobileMenu: () => void
  onOpenThemeDrawer: () => void
  onOpenAlertsDrawer: () => void
}

export function Navbar({
  onOpenMobileMenu,
  onOpenThemeDrawer,
  onOpenAlertsDrawer,
}: NavbarProps) {
  const { pathname } = useLocation()
  const { isAuthenticated, user } = useAuth()

  const activeNav = NAV_GROUPS.flatMap((g) => g.items).find((item) =>
    pathname.startsWith(item.to)
  )

  return (
    <header
      className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6"
      style={{
        backgroundColor: 'var(--fs-surface)',
        borderColor: 'var(--fs-border)',
      }}
    >
      {/* Left: Mobile Drawer Button + Brand/Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border p-2 md:hidden"
          style={{
            backgroundColor: 'var(--fs-surface-muted)',
            borderColor: 'var(--fs-border)',
            color: 'var(--fs-text-primary)',
          }}
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="md:hidden">
          <BrandMark compact />
        </div>

        <div className="hidden min-w-0 md:block">
          <p
            className="text-[10px] font-bold tracking-[0.08em] uppercase"
            style={{ color: 'var(--fs-text-tertiary)' }}
          >
            FactScan Workspace
          </p>
          <h1
            className="truncate text-sm font-bold tracking-tight"
            style={{ color: 'var(--fs-text-primary)' }}
          >
            {activeNav?.label ?? 'Verification Engine'}
          </h1>
        </div>
      </div>

      {/* Center: Quick Verify Jump Pill (Desktop) */}
      <Link
        to="/verify/url"
        className="fs-surface-hover hidden max-w-md flex-1 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs lg:flex"
        style={{
          backgroundColor: 'var(--fs-input-bg)',
          borderColor: 'var(--fs-border)',
          color: 'var(--fs-text-tertiary)',
        }}
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">
          Verify claim, paste article, or inspect www. link...
        </span>
        <kbd
          className="ml-auto rounded border px-1.5 py-0.5 text-[10px] font-semibold"
          style={{
            borderColor: 'var(--fs-border)',
            color: 'var(--fs-text-secondary)',
          }}
        >
          URL / Claim
        </kbd>
      </Link>

      {/* Right: Engine Status, Radar Bell, Theme Drawer, Role & Session Controls */}
      <div className="flex items-center gap-2">
        <div className="hidden sm:block">
          <BackendStatusPill />
        </div>

        <Button
          variant="secondary"
          size="icon"
          onClick={onOpenAlertsDrawer}
          aria-label="Open Live Hoax Radar alerts"
          title="Live Hoax Radar Alerts"
          className="relative"
        >
          <Bell className="h-4 w-4" />
          <span
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--fs-fake)' }}
          />
        </Button>

        <Button
          variant="secondary"
          size="icon"
          onClick={onOpenThemeDrawer}
          aria-label="Customize theme and accent palette"
          title="Appearance & Accent Palette"
        >
          <Palette className="h-4 w-4" />
        </Button>

        {!isAuthenticated || !user ? (
          <div className="flex items-center gap-2">
            <span className="hidden xl:inline-flex">
              <Badge tone="neutral">Guest</Badge>
            </span>
            <Link to="/auth" className="hidden sm:inline-flex">
              <Button size="sm">Sign In</Button>
            </Link>
          </div>
        ) : (
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              to="/profile"
              className="fs-surface-hover inline-flex items-center gap-2 rounded-xl border py-1 pr-2.5 pl-1 text-xs font-bold"
              style={{
                backgroundColor: 'var(--fs-surface-muted)',
                borderColor: 'var(--fs-border)',
                color: 'var(--fs-text-primary)',
              }}
              title="Open Profile & Account Security"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-extrabold"
                style={{
                  backgroundColor: 'var(--fs-primary)',
                  color: 'var(--fs-on-primary)',
                }}
              >
                {user.fullname.slice(0, 2).toUpperCase() || 'FS'}
              </span>
              <span className="hidden max-w-[110px] truncate xl:inline">
                {user.fullname.split(' ')[0]}
              </span>
            </Link>
            <LogoutButton compact variant="secondary" label="Sign out" />
          </div>
        )}
      </div>
    </header>
  )
}
