import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { FactCheckResultSkeleton } from '@/components/ui/Skeleton'
import { AccountRequiredRoute, GuestOnlyRoute } from './RouteGuards'

const PublicLayout = lazy(() =>
  import('@/layouts/PublicLayout').then((m) => ({ default: m.PublicLayout }))
)
const AuthLayout = lazy(() =>
  import('@/layouts/AuthLayout').then((m) => ({ default: m.AuthLayout }))
)
const MainLayout = lazy(() =>
  import('@/layouts/MainLayout').then((m) => ({ default: m.MainLayout }))
)

const WelcomePage = lazy(() =>
  import('@/pages/WelcomePage').then((m) => ({ default: m.WelcomePage }))
)
const AuthPage = lazy(() =>
  import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage }))
)
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
)
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
)

const UrlVerifyPage = lazy(() =>
  import('@/pages/UrlVerifyPage').then((m) => ({ default: m.UrlVerifyPage }))
)
const UploadVerifyPage = lazy(() =>
  import('@/pages/UploadVerifyPage').then((m) => ({
    default: m.UploadVerifyPage,
  }))
)
const CoPilotPage = lazy(() =>
  import('@/pages/CoPilotPage').then((m) => ({ default: m.CoPilotPage }))
)
const AnalysisDetailPage = lazy(() =>
  import('@/pages/AnalysisDetailPage').then((m) => ({
    default: m.AnalysisDetailPage,
  }))
)
const HoaxRadarPage = lazy(() =>
  import('@/pages/HoaxRadarPage').then((m) => ({ default: m.HoaxRadarPage }))
)
const TrustedSourcesPage = lazy(() =>
  import('@/pages/TrustedSourcesPage').then((m) => ({
    default: m.TrustedSourcesPage,
  }))
)
const HistoryPage = lazy(() =>
  import('@/pages/HistoryPage').then((m) => ({ default: m.HistoryPage }))
)
const SavedArticlesPage = lazy(() =>
  import('@/pages/SavedArticlesPage').then((m) => ({
    default: m.SavedArticlesPage,
  }))
)
const InsightsPage = lazy(() =>
  import('@/pages/InsightsPage').then((m) => ({ default: m.InsightsPage }))
)
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
)
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
)
const DesignSystemPage = lazy(() =>
  import('@/pages/DesignSystemPage').then((m) => ({
    default: m.DesignSystemPage,
  }))
)

function RouteLoadingFallback() {
  return (
    <div className="py-2">
      <FactCheckResultSkeleton />
    </div>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Public Onboarding / Welcome Entry (Guest + Authenticated) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/welcome" element={<WelcomePage />} />
        </Route>

        {/* Guest-Only Authentication Pages (redirect authenticated users cleanly) */}
        <Route element={<GuestOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/login" element={<AuthPage defaultMode="login" />} />
            <Route path="/signup" element={<AuthPage defaultMode="signup" />} />
            <Route path="/register" element={<AuthPage defaultMode="signup" />} />
          </Route>
        </Route>

        {/* Adaptive Desktop / Tablet / Mobile App Workspace */}
        <Route element={<MainLayout />}>
          {/* Open Verification & Intelligence Routes (Guest + Authenticated) */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/verify/url" element={<UrlVerifyPage />} />
          <Route path="/verify/upload" element={<UploadVerifyPage />} />
          <Route path="/copilot" element={<CoPilotPage />} />
          <Route path="/analysis/:id" element={<AnalysisDetailPage />} />
          <Route path="/hoax-radar" element={<HoaxRadarPage />} />
          <Route path="/sources" element={<TrustedSourcesPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />

          {/* Account-Scoped Routes (Backend enforces user_id >= 1) */}
          <Route
            path="/history"
            element={
              <AccountRequiredRoute featureName="Verification History">
                <HistoryPage />
              </AccountRequiredRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <AccountRequiredRoute featureName="Saved Articles">
                <SavedArticlesPage />
              </AccountRequiredRoute>
            }
          />
          <Route
            path="/insights"
            element={
              <AccountRequiredRoute featureName="Personal Insights">
                <InsightsPage />
              </AccountRequiredRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <AccountRequiredRoute featureName="Account Profile">
                <ProfilePage />
              </AccountRequiredRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <AccountRequiredRoute featureName="Account Settings">
                <SettingsPage />
              </AccountRequiredRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
