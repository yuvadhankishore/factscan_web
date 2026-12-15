import { ExternalLink, Globe2, Search, ShieldCheck } from 'lucide-react'
import { Badge, Button, ConfidenceRing, Dialog, VerdictBadge } from '@/components/ui'
import { resolveSafeImageUrl } from '@/utilities'

export interface InspectionClaimItem {
  headline: string
  publisher: string
  verdict: string
  isReal: boolean
  confidence: number
  timestamp: string
  summary?: string
  whyThisResult?: string
  reasoningSteps?: string[]
  verifiedSources?: string[]
  category?: string
}

function extractUrlFromSource(sourceText: string): string | null {
  const match = sourceText.match(/https?:\/\/[^\s)]+/i)
  if (!match) return null
  return resolveSafeImageUrl(match[0])
}

export function AnalysisPreviewDialog({
  item,
  onClose,
  onVerifyInToolkit,
}: {
  item: InspectionClaimItem | null
  onClose: () => void
  onVerifyInToolkit?: (claimText: string) => void
}) {
  return (
    <Dialog
      open={Boolean(item)}
      onClose={onClose}
      title={item?.headline || 'Verification Details'}
      description={item ? `${item.publisher} · ${item.timestamp}` : undefined}
      size="lg"
      footer={
        <>
          {item && onVerifyInToolkit && (
            <Button
              variant="secondary"
              leftIcon={<Search className="h-3.5 w-3.5" />}
              onClick={() => {
                onVerifyInToolkit(item.headline)
                onClose()
              }}
            >
              Re-Verify Live Claim
            </Button>
          )}
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      {item && (
        <div className="space-y-5">
          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--fs-surface-muted)',
              borderColor: 'var(--fs-border)',
            }}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <VerdictBadge verdict={item.verdict} confidence={item.confidence} />
                {item.category && <Badge tone="neutral">{item.category}</Badge>}
              </div>
              <p className="text-xs" style={{ color: 'var(--fs-text-secondary)' }}>
                Source / Publisher: <strong>{item.publisher}</strong>
              </p>
            </div>

            <ConfidenceRing
              value={item.confidence}
              verdict={item.verdict}
              size={92}
              label="score"
            />
          </div>

          {item.summary && (
            <div className="space-y-1.5">
              <h4
                className="text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--fs-text-tertiary)' }}
              >
                Executive Summary
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--fs-text-primary)' }}>
                {item.summary}
              </p>
            </div>
          )}

          {item.whyThisResult && item.whyThisResult !== item.summary && (
            <div
              className="rounded-xl border p-3.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--fs-primary-soft)',
                borderColor: 'var(--fs-primary)',
                color: 'var(--fs-text-primary)',
              }}
            >
              <strong className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                Why this verdict:
              </strong>{' '}
              {item.whyThisResult}
            </div>
          )}

          {item.reasoningSteps && item.reasoningSteps.length > 0 && (
            <div className="space-y-2">
              <h4
                className="text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--fs-text-tertiary)' }}
              >
                Reasoning Chain
              </h4>
              <ol className="space-y-2">
                {item.reasoningSteps.map((step, index) => (
                  <li
                    key={`${index}-${step.slice(0, 20)}`}
                    className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                      color: 'var(--fs-text-secondary)',
                    }}
                  >
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {item.verifiedSources && item.verifiedSources.length > 0 && (
            <div className="space-y-2">
              <h4
                className="text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--fs-text-tertiary)' }}
              >
                Referenced Citations
              </h4>
              <div className="space-y-1.5">
                {item.verifiedSources.map((src, idx) => {
                  const href = extractUrlFromSource(src)
                  return (
                    <div
                      key={`${idx}-${src.slice(0, 20)}`}
                      className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                        color: 'var(--fs-text-secondary)',
                      }}
                    >
                      <span className="inline-flex min-w-0 items-center gap-2 truncate">
                        <Globe2 className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{src}</span>
                      </span>
                      {href && (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"
                          style={{ color: 'var(--fs-primary)' }}
                        >
                          Open <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </Dialog>
  )
}
