import { lazy, Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { MobileBottomNav } from '@/components/navigation/MobileBottomNav'
import { Navbar } from '@/components/navigation/Navbar'
import { Sidebar } from '@/components/navigation/Sidebar'
import { Drawer } from '@/components/ui/Drawer'
import { SkeletonText } from '@/components/ui/Skeleton'
import { ToastContainer } from '@/components/ui/Toast'
import { readStoredJson, writeStoredJson } from '@/utilities'

const ThemeCustomizerPanel = lazy(() =>
  import('@/components/navigation/ThemeCustomizerPanel').then((m) => ({
    default: m.ThemeCustomizerPanel,
  }))
)
const HoaxRadarDrawerContent = lazy(() =>
  import('@/components/radar/HoaxRadarDrawerContent').then((m) => ({
    default: m.HoaxRadarDrawerContent,
  }))
)

const SIDEBAR_STORAGE_KEY = 'factscan_sidebar_collapsed'

export function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    readStoredJson<boolean>(SIDEBAR_STORAGE_KEY, false)
  )
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false)
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false)

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      writeStoredJson(SIDEBAR_STORAGE_KEY, next)
      return next
    })
  }

  return (
    <div
      className="flex min-h-screen"
      style={{
        backgroundColor: 'var(--fs-bg)',
        color: 'var(--fs-text-primary)',
      }}
    >
      {/* Desktop & Tablet Sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 md:block">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />
      </div>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenThemeDrawer={() => setThemeDrawerOpen(true)}
          onOpenAlertsDrawer={() => setAlertsDrawerOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 md:pb-10 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <MobileBottomNav />

      {/* Mobile Slide-Over Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Navigation"
        subtitle="FactScan AI Web Workspace"
        side="left"
      >
        <div className="-m-5 h-[calc(100%+2.5rem)]">
          <Sidebar
            collapsed={false}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </div>
      </Drawer>

      {/* Theme & 10-Accent Palette Customizer Drawer */}
      <Drawer
        open={themeDrawerOpen}
        onClose={() => setThemeDrawerOpen(false)}
        title="Appearance & Branding"
        subtitle="4 display modes · 10 FactScan accent palettes"
      >
        <Suspense fallback={<SkeletonText lines={5} />}>
          <ThemeCustomizerPanel />
        </Suspense>
      </Drawer>

      {/* Live Hoax Radar Drawer */}
      <Drawer
        open={alertsDrawerOpen}
        onClose={() => setAlertsDrawerOpen(false)}
        title="Live Hoax Radar"
        subtitle="Real-time debunk alerts filtered by category"
      >
        <Suspense fallback={<SkeletonText lines={5} />}>
          <HoaxRadarDrawerContent onClose={() => setAlertsDrawerOpen(false)} />
        </Suspense>
      </Drawer>

      <ToastContainer />
    </div>
  )
}
