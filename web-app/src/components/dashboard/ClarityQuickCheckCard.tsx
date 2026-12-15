import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Bot,
  ExternalLink,
  FileUp,
  Globe2,
  Link2,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  ConfidenceRing,
  FreshnessBadge,
  Input,
  VerdictBadge,
} from '@/components/ui'
import { analyzeClaim, isApiError } from '@/services'
import type { AnalyzeResponse } from '@/types'
import { looksLikeUrl, resolveSafeImageUrl } from '@/utilities'

const QUICK_ROUTES = [
  {
    to: '/verify/url',
    icon: Link2,
    title: 'URL Forensics',
    badge: '4-Layer Engine',
    desc: 'Domain age, typosquatting, HTTPS & clickbait check.',
  },
  {
    to: '/verify/upload',
    icon: FileUp,
    title: 'Upload & OCR',
    badge: 'PDF · DOCX · IMG',
    desc: 'Extract claims from documents or screenshots.',
  },
  {
    to: '/copilot',
    icon: Bot,
    title: 'AI CoPilot',
    badge: 'Contextual Q&A',
    desc: 'Conversational follow-up verification thread.',
  },
  {
    to: '/sources',
    icon: ShieldCheck,
    title: 'Genuine Directory',
    badge: 'Accredited',
    desc: 'Verified fact-checking organizations & portals.',
  },
] as const

