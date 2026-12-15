import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ExternalLink,
  Flag,
  MessageSquarePlus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  EmptyState,
  Input,
  SectionErrorBanner,
  SegmentedTabs,
  Select,
  Skeleton,
  Textarea,
} from '@/components'
import { useAuth, useDebouncedValue, useToast } from '@/hooks'
import {
  batchCheckDomains,
  getTrustedSources,
  isApiError,
  mutateDomainWatchlist,
  submitFeedback,
} from '@/services'
import type { DomainTrustStatus, TrustedSource } from '@/types'
import {
  deriveSiteFaviconUrl,
  getPublisherMonogram,
  normalizeDomain,
  resolveSafeImageUrl,
} from '@/utilities'

function SourceAvatar({ src }: { src: TrustedSource }) {
  const [imgFailed, setImgFailed] = useState(false)
  const resolved = resolveSafeImageUrl(src.iconUrl) || deriveSiteFaviconUrl(src.url)

  if (!resolved || imgFailed) {
    return (
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold"
        style={{
          backgroundColor: 'var(--fs-primary-soft)',
          color: 'var(--fs-primary)',
        }}
      >
        {getPublisherMonogram(src.name)}
      </span>
    )
  }

  return (
    <span
      className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1.5"
      style={{
        backgroundColor: 'var(--fs-surface-muted)',
        borderColor: 'var(--fs-border)',
      }}
    >
      <img
        src={resolved}
        alt={`${src.name} icon`}
        width={32}
        height={32}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-contain"
        onError={() => setImgFailed(true)}
      />
    </span>
  )
}

