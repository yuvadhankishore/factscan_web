import { Lock } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '@/hooks'
import { cn } from '@/utilities'
import { isNavItemAccessible, MOBILE_BOTTOM_TABS } from './navConfig'

export function MobileBottomNav() {
  const { role } = useAuth()

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t px-2 py-1.5 md:hidden"
      style={{
        backgroundColor: 'var(--fs-surface)',
        borderColor: 'var(--fs-border)',
      }}
    >
      {MOBILE_BOTTOM_TABS.map((item) => {
        const { to, label, icon: Icon } = item
        const accessible = isNavItemAccessible(item, role)
        return (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex min-w-[56px] flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition',
                isActive ? 'scale-[1.02]' : 'opacity-75'
              )
            }
            style={({ isActive }) => ({
              color: isActive ? 'var(--fs-primary)' : 'var(--fs-text-secondary)',
            })}
          >
            {({ isActive }) => (
              <>
                <div
                  className="relative flex h-7 w-10 items-center justify-center rounded-lg transition"
                  style={
                    isActive
                      ? { backgroundColor: 'var(--fs-primary-soft)' }
                      : undefined
                  }
                >
                  <Icon className="h-4 w-4" />
                  {!accessible && (
                    <Lock
                      className="absolute top-1 right-1 h-2.5 w-2.5 opacity-70"
                      aria-label="Sign in required"
                    />
                  )}
                </div>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}