export function ClarityQuickCheckCard({
  userName,
  roleLabel,
  inputDraft,
  onInputDraftChange,
  onVerificationComplete,
}: {
  userName?: string | null
  roleLabel: string
  inputDraft: string
  onInputDraftChange: (value: string) => void
  onVerificationComplete?: () => void
}) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AnalyzeResponse | null>(null)

  const runQuickCheck = async (rawValue: string) => {
    const trimmed = rawValue.trim()
    if (!trimmed) {
      setError('Enter a news claim, forwarded statement, or www. article link.')
      return
    }
    setError(null)
    setIsAnalyzing(true)
    try {
      const res = await analyzeClaim({
        input: trimmed,
        type: looksLikeUrl(trimmed) ? 'URL' : 'TEXT',
        source: 'web_dashboard',
      })
      setResult(res)
      onVerificationComplete?.()
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Unable to analyze claim right now.'
      )
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void runQuickCheck(inputDraft)
  }

  return (
    <Card>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <FreshnessBadge label="Clarity Toolkit · Live 2026" />
              <Badge tone="neutral">{roleLabel}</Badge>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {userName
                ? `Welcome back, ${userName.split(' ')[0]}`
                : "Don't just read it. Verify it."}
            </h1>
            <p
              className="max-w-2xl text-sm leading-relaxed"
              style={{ color: 'var(--fs-text-secondary)' }}
            >
              Run a real-time claim check, inspect a suspicious URL, or launch dedicated forensics tools connected to the live FactScan AI PHP engine.
            </p>
          </div>

          <div
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:flex"
            style={{
              backgroundColor: 'var(--fs-primary-soft)',
              color: 'var(--fs-primary)',
            }}
          >
            <Sparkles className="h-5 w-5" />
          </div>
        </div>

        {/* Instant Verification Bar */}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="flex-1">
              <Input
                placeholder="Paste a claim, breaking headline, or www. link to verify..."
                leftIcon={<Search className="h-4 w-4" />}
                value={inputDraft}
                onChange={(e) => {
                  onInputDraftChange(e.target.value)
                  if (error) setError(null)
                }}
                disabled={isAnalyzing}
                aria-label="Quick claim or URL check"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              isLoading={isAnalyzing}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="sm:h-11"
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze Now'}
            </Button>
          </div>

          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: 'var(--fs-fake-soft)',
                borderColor: 'var(--fs-fake)',
                color: 'var(--fs-fake)',
              }}
            >
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </span>
              {inputDraft.trim() && (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={isAnalyzing}
                  onClick={() => {
                    void runQuickCheck(inputDraft)
                  }}
                  leftIcon={<RefreshCw className="h-3 w-3" />}
                >
                  Retry
                </Button>
              )}
            </div>
          )}
        </form>

        {/* Inline Live Analysis Preview */}
        {result && (
          <div
            className="space-y-3 rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <VerdictBadge
                    verdict={result.verdict}
                    confidence={result.confidenceScore}
                  />
                  <Badge tone="neutral">{result.publisher}</Badge>
                  {result.cached && <Badge tone="info">Cached Hit</Badge>}
                  {roleLabel.toLowerCase().includes('guest') ? (
                    <Badge tone="warn">Not Synced (Guest)</Badge>
                  ) : (
                    <Badge tone="real">Synced to Mobile History</Badge>
                  )}
                </div>
                <h3 className="text-base font-bold">{result.headline}</h3>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--fs-text-secondary)' }}
                >
                  {result.summary}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <ConfidenceRing
                  value={result.confidenceScore}
                  verdict={result.verdict}
                  size={84}
                  label="score"
                />
              </div>
            </div>

            {result.url_forensics && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                <Badge tone="info" icon={<Globe2 className="h-3 w-3" />}>
                  {result.url_forensics.domain}
                </Badge>
                <Badge tone="neutral">Age: {result.url_forensics.domain_age}</Badge>
                <Badge tone={result.url_forensics.https_secure ? 'real' : 'warn'}>
                  {result.url_forensics.https_secure ? 'HTTPS Secure' : 'No HTTPS'}
                </Badge>
                <Badge tone="neutral">
                  Status: {result.url_forensics.publisher_status}
                </Badge>
              </div>
            )}

            {result.sources && result.sources.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t pt-2.5" style={{ borderColor: 'var(--fs-border)' }}>
                <span className="text-[11px] font-bold" style={{ color: 'var(--fs-text-tertiary)' }}>
                  Sources:
                </span>
                {result.sources.slice(0, 3).map((src, idx) => {
                  const safeHref = resolveSafeImageUrl(src.url)
                  return safeHref ? (
                    <a
                      key={`${idx}-${src.url}`}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold hover:underline"
                      style={{
                        borderColor: 'var(--fs-border)',
                        color: 'var(--fs-primary)',
                      }}
                    >
                      {src.publisher || src.title}
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  ) : null
                })}
              </div>
            )}
          </div>
        )}

        {roleLabel.toLowerCase().includes('guest') ? (
          <div
            className="flex flex-col justify-between gap-3 rounded-xl border px-3.5 py-2.5 sm:flex-row sm:items-center"
            style={{
              backgroundColor: 'var(--fs-warn-soft)',
              borderColor: 'var(--fs-warn-border)',
            }}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: 'var(--fs-warn)' }}
              />
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                <span className="font-bold" style={{ color: 'var(--fs-text-primary)' }}>
                  History Sync Paused (Guest Mode):{' '}
                </span>
                Searches run while signed out will not appear in your Android Mobile History. Sign in with the same Gmail account to sync automatically.
              </p>
            </div>
            <Link to="/auth?mode=login" className="shrink-0">
              <Button size="sm" variant="secondary">
                Sign in to sync
              </Button>
            </Link>
          </div>
        ) : (
          <div
            className="flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
              color: 'var(--fs-text-secondary)',
            }}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--fs-real)' }} />
            <span>
              <strong style={{ color: 'var(--fs-text-primary)' }}>Cross-Platform Sync Active:</strong>{' '}
              Every claim, URL, and document verified here automatically saves to your Mobile App History.
            </span>
          </div>
        )}

        {/* Quick Action Launcher Tiles (Android Home Quick Actions + Directory) */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ROUTES.map(({ to, icon: Icon, title, badge, desc }) => (
            <Link
              key={to}
              to={to}
              className="fs-surface-hover group rounded-2xl border p-3.5 hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--fs-surface-muted)',
                borderColor: 'var(--fs-border)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'var(--fs-primary-soft)',
                    color: 'var(--fs-primary)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <Badge tone="neutral">{badge}</Badge>
              </div>
              <p className="mt-2.5 text-sm font-bold group-hover:underline">{title}</p>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                {desc}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </Card>
  )
}
