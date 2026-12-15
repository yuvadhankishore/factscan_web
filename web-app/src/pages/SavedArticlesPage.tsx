import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bookmark,
  ExternalLink,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  EmptyState,
  Input,
  SectionErrorBanner,
  SegmentedTabs,
  Skeleton,
  VerdictBadge,
} from '@/components'
import { useDebouncedValue, useToast } from '@/hooks'
import { getSavedArticles, isApiError, removeSavedArticle } from '@/services'
import type { SavedArticle } from '@/types'
import { cacheAnalysisReport, fromSavedArticle } from '@/utilities'

type SavedFilter = 'all' | 'real' | 'fake'

export function SavedArticlesPage() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [articles, setArticles] = useState<SavedArticle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebouncedValue(searchQuery, 200)
  const [filter, setFilter] = useState<SavedFilter>('all')

  const [removeTarget, setRemoveTarget] = useState<SavedArticle | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)

  const loadSaved = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await getSavedArticles()
      setArticles(res.savedArticles ?? [])
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Unable to load saved bookmarks.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadSaved()
    })
    return () => {
      active = false
    }
  }, [loadSaved])

  const filteredArticles = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return articles.filter((item) => {
      const verdictMatch =
        filter === 'all' ||
        (filter === 'real' && item.isReal) ||
        (filter === 'fake' && !item.isReal)
      const textMatch =
        !q ||
        item.headline.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.publisher.toLowerCase().includes(q)
      return verdictMatch && textMatch
    })
  }, [articles, filter, debouncedSearch])

  const handleConfirmRemove = async () => {
    if (!removeTarget) return
    setIsRemoving(true)
    try {
      await removeSavedArticle(removeTarget.id)
      setArticles((prev) => prev.filter((a) => a.id !== removeTarget.id))
      setRemoveTarget(null)
      showToast({
        variant: 'info',
        title: 'Bookmark removed',
        description: 'Article removed from Saved Articles.',
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Could not remove bookmark',
        description: isApiError(err) ? err.message : 'Server rejected bookmark deletion.',
      })
      setRemoveTarget(null)
    } finally {
      setIsRemoving(false)
    }
  }

  const openReport = (item: SavedArticle) => {
    const report = fromSavedArticle(item)
    cacheAnalysisReport(report)
    navigate(`/analysis/${item.id}`, { state: { report } })
  }

  return (
    <div className="fs-animate-in space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--fs-primary-soft)',
                color: 'var(--fs-primary)',
              }}
            >
              <Bookmark className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Saved Articles &amp; Evidence Bookmarks
              </h1>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                Keep important fact-check reports, consensus ratings, and debunked sources bookmarked in MySQL ({articles.length} saved).
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant="secondary"
            isLoading={isLoading}
            onClick={() => {
              void loadSaved()
            }}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh Bookmarks
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <Input
              placeholder="Search bookmarked headlines, summaries, or publishers..."
              leftIcon={<Search className="h-4 w-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <SegmentedTabs<SavedFilter>
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'real', label: 'Verified Real' },
              { value: 'fake', label: 'Flagged Fake' },
            ]}
          />
        </div>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <SectionErrorBanner
          message={error}
          onRetry={() => {
            void loadSaved()
          }}
        />
      ) : filteredArticles.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-5 w-5" />}
          title="No saved articles yet"
          description="Bookmark verified checks from Verification History or full analysis reports to pin them here."
          action={
            <Link to="/history">
              <Button>Browse Verification History</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredArticles.map((item) => (
            <Card
              key={item.bookmarkId || item.id}
              className="fs-surface-hover flex h-full flex-col justify-between gap-4"
            >
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <VerdictBadge
                    verdict={item.isReal ? 'REAL' : 'FAKE'}
                    confidence={item.confidence}
                  />
                  <div className="flex items-center gap-1.5">
                    <Badge tone="neutral">{item.inputType || 'CLAIM'}</Badge>
                    <Badge tone="accent">
                      Consensus {Math.round(item.consensusScore)}%
                    </Badge>
                  </div>
                </div>

                <h3 className="text-base font-bold leading-snug">{item.headline}</h3>
                <p
                  className="line-clamp-3 text-xs leading-relaxed"
                  style={{ color: 'var(--fs-text-secondary)' }}
                >
                  {item.summary}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
                  <span>Publisher: {item.publisher}</span>
                  <span>Corroborating: {item.corroboratingCount}</span>
                  <span>Refuting: {item.refutingCount}</span>
                </div>
              </CardContent>

              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                style={{ borderColor: 'var(--fs-border)' }}
              >
                <span className="text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
                  {item.timestamp}
                </span>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openReport(item)}
                    leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                  >
                    Open Report
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setRemoveTarget(item)}
                    aria-label="Remove bookmark"
                    title="Remove Bookmark"
                  >
                    <Trash2 className="h-4 w-4" style={{ color: 'var(--fs-fake)' }} />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => {
          if (!isRemoving) setRemoveTarget(null)
        }}
        onConfirm={() => {
          void handleConfirmRemove()
        }}
        title="Remove bookmarked article?"
        message={
          removeTarget
            ? `Remove "${removeTarget.headline}" from your Saved Articles collection?`
            : ''
        }
        confirmLabel="Remove Bookmark"
        danger
        isLoading={isRemoving}
      />
    </div>
  )
}
