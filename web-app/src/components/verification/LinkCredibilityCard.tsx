import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Globe2,
  Lock,
  ShieldAlert,
  Unlock,
} from 'lucide-react'
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@/components/ui'
import type { UrlForensicsBlock } from '@/types'

const PUBLISHER_STATUS_META: Record<
  string,
  { label: string; tone: 'real' | 'fake' | 'warn' | 'neutral' }
> = {
  TRUSTED_WIRE: { label: 'Accredited Wire', tone: 'real' },
  GOVERNMENT_OFFICIAL: { label: 'Official Registry', tone: 'real' },
  USER_TRUSTED: { label: 'User Watchlist Trusted', tone: 'real' },
  USER_FLAGGED: { label: 'User Watchlist Flagged', tone: 'fake' },
  TYPOSQUAT_SUSPECT: { label: 'Lookalike / Typosquat Risk', tone: 'fake' },
  NEW_DOMAIN_HIGH_RISK: { label: 'Newly Registered (<90d)', tone: 'fake' },
  HIGH_RISK_TLD: { label: 'High-Risk TLD', tone: 'warn' },
  SATIRE_PARODY: { label: 'Satire / Parody Outlet', tone: 'fake' },
}

export function LinkCredibilityCard({ forensics }: { forensics: UrlForensicsBlock }) {
  const statusMeta = PUBLISHER_STATUS_META[forensics.publisher_status] ?? {
    label: forensics.publisher_status || 'Unverified Domain',
    tone: 'warn' as const,
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--fs-primary-soft)',
                color: 'var(--fs-primary)',
              }}
            >
              <Globe2 className="h-4 w-4" />
            </span>
            <div>
              <CardTitle>4-Layer URL Forensics &amp; Domain Credibility</CardTitle>
              <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                RDAP domain age, TLS transport hygiene, publisher tier &amp; clickbait consistency
              </p>
            </div>
          </div>

          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
              Domain Host
            </p>
            <p className="mt-1 truncate font-mono text-sm font-bold">{forensics.domain}</p>
          </div>

          <div
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
              RDAP Domain Age
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold">
              <CalendarClock className="h-3.5 w-3.5" style={{ color: 'var(--fs-primary)' }} />
              {forensics.domain_age || 'Unknown'}
            </p>
          </div>

          <div
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
              Transport Security
            </p>
            <p
              className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold"
              style={{
                color: forensics.https_secure ? 'var(--fs-real)' : 'var(--fs-fake)',
              }}
            >
              {forensics.https_secure ? (
                <>
                  <Lock className="h-3.5 w-3.5" /> HTTPS Verified
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5" /> Unencrypted HTTP
                </>
              )}
            </p>
          </div>

          <div
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
              Extraction Status
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold">
              {forensics.scrape_status === 'SCRAPED_OK' ? (
                <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--fs-real)' }} />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" style={{ color: 'var(--fs-warn)' }} />
              )}
              {forensics.scrape_status}
            </p>
          </div>

          <div
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
              Clickbait Risk
            </p>
            <p
              className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold"
              style={{
                color:
                  forensics.clickbait_risk === 'HIGH'
                    ? 'var(--fs-fake)'
                    : forensics.clickbait_risk === 'MEDIUM'
                      ? 'var(--fs-warn)'
                      : 'var(--fs-real)',
              }}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {forensics.clickbait_risk || 'LOW'}
            </p>
          </div>

          <div
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <p className="text-[11px] font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
              Cross-Source Wire Match
            </p>
            <p className="mt-1 text-sm font-bold">{forensics.cross_source_match}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