export function TrustedSourcesPage() {
  const { isAuthenticated } = useAuth()
  const { showToast } = useToast()

  const [sources, setSources] = useState<TrustedSource[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebouncedValue(searchQuery, 200)
  const [watchlistMap, setWatchlistMap] = useState<Record<string, DomainTrustStatus>>({})
  const [mutatingDomain, setMutatingDomain] = useState<string | null>(null)

  // Feedback modal
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackType, setFeedbackType] = useState<'OTHER' | 'INACCURATE_SOURCE'>('OTHER')
  const [feedbackText, setFeedbackText] = useState('')
  const [sendingFeedback, setSendingFeedback] = useState(false)

  const loadSources = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await getTrustedSources()
      const list = res.sources ?? []
      setSources(list)

      if (isAuthenticated && list.length > 0) {
        const domains = list.map((s) => normalizeDomain(s.url)).filter(Boolean)
        if (domains.length > 0) {
          const batchRes = await batchCheckDomains(domains).catch(() => null)
          if (batchRes?.results) {
            setWatchlistMap(batchRes.results)
          }
        }
      }
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Unable to load trusted sources directory.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadSources()
    })
    return () => {
      active = false
    }
  }, [loadSources])

  const categories = useMemo(() => {
    const unique = Array.from(new Set(sources.map((s) => s.category).filter(Boolean)))
    return ['All', ...unique]
  }, [sources])

  const filteredSources = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return sources.filter((src) => {
      const catMatch = selectedCategory === 'All' || src.category === selectedCategory
      const textMatch =
        !q ||
        src.name.toLowerCase().includes(q) ||
        src.description.toLowerCase().includes(q) ||
        src.category.toLowerCase().includes(q) ||
        src.url.toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [sources, selectedCategory, debouncedSearch])

  const handleToggleTrustDomain = async (src: TrustedSource) => {
    const domain = normalizeDomain(src.url)
    if (!domain || !isAuthenticated) return
    const current = watchlistMap[domain] || 'NEUTRAL'
    const action = current === 'TRUSTED' ? 'remove' : 'add'
    setMutatingDomain(domain)
    try {
      await mutateDomainWatchlist({
        domain,
        rule_type: 'TRUSTED',
        action,
      })
      setWatchlistMap((prev) => ({
        ...prev,
        [domain]: action === 'add' ? 'TRUSTED' : 'NEUTRAL',
      }))
      showToast({
        variant: action === 'add' ? 'success' : 'info',
        title: action === 'add' ? 'Added to trusted watchlist' : 'Removed rule',
        description: `${domain} updated in your domain watchlist.`,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Watchlist update failed',
        description: isApiError(err) ? err.message : 'Unable to update watchlist.',
      })
    } finally {
      setMutatingDomain(null)
    }
  }

  const handleSubmitFeedback = async (e: FormEvent) => {
    e.preventDefault()
    const clean = feedbackText.trim()
    if (clean.length < 5) {
      showToast({
        variant: 'warning',
        title: 'Provide details',
        description: 'Enter at least 5 characters explaining your source suggestion or report.',
      })
      return
    }
    setSendingFeedback(true)
    try {
      const res = await submitFeedback({
        feedback_type: feedbackType,
        comment: clean,
      })
      setFeedbackOpen(false)
      setFeedbackText('')
      showToast({
        variant: 'success',
        title: 'Feedback submitted',
        description: res.message,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Feedback failed',
        description: isApiError(err) ? err.message : 'Unable to submit feedback.',
      })
    } finally {
      setSendingFeedback(false)
    }
  }

  return (
    <div className="fs-animate-in space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--fs-real-soft)',
                color: 'var(--fs-real)',
              }}
            >
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Trusted Sources &amp; Verified Fact-Check Directory
              </h1>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                Accredited international wire agencies, public policy monitors, and verified journalism portals queried from MySQL.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setFeedbackOpen(true)}
              leftIcon={<MessageSquarePlus className="h-3.5 w-3.5" />}
            >
              Suggest / Report Source
            </Button>
            <Button
              size="sm"
              variant="outline"
              isLoading={isLoading}
              onClick={() => {
                void loadSources()
              }}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <Input
              placeholder="Search sources by name, domain, or description..."
              leftIcon={<Search className="h-4 w-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {categories.length > 1 && (
            <div className="max-w-full overflow-x-auto">
              <SegmentedTabs<string>
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={categories.map((cat) => ({ value: cat, label: cat }))}
              />
            </div>
          )}
        </div>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <Skeleton key={idx} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <SectionErrorBanner
          message={error}
          onRetry={() => {
            void loadSources()
          }}
        />
      ) : filteredSources.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-5 w-5" />}
          title="No matching sources found"
          description="Clear the search filter or choose 'All' categories to view all verified portals."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSources.map((src) => {
            const domain = normalizeDomain(src.url)
            const trustState = watchlistMap[domain] || 'NEUTRAL'
            const safeSiteHref = resolveSafeImageUrl(src.url)

            return (
              <Card
                key={src.id}
                className="fs-surface-hover flex h-full flex-col justify-between gap-4"
              >
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <SourceAvatar src={src} />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold">{src.name}</h3>
                        <p className="truncate text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
                          {domain}
                        </p>
                      </div>
                    </div>

                    <Badge tone="real">
                      <Star className="h-3 w-3 fill-current" />
                      {src.trustRating} / 5
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">{src.category}</Badge>
                    {isAuthenticated && trustState !== 'NEUTRAL' && (
                      <Badge tone={trustState === 'TRUSTED' ? 'accent' : 'fake'}>
                        {trustState === 'TRUSTED' ? 'In Your Watchlist' : 'Flagged by You'}
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                    {src.description}
                  </p>
                </CardContent>

                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                  style={{ borderColor: 'var(--fs-border)' }}
                >
                  {safeSiteHref ? (
                    <a
                      href={safeSiteHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold hover:underline"
                      style={{ color: 'var(--fs-primary)' }}
                    >
                      Visit Portal <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                      Verified Portal
                    </span>
                  )}

                  {isAuthenticated && (
                    <Button
                      size="sm"
                      variant={trustState === 'TRUSTED' ? 'secondary' : 'outline'}
                      isLoading={mutatingDomain === domain}
                      onClick={() => {
                        void handleToggleTrustDomain(src)
                      }}
                      leftIcon={<Flag className="h-3 w-3" />}
                    >
                      {trustState === 'TRUSTED' ? 'Trusted ✓' : 'Trust Domain'}
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title="Suggest Source or Report Issue"
        description="Submit directly to the FactScan moderation queue via api/feedback.php."
        size="sm"
      >
        <form onSubmit={handleSubmitFeedback} className="space-y-4">
          <Select
            label="Submission Type"
            value={feedbackType}
            onChange={(e) =>
              setFeedbackType(e.target.value as 'OTHER' | 'INACCURATE_SOURCE')
            }
            options={[
              { value: 'OTHER', label: 'Suggest Verified News Source' },
              { value: 'INACCURATE_SOURCE', label: 'Report Inaccurate Source / Data' },
            ]}
          />
          <Textarea
            label="Details"
            placeholder="Share publisher domain, verification note, or correction details..."
            rows={4}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            disabled={sendingFeedback}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setFeedbackOpen(false)}
              disabled={sendingFeedback}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={sendingFeedback}>
              Submit Feedback
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
