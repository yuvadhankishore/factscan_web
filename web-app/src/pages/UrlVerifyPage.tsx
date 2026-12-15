import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  BookmarkPlus,
  ClipboardPaste,
  ExternalLink,
  Globe2,
  Link2,
  RefreshCw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ForensicReportView,
  Input,
  Skeleton,
  SkeletonText,
} from '@/components'
import { useAuth, useToast } from '@/hooks'
import { analyzeClaim, isApiError, verifyWithFactcheckApi } from '@/services'
import {
  cacheAnalysisReport,
  fromAnalyzeResponse,
  fromFactCheckResponse,
  looksLikeUrl,
  normalizeUrl,
  type UnifiedAnalysisReport,
} from '@/utilities'

const LOADING_PHASES = [
  'Resolving hostname & inspecting TLS transport...',
  'Extracting JSON-LD, OpenGraph & article content...',
  'Checking RDAP domain age & lookalike typosquat signals...',
  'Cross-corroborating headline against global news wires...',
] as const

const EXAMPLE_LINKS = [
  'https://www.bbc.com/news',
  'www.reuters.com/world',
  'who.int/news-room',
] as const

export function UrlVerifyPage() {
  const { isAuthenticated } = useAuth()
  const { showToast } = useToast()

  const [urlInput, setUrlInput] = useState('')
  const [forceRefresh, setForceRefresh] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<UnifiedAnalysisReport | null>(null)
  const [isPersisting, setIsPersisting] = useState(false)

  useEffect(() => {
    if (!isLoading) return
    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % LOADING_PHASES.length)
    }, 1100)
    return () => window.clearInterval(timer)
  }, [isLoading])

  const handlePasteClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText()
      if (clip.trim()) {
        setUrlInput(clip.trim())
        setError(null)
      }
    } catch {
      showToast({
        variant: 'info',
        title: 'Clipboard blocked',
        description: 'Paste the link manually inside the URL box.',
      })
    }
  }

  const runAnalysis = async (rawTarget: string) => {
    const trimmed = rawTarget.trim()
    if (!trimmed) {
      setError('Please enter a webpage URL (https://, www., or domain path).')
      return
    }
    if (!looksLikeUrl(trimmed)) {
      setError('Invalid link format. Enter a valid domain or article URL (e.g. www.bbc.com/news).')
      return
    }

    const normalized = normalizeUrl(trimmed)
    setError(null)
    setPhaseIdx(0)
    setIsLoading(true)

    try {
      const res = await analyzeClaim({
        type: 'URL',
        url: normalized,
        refresh: forceRefresh || undefined,
        source: 'web_url_verifier',
      })
      const nextReport = fromAnalyzeResponse(res, normalized, 'URL')
      cacheAnalysisReport(nextReport)
      setReport(nextReport)
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Unable to analyze URL right now.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void runAnalysis(urlInput)
  }

  const handlePersistToHistory = async () => {
    if (!isAuthenticated || !report?.inputQuery) return
    setIsPersisting(true)
    try {
      const res = await verifyWithFactcheckApi({
        url: report.inputQuery,
        input: report.inputQuery,
        type: 'URL',
      })
      const savedReport = fromFactCheckResponse(res, report.inputQuery, 'URL')
      const merged: UnifiedAnalysisReport = {
        ...savedReport,
        urlForensics: report.urlForensics ?? savedReport.urlForensics,
        sources: report.sources.length > 0 ? report.sources : savedReport.sources,
      }
      cacheAnalysisReport(merged)
      setReport(merged)
      showToast({
        variant: 'success',
        title: 'Saved to verification history',
        description: `Record #${savedReport.id} stored in MySQL.`,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Could not save to history',
        description: isApiError(err) ? err.message : 'Server error while persisting scan.',
      })
    } finally {
      setIsPersisting(false)
    }
  }

  return (
    <div className="fs-animate-in space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'var(--fs-primary-soft)',
                  color: 'var(--fs-primary)',
                }}
              >
                <Globe2 className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>URL Forensics &amp; Link Credibility Scanner</CardTitle>
                  <Badge tone="accent">4-Layer Engine</Badge>
                </div>
                <CardDescription>
                  Supports full https:// URLs, www. links, and bare domains. Performs article extraction, RDAP domain age lookup, typosquat detection, clickbait audit, and wire corroboration.
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="min-w-0 flex-1">
                <Input
                  placeholder="Enter https://..., www.example-news.com/story, or domain..."
                  leftIcon={<Link2 className="h-4 w-4" />}
                  rightAdornment={
                    <button
                      type="button"
                      onClick={() => {
                        void handlePasteClipboard()
                      }}
                      title="Paste link from clipboard"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition hover:opacity-80"
                      style={{
                        backgroundColor: 'var(--fs-primary-soft)',
                        color: 'var(--fs-primary)',
                      }}
                    >
                      <ClipboardPaste className="h-3 w-3" /> Paste
                    </button>
                  }
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value)
                    if (error) setError(null)
                  }}
                  error={error ?? undefined}
                  disabled={isLoading}
                />
              </div>
              <Button
                type="submit"
                size="lg"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="sm:h-11"
              >
                {isLoading ? 'Inspecting...' : 'Verify Link'}
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span style={{ color: 'var(--fs-text-tertiary)' }}>Try URL:</span>
                {EXAMPLE_LINKS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setUrlInput(sample)
                      setError(null)
                      void runAnalysis(sample)
                    }}
                    className="fs-surface-hover cursor-pointer rounded-lg border px-2 py-0.5 font-mono text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                      color: 'var(--fs-text-secondary)',
                    }}
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={forceRefresh}
                  onChange={(e) => setForceRefresh(e.target.checked)}
                  disabled={isLoading}
                  className="h-3.5 w-3.5 rounded"
                />
                <span
                  className="inline-flex items-center gap-1"
                  style={{ color: 'var(--fs-text-secondary)' }}
                >
                  <RefreshCw className="h-3 w-3" /> Bypass 24h URL Cache
                </span>
              </label>
            </div>
          </form>

          {isLoading && (
            <div
              className="space-y-3 rounded-2xl border p-5"
              style={{
                backgroundColor: 'var(--fs-surface-muted)',
                borderColor: 'var(--fs-border)',
              }}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span style={{ color: 'var(--fs-primary)' }}>
                  {LOADING_PHASES[phaseIdx]}
                </span>
                <span style={{ color: 'var(--fs-text-tertiary)' }}>
                  Live Analysis
                </span>
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
              <SkeletonText lines={3} />
            </div>
          )}

          {error && !isLoading && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--fs-fake-soft)',
                borderColor: 'var(--fs-fake)',
                color: 'var(--fs-fake)',
              }}
            >
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </span>
              {urlInput.trim() && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    void runAnalysis(urlInput)
                  }}
                  leftIcon={<RefreshCw className="h-3 w-3" />}
                >
                  Retry
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {report && !isLoading && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fs-text-tertiary)' }}>
              Forensic Scan Output
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {isAuthenticated && !report.persistedInHistory && (
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={isPersisting}
                  onClick={() => {
                    void handlePersistToHistory()
                  }}
                  leftIcon={<BookmarkPlus className="h-3.5 w-3.5" />}
                >
                  Save Record to History
                </Button>
              )}
              <Link
                to={`/analysis/${report.id}`}
                state={{ report }}
              >
                <Button
                  size="sm"
                  variant="outline"
                  rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  Open Full Report Page
                </Button>
              </Link>
            </div>
          </div>

          <ForensicReportView report={report} />
        </div>
      )}
    </div>
  )
}
