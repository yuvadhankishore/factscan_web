import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  LogIn,
  Radar,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, FreshnessBadge } from '@/components'
import { useAuth } from '@/hooks'

const ONBOARDING_PILLARS = [
  {
    step: '01',
    icon: ShieldCheck,
    tagline: 'Clarity, Not Guesswork',
    title: 'Detect Misinformation Quickly',
    description:
      'Analyze suspicious claims, forwarded messages, and viral headlines with confidence scores and traceable findings.',
  },
  {
    step: '02',
    icon: Globe2,
    tagline: '4-Layer URL Forensics',
    title: 'Real-Time Source Corroboration',
    description:
      'Inspect domain registration age, typosquatting flags, HTTPS hygiene, and independent wire alignment automatically.',
  },
  {
    step: '03',
    icon: Radar,
    tagline: 'Know Before You Share',
    title: 'Live Hoax Radar & Literacy',
    description:
      'Monitor trending debunks by category, save evidence snapshots, and track personal verification habits over time.',
  },
] as const

export function WelcomePage() {
  const { isAuthenticated, user } = useAuth()
  const firstName = user?.fullname.trim().split(/\s+/)[0] || ''

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Left Hero Copy */}
        <div className="space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <FreshnessBadge label="Real-Time Verification" />
            <Badge tone="neutral">Desktop · Tablet · Mobile</Badge>
            {isAuthenticated && firstName && (
              <Badge tone="real">Signed in as {firstName}</Badge>
            )}
          </div>

          <h1
            className="text-3xl font-extrabold tracking-tight sm:text-5xl"
            style={{ color: 'var(--fs-text-primary)', lineHeight: 1.12 }}
          >
            Don&apos;t just read it.{' '}
            <span style={{ color: 'var(--fs-primary)' }}>Verify the evidence.</span>
          </h1>

          <p
            className="max-w-2xl text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--fs-text-secondary)' }}
          >
            FactScan AI brings instant claim analysis, URL domain forensics, uploaded document inspection, and conversational verification to your browser.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">
                  <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Open Workspace
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button
                    variant="outline"
                    size="lg"
                    leftIcon={<UserCheck className="h-4 w-4" />}
                  >
                    Account &amp; Security
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/auth">
                  <Button size="lg" leftIcon={<LogIn className="h-4 w-4" />}>
                    Sign In / Create Account
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button
                    variant="outline"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Continue as Guest
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div
            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium"
            style={{ color: 'var(--fs-text-tertiary)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--fs-real)' }} />
              Same Account Across Android &amp; Web
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--fs-real)' }} />
              Instant Guest Verification + Synced Workspaces
            </span>
          </div>
        </div>

        {/* Right Compact Preview Summary Card */}
        <div className="lg:col-span-5">
          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className="text-[11px] font-bold tracking-[0.08em] uppercase"
                  style={{ color: 'var(--fs-text-tertiary)' }}
                >
                  Verification Architecture
                </span>
                <Badge tone="accent">Engine Live</Badge>
              </div>

              <div className="space-y-3">
                {ONBOARDING_PILLARS.map(({ step, icon: Icon, tagline, title, description }) => (
                  <div
                    key={step}
                    className="rounded-xl border p-3.5"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: 'var(--fs-primary-soft)',
                          color: 'var(--fs-primary)',
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className="text-[10px] font-bold tracking-wider uppercase"
                          style={{ color: 'var(--fs-primary)' }}
                        >
                          {step} · {tagline}
                        </p>
                        <p className="mt-0.5 text-sm font-bold">{title}</p>
                        <p
                          className="mt-1 text-xs leading-relaxed"
                          style={{ color: 'var(--fs-text-tertiary)' }}
                        >
                          {description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
