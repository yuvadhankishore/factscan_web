import { useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Globe2,
  Layers,
  Quote,
  Share2,
  ShieldCheck,
  Sparkles,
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
  ConfidenceRing,
  VerdictBadge,
} from '@/components/ui'
import { useAuth, useToast } from '@/hooks'
import {
  checkMultiSource,
  isApiError,
  removeSavedArticle,
  saveArticle,
} from '@/services'
import type { MultiSourceCheckResponse } from '@/types'
import { resolveSafeImageUrl, type UnifiedAnalysisReport } from '@/utilities'
import { DebunkCardModal } from './DebunkCardModal'
import { LinkCredibilityCard } from './LinkCredibilityCard'

function extractSafeHref(text: string): string | null {
  const m = text.match(/https?:\/\/[^\s)]+/i)
  return m ? resolveSafeImageUrl(m[0]) : null
}

export function ForensicReportView({
  report,
}: {
  report: UnifiedAnalysisReport
}) {
  const { isAuthenticated } = useAuth()
  const { showToast } = useToast()

  const [isSaved, setIsSaved] = useState(Boolean(report.isSaved))
  const [savingBookmark, setSavingBookmark] = useState(false)
  const [debunkOpen, setDebunkOpen] = useState(false)
  const [multiSourceData, setMultiSourceData] =
    useState<MultiSourceCheckResponse | null>(null)
  const [loadingMultiSource, setLoadingMultiSource] = useState(false)

  const numericId = Number(report.id)
  const canBookmark =
    isAuthenticated &&
    Boolean(report.persistedInHistory) &&
    Number.isInteger(numericId) &&
    numericId > 0

  const handleToggleBookmark = async () => {
    if (!canBookmark) return
    setSavingBookmark(true)
    try {
      if (isSaved) {
        await removeSavedArticle(numericId)
        setIsSaved(false)
        showToast({
          variant: 'info',
          title: 'Bookmark removed',
          description: 'Removed report from Saved Articles.',
        })
      } else {
        await saveArticle(numericId)
        setIsSaved(true)
        showToast({
          variant: 'success',
          title: 'Saved to Bookmarks',
          description: 'Accessible anytime under Saved Articles.',
        })
      }
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Bookmark update failed',
        description: isApiError(err) ? err.message : 'Unable to update bookmark.',
      })
    } finally {
      setSavingBookmark(false)
    }
  }

  const handleRunMultiSource = async () => {
    setLoadingMultiSource(true)
    try {
      const res = await checkMultiSource({
        claim: report.inputQuery || report.headline,
        maxSources: 6,
      })
      setMultiSourceData(res)
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Cross-source check failed',
        description: isApiError(err)
          ? err.message
          : 'Unable to query multi-source consensus.',
      })
    } finally {
      setLoadingMultiSource(false)
    }
  }

  const activeConsensus =
    multiSourceData?.multiSourceConsensus ?? report.multiSourceConsensus
  const activeCrossArticles =
    multiSourceData?.crossSourceArticles ?? report.crossSourceArticles ?? []

  return (
    <div className="fs-animate-in space-y-6">
      {/* Viral Spread Alert Banner */}
      {(report.isViralHoax || report.clusterWarning) && (
        <div
          className="flex items-start gap-3 rounded-2xl border p-4"
          style={{
            backgroundColor: 'var(--fs-warn-soft)',
            borderColor: 'var(--fs-warn-border)',
            color: 'var(--fs-warn-text)',
          }}
        >
          <Flame className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="space-y-1 text-xs">
            <p className="font-extrabold uppercase tracking-wider">
              Viral Cluster Alert ({report.viralSpreadCount ?? 1} Checks Tracked)
            </p>
            <p className="leading-relaxed">
              {report.clusterWarning ||
                'Multiple matching variations of this claim were submitted across FactScan AI.'}
            </p>
          </div>
        </div>
      )}

      {/* Verdict Hero Card */}
      <Card>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <VerdictBadge verdict={report.verdict} confidence={report.confidence} />
              <Badge tone="neutral">{report.publisher}</Badge>
              {report.engine && <Badge tone="accent">{report.engine}</Badge>}
              {report.groundingUsed && (
                <Badge tone="info" icon={<Globe2 className="h-3 w-3" />}>
                  Live RAG Grounded
                </Badge>
              )}
              {report.userDomainTrust && report.userDomainTrust !== 'NEUTRAL' && (
                <Badge
                  tone={report.userDomainTrust === 'TRUSTED' ? 'real' : 'fake'}
                >
                  Watchlist: {report.userDomainTrust}
                </Badge>
              )}
            </div>

            <h2 className="break-words text-xl font-extrabold tracking-tight sm:text-2xl">
              {report.headline}
            </h2>

            <p
              className="break-words text-sm leading-relaxed"
              style={{ color: 'var(--fs-text-secondary)' }}
            >
              {report.summary}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Share2 className="h-3.5 w-3.5" />}
                onClick={() => setDebunkOpen(true)}
              >
                Debunk Card / Share
              </Button>

              <Link
                to={`/copilot?context=${encodeURIComponent(
                  report.inputQuery || report.headline
                )}`}
              >
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Bot className="h-3.5 w-3.5" />}
                >
                  Ask AI CoPilot
                </Button>
              </Link>

              <Button
                size="sm"
                variant="outline"
                isLoading={loadingMultiSource}
                onClick={() => {
                  void handleRunMultiSource()
                }}
                leftIcon={<Layers className="h-3.5 w-3.5" />}
              >
                Cross-Source Consensus
              </Button>

              {canBookmark && (
                <Button
                  size="sm"
                  variant={isSaved ? 'primary' : 'outline'}
                  isLoading={savingBookmark}
                  onClick={() => {
                    void handleToggleBookmark()
                  }}
                  leftIcon={
                    isSaved ? (
                      <BookmarkCheck className="h-3.5 w-3.5" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" />
                    )
                  }
                >
                  {isSaved ? 'Saved' : 'Save Bookmark'}
                </Button>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-2">
            <ConfidenceRing
              value={report.confidence}
              verdict={report.verdict}
              size={122}
              label="confidence"
            />
            <span className="text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
              {report.timestamp}
            </span>
          </div>
        </div>
      </Card>

      {/* 4-Layer URL Forensics Card */}
      {report.urlForensics && (
        <LinkCredibilityCard forensics={report.urlForensics} />
      )}

      {/* Why This Result & Reasoning Chain */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <CardTitle>Why This Verdict?</CardTitle>
              </div>
              <CardDescription>Primary evidentiary rationale</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--fs-text-primary)' }}>
                {report.whyThisResult}
              </p>

              {report.verdictJustification &&
                report.verdictJustification !== report.whyThisResult && (
                  <p
                    className="rounded-xl border p-3 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                      color: 'var(--fs-text-secondary)',
                    }}
                  >
                    {report.verdictJustification}
                  </p>
                )}

              {report.warningSignals.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <p
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--fs-fake)' }}
                  >
                    Warning Signals
                  </p>
                  {report.warningSignals.map((sig, i) => (
                    <div
                      key={`${i}-${sig.slice(0, 18)}`}
                      className="flex items-start gap-2 rounded-xl border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--fs-fake-soft)',
                        borderColor: 'var(--fs-fake-border)',
                        color: 'var(--fs-fake-text)',
                      }}
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{sig}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                <CardTitle>Forensic Reasoning Chain</CardTitle>
              </div>
              <CardDescription>
                Step-by-step verification breakdown and findings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {report.reasoningSteps.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                  Direct summary returned with no multi-step trace array.
                </p>
              ) : (
                <ol className="space-y-2.5">
                  {report.reasoningSteps.map((step, idx) => (
                    <li
                      key={`${idx}-${step.slice(0, 20)}`}
                      className="flex items-start gap-3 rounded-xl border p-3 text-xs leading-relaxed"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                        color: 'var(--fs-text-secondary)',
                      }}
                    >
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--fs-primary-soft)',
                          color: 'var(--fs-primary)',
                        }}
                      >
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Multi-Source Consensus & Cross-Source Wire Articles */}
      {(activeConsensus || activeCrossArticles.length > 0) && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Multi-Source Corroboration Consensus</CardTitle>
                <CardDescription>
                  Global wire stance alignment across independent publishers
                </CardDescription>
              </div>
              {activeConsensus && (
                <Badge tone="accent">
                  {activeConsensus.consensusVerdict || activeConsensus.verdict || 'CONSENSUS'}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeConsensus && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <p className="text-[11px] font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
                    Consensus Score
                  </p>
                  <p className="tabular-nums mt-1 text-xl font-extrabold">
                    {Math.round(activeConsensus.consensusScore)}%
                  </p>
                </div>
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--fs-real-soft)',
                    borderColor: 'var(--fs-real-border)',
                    color: 'var(--fs-real-text)',
                  }}
                >
                  <p className="text-[11px] font-bold uppercase">Corroborating</p>
                  <p className="tabular-nums mt-1 text-xl font-extrabold">
                    {activeConsensus.corroboratingCount}
                  </p>
                </div>
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--fs-fake-soft)',
                    borderColor: 'var(--fs-fake-border)',
                    color: 'var(--fs-fake-text)',
                  }}
                >
                  <p className="text-[11px] font-bold uppercase">Refuting</p>
                  <p className="tabular-nums mt-1 text-xl font-extrabold">
                    {activeConsensus.refutingCount}
                  </p>
                </div>
              </div>
            )}

            {activeCrossArticles.length > 0 && (
              <div className="grid gap-3 md:grid-cols-2">
                {activeCrossArticles.map((art, idx) => {
                  const href = resolveSafeImageUrl(art.url)
                  return (
                    <div
                      key={`${idx}-${art.url}`}
                      className="flex flex-col justify-between gap-2 rounded-xl border p-3.5"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold" style={{ color: 'var(--fs-primary)' }}>
                            {art.publisher}
                          </span>
                          {art.stance && <Badge tone="neutral">{art.stance}</Badge>}
                        </div>
                        <p className="text-xs font-bold leading-snug">{art.title}</p>
                        {art.snippet && (
                          <p className="line-clamp-2 text-[11px]" style={{ color: 'var(--fs-text-secondary)' }}>
                            {art.snippet}
                          </p>
                        )}
                      </div>
                      {href && (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline"
                          style={{ color: 'var(--fs-primary)' }}
                        >
                          Read Coverage <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Atomic Claims Breakdown (when available from factcheck.php) */}
      {report.atomicClaims && report.atomicClaims.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Atomic Claims Breakdown</CardTitle>
            <CardDescription>
              Sub-assertions extracted and verified individually
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {report.atomicClaims.map((ac, idx) => (
              <div
                key={`${idx}-${ac.claim.slice(0, 16)}`}
                className="flex flex-col justify-between gap-2 rounded-xl border p-3 sm:flex-row sm:items-center"
                style={{
                  backgroundColor: 'var(--fs-surface-muted)',
                  borderColor: 'var(--fs-border)',
                }}
              >
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold">{ac.claim}</p>
                  {ac.evidence && (
                    <p style={{ color: 'var(--fs-text-secondary)' }}>{ac.evidence}</p>
                  )}
                </div>
                <Badge
                  tone={
                    ac.status.toUpperCase().includes('TRUE') ||
                    ac.status.toUpperCase().includes('VERIFIED')
                      ? 'real'
                      : 'warn'
                  }
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {ac.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Forensic Stylometry & AI Pipeline Audits (from factcheck.php) */}
      {(report.forensicMetrics ||
        report.entityAudit ||
        report.temporalAudit ||
        report.quotationAudit ||
        report.publisherRating) && (
        <div className="grid gap-6 lg:grid-cols-12">
          {report.forensicMetrics && (
            <div className="lg:col-span-6">
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                    <div>
                      <CardTitle>Stylometry &amp; Credibility Metrics</CardTitle>
                      <CardDescription>
                        Linguistic signals scored by the backend forensic model
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(report.forensicMetrics)
                    .filter(([, val]) => typeof val === 'number')
                    .map(([metricKey, rawVal]) => {
                      const val = Math.min(100, Math.max(0, Number(rawVal)))
                      const isPositive =
                        metricKey === 'credibility' ||
                        metricKey === 'evidenceDensity' ||
                        metricKey === 'factualPrecision' ||
                        metricKey === 'sourceDiversity'
                      const barColor = isPositive
                        ? 'var(--fs-real)'
                        : val >= 55
                          ? 'var(--fs-fake)'
                          : 'var(--fs-warn)'
                      const label = metricKey.replace(/([A-Z])/g, ' $1').trim()
                      return (
                        <div key={metricKey} className="space-y-1 text-xs">
                          <div className="flex items-center justify-between font-semibold">
                            <span className="capitalize">{label}</span>
                            <span className="tabular-nums">{val}%</span>
                          </div>
                          <div
                            className="h-1.5 w-full overflow-hidden rounded-full"
                            style={{ backgroundColor: 'var(--fs-surface-muted)' }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${val}%`, backgroundColor: barColor }}
                            />
                          </div>
                        </div>
                      )
                    })}
                </CardContent>
              </Card>
            </div>
          )}

          {(report.entityAudit ||
            report.temporalAudit ||
            report.quotationAudit ||
            report.publisherRating) && (
            <div className={report.forensicMetrics ? 'lg:col-span-6' : 'lg:col-span-12'}>
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                    <div>
                      <CardTitle>Pipeline Verification Audits</CardTitle>
                      <CardDescription>
                        Entity consistency, temporal checks, quotations &amp; publisher tier
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {report.entityAudit && (
                    <div
                      className="space-y-1 rounded-xl border p-3 text-xs"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <p className="font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
                        Entity Knowledge Audit
                      </p>
                      <Badge tone={report.entityAudit.isContradiction ? 'fake' : 'real'}>
                        {report.entityAudit.auditStatus}
                      </Badge>
                    </div>
                  )}

                  {report.temporalAudit && (() => {
                    const recycled = Boolean(
                      report.temporalAudit.isRecycledOldNews ??
                        report.temporalAudit.isRecycled
                    )
                    const label =
                      report.temporalAudit.temporalVerdict ||
                      (recycled ? 'RECYCLED_CONTENT' : 'CURRENT_TIMEFRAME')
                    return (
                      <div
                        className="space-y-1.5 rounded-xl border p-3 text-xs"
                        style={{
                          backgroundColor: 'var(--fs-surface-muted)',
                          borderColor: 'var(--fs-border)',
                        }}
                      >
                        <p
                          className="inline-flex items-center gap-1 font-bold uppercase"
                          style={{ color: 'var(--fs-text-tertiary)' }}
                        >
                          <Clock className="h-3 w-3" /> Temporal Audit
                        </p>
                        <div>
                          <Badge tone={recycled ? 'warn' : 'real'}>
                            {label}
                            {report.temporalAudit.confidence !== undefined
                              ? ` (${report.temporalAudit.confidence}%)`
                              : ''}
                          </Badge>
                        </div>
                        {report.temporalAudit.temporalAuditExplanation && (
                          <p style={{ color: 'var(--fs-text-secondary)' }}>
                            {report.temporalAudit.temporalAuditExplanation}
                          </p>
                        )}
                      </div>
                    )
                  })()}

                  {report.quotationAudit && (() => {
                    const qLabel =
                      report.quotationAudit.attributionStatus ||
                      report.quotationAudit.verdict ||
                      'CHECKED'
                    const qCount =
                      report.quotationAudit.directQuotesCount ??
                      report.quotationAudit.quotesFound ??
                      0
                    return (
                      <div
                        className="space-y-1 rounded-xl border p-3 text-xs"
                        style={{
                          backgroundColor: 'var(--fs-surface-muted)',
                          borderColor: 'var(--fs-border)',
                        }}
                      >
                        <p
                          className="inline-flex items-center gap-1 font-bold uppercase"
                          style={{ color: 'var(--fs-text-tertiary)' }}
                        >
                          <Quote className="h-3 w-3" /> Quotation Audit
                        </p>
                        <p className="font-bold">{qLabel}</p>
                        <p style={{ color: 'var(--fs-text-secondary)' }}>
                          {report.quotationAudit.auditSummary ||
                            `${qCount} direct quotation(s) extracted for attribution review.`}
                        </p>
                      </div>
                    )
                  })()}

                  {report.publisherRating && (
                    <div
                      className="space-y-1 rounded-xl border p-3 text-xs"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <p className="font-bold uppercase" style={{ color: 'var(--fs-text-tertiary)' }}>
                        Publisher Rating
                      </p>
                      <p className="font-bold">
                        {report.publisherRating.tier} · {report.publisherRating.factuality}
                      </p>
                      <p style={{ color: 'var(--fs-text-secondary)' }}>
                        Credibility: {Math.round(report.publisherRating.credibilityScore)} / 100
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Live Citations / Verified Sources */}
      {(report.sources.length > 0 || report.verifiedSources.length > 0) && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
              <CardTitle>Verified Sources &amp; Live Wire Citations</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {report.sources.map((src, idx) => {
              const href = resolveSafeImageUrl(src.url)
              return (
                <div
                  key={`${idx}-${src.url}`}
                  className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{src.title || src.publisher}</p>
                    <p className="text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
                      {src.publisher} {src.timestamp ? `· ${src.timestamp}` : ''}
                    </p>
                  </div>
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-bold hover:underline"
                      style={{ color: 'var(--fs-primary)' }}
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )
            })}

            {report.sources.length === 0 &&
              report.verifiedSources.map((src, idx) => {
                const href = extractSafeHref(src)
                return (
                  <div
                    key={`${idx}-${src.slice(0, 16)}`}
                    className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate font-medium">{src}</span>
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-bold hover:underline"
                        style={{ color: 'var(--fs-primary)' }}
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )
              })}
          </CardContent>
        </Card>
      )}

      <DebunkCardModal
        open={debunkOpen}
        onClose={() => setDebunkOpen(false)}
        report={report}
      />
    </div>
  )
}
