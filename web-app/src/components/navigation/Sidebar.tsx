import { Lock, LogIn, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { LogoutButton } from '@/components/auth/LogoutButton'
import { BrandMark } from '@/components/BrandMark'
import { useAuth } from '@/hooks'
import { cn } from '@/utilities'
import { isNavItemAccessible, NAV_GROUPS } from './navConfig'

export interface SidebarProps {
  collapsed: boolean
  onToggleCollapse?: () => void
  onNavigate?: () => void
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  onNavigate,
}: SidebarProps) {
  const { isAuthenticated, user, role } = useAuth()

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r transition-[width] duration-200 ease-out',
        collapsed ? 'w-[76px]' : 'w-64'
      )}
      style={{
        backgroundColor: 'var(--fs-surface)',
        borderColor: 'var(--fs-border)',
      }}
    >
      {/* Top Brand Header */}
      <div
        className="flex h-16 shrink-0 items-center justify-between border-b px-4"
        style={{ borderColor: 'var(--fs-border)' }}
      >
        <Link to="/dashboard" onClick={onNavigate} className="overflow-hidden">
          <BrandMark compact={collapsed} />
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden cursor-pointer rounded-lg p-1.5 transition hover:bg-[var(--fs-surface-muted)] lg:inline-flex"
          style={{ color: 'var(--fs-text-tertiary)' }}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Grouped Role-Aware Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p
                className="mb-1.5 px-3 text-[10px] font-bold tracking-[0.09em] uppercase"
                style={{ color: 'var(--fs-text-tertiary)' }}
              >
                {group.title}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const { to, label, icon: Icon } = item
                const accessible = isNavItemAccessible(item, role)
                return (
                  <NavLink
                    key={to}
                    to={to}
                    title={
                      collapsed
                        ? accessible
                          ? label
                          : `${label} (Sign in required)`
                        : undefined
                    }
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold transition duration-150',
                        collapsed && 'justify-center px-2',
                        !accessible && 'opacity-75',
                        isActive ? 'shadow-sm' : 'hover:bg-[var(--fs-surface-muted)]'
                      )
                    }
                    style={({ isActive }) =>
                      isActive
                        ? {
                            backgroundColor: 'var(--fs-primary)',
                            color: 'var(--fs-on-primary)',
                          }
                        : { color: 'var(--fs-text-secondary)' }
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{label}</span>
                        {!accessible && (
                          <Lock
                            className="h-3 w-3 shrink-0 opacity-65"
                            aria-label="Sign in required"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Session Box & Role Status */}
      <div
        className="shrink-0 space-y-2 border-t p-3"
        style={{ borderColor: 'var(--fs-border)' }}
      >
        {!collapsed && (
          <div className="flex items-center justify-between px-1">
            <span
              className="text-[10px] font-bold tracking-[0.08em] uppercase"
              style={{ color: 'var(--fs-text-tertiary)' }}
            >
              Session Role
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{
                backgroundColor: isAuthenticated
                  ? 'var(--fs-real-soft)'
                  : 'var(--fs-surface-muted)',
                color: isAuthenticated
                  ? 'var(--fs-real)'
                  : 'var(--fs-text-secondary)',
              }}
            >
              {isAuthenticated ? 'Member' : 'Guest'}
            </span>
          </div>
        )}

        {isAuthenticated && user ? (
          <div
            className={cn(
              'flex items-center gap-2 rounded-xl border p-2',
              collapsed && 'flex-col justify-center'
            )}
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <Link
              to="/profile"
              onClick={onNavigate}
              className={cn(
                'flex min-w-0 flex-1 items-center gap-2.5 transition hover:opacity-85',
                collapsed && 'justify-center'
              )}
              title={collapsed ? `${user.fullname} (Profile)` : undefined}
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold"
                style={{
                  backgroundColor: 'var(--fs-primary)',
                  color: 'var(--fs-on-primary)',
                }}
              >
                {user.fullname.slice(0, 2).toUpperCase()}
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-xs font-bold"
                    style={{ color: 'var(--fs-text-primary)' }}
                  >
                    {user.fullname}
                  </p>
                  <p
                    className="truncate text-[11px]"
                    style={{ color: 'var(--fs-text-tertiary)' }}
                  >
                    {user.email}
                  </p>
                </div>
              )}
            </Link>

            <LogoutButton
              compact
              variant="ghost"
              label="Sign out"
              onAfterLogout={onNavigate}
            />
          </div>
        ) : (
          <Link
            to="/auth"
            onClick={onNavigate}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition hover:brightness-105',
              collapsed && 'px-2'
            )}
            style={{
              backgroundColor: 'var(--fs-primary-soft)',
              borderColor: 'var(--fs-primary)',
              color: 'var(--fs-primary)',
            }}
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Sign In / Register</span>}
          </Link>
        )}
      </div>
    </aside>
  )
}
