import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  History,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  Input,
  SectionErrorBanner,
  SegmentedTabs,
  VerdictBadge,
  type TableColumn,
} from '@/components'
import { useDebouncedValue, useToast } from '@/hooks'
import {
  clearAllHistory,
  deleteHistoryItem,
  getHistory,
  isApiError,
  removeSavedArticle,
  saveArticle,
} from '@/services'
import type { HistoryItem } from '@/types'
import { cacheAnalysisReport, fromHistoryItem } from '@/utilities'

type VerdictFilter = 'all' | 'real' | 'fake'

const PAGE_SIZE = 10

function escapeCsvCell(val: string | number): string {
  const clean = String(val ?? '')
    .replace(/\r/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/"/g, '""')
  return `"${clean}"`
}

function downloadBlobFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function HistoryPage() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [items, setItems] = useState<HistoryItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [verdict, setVerdict] = useState<VerdictFilter>('all')
  const [searchDraft, setSearchDraft] = useState('')
  const debouncedSearch = useDebouncedValue(searchDraft, 220)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<HistoryItem | null>(null)
  const [clearAllOpen, setClearAllOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const trimmedSearch = debouncedSearch.trim()

  const loadHistory = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      // Filter client-side across up to 50 fetched items (so summary text matches too, matching Android HistoryViewModel).
      const res = await getHistory({
        page: trimmedSearch ? 1 : page,
        limit: trimmedSearch ? 50 : PAGE_SIZE,
        verdict,
      })
      setItems(res.history ?? [])
      setTotal(res.total ?? 0)
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Unable to load verification history.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, verdict, trimmedSearch])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      void loadHistory()
    })
    return () => {
      active = false
    }
  }, [loadHistory])

  const visibleItems = useMemo(() => {
    const q = trimmedSearch.toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.headline.toLowerCase().includes(q) ||
        item.claimInput.toLowerCase().includes(q) ||
        item.publisher.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
    )
  }, [items, trimmedSearch])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handleToggleSave = async (row: HistoryItem) => {
    setTogglingId(row.id)
    try {
      if (row.isSaved) {
        await removeSavedArticle(row.id)
        setItems((prev) =>
          prev.map((item) =>
            item.id === row.id ? { ...item, isSaved: false } : item
          )
        )
        showToast({
          variant: 'info',
          title: 'Bookmark removed',
          description: 'Removed from Saved Articles.',
        })
      } else {
        await saveArticle(row.id)
        setItems((prev) =>
          prev.map((item) =>
            item.id === row.id ? { ...item, isSaved: true } : item
          )
        )
        showToast({
          variant: 'success',
          title: 'Article bookmarked',
          description: 'Added to Saved Articles.',
        })
      }
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Bookmark failed',
        description: isApiError(err) ? err.message : 'Unable to update bookmark.',
      })
    } finally {
      setTogglingId(null)
    }
  }

  const handleConfirmDeleteOne = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteHistoryItem(deleteTarget.id)
      setDeleteTarget(null)
      showToast({
        variant: 'info',
        title: 'Record deleted',
        description: 'Verification entry removed from MySQL history.',
      })
      void loadHistory()
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        description: isApiError(err) ? err.message : 'Unable to delete record.',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleConfirmClearAll = async () => {
    setIsDeleting(true)
    try {
      const res = await clearAllHistory()
      setClearAllOpen(false)
      setItems([])
      setTotal(0)
      setPage(1)
      showToast({
        variant: 'info',
        title: 'History cleared',
        description: res.message || 'All verification history entries deleted.',
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Clear history failed',
        description: isApiError(err) ? err.message : 'Unable to clear history.',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleExport = async (format: 'csv' | 'json') => {
    setIsExporting(true)
    try {
      const res = await getHistory({
        page: 1,
        limit: 50,
        verdict,
      })
      const q = searchDraft.trim().toLowerCase()
      const records = (res.history ?? []).filter(
        (item) =>
          !q ||
          item.headline.toLowerCase().includes(q) ||
          item.claimInput.toLowerCase().includes(q) ||
          item.publisher.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
      )
      if (records.length === 0) {
        showToast({
          variant: 'info',
          title: 'Nothing to export',
          description: 'No matching verification history records were found.',
        })
        return
      }

      const stamp = new Date().toISOString().slice(0, 10)
      if (format === 'json') {
        downloadBlobFile(
          JSON.stringify(
            { exportedAt: new Date().toISOString(), count: records.length, records },
            null,
            2
          ),
          `factscan_history_${stamp}.json`,
          'application/json;charset=utf-8'
        )
      } else {
        const header = 'ID,Headline,Publisher,InputType,Verdict,Confidence,Timestamp,Summary\r\n'
        const rows = records
          .map((r) =>
            [
              escapeCsvCell(r.id),
              escapeCsvCell(r.headline),
              escapeCsvCell(r.publisher),
              escapeCsvCell(r.inputType || 'TEXT'),
              escapeCsvCell(r.isReal ? 'REAL' : 'FAKE'),
              r.confidence,
              escapeCsvCell(r.timestamp),
              escapeCsvCell(r.summary),
            ].join(',')
          )
          .join('\r\n')
        downloadBlobFile(
          `\uFEFF${header}${rows}`,
          `factscan_history_${stamp}.csv`,
          'text/csv;charset=utf-8'
        )
      }

      showToast({
        variant: 'success',
        title: `Exported ${records.length} records`,
        description: `Downloaded ${format.toUpperCase()} report cleanly.`,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Export failed',
        description: isApiError(err) ? err.message : 'Unable to fetch export records.',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const openReport = (row: HistoryItem) => {
    const report = fromHistoryItem(row)
    cacheAnalysisReport(report)
    navigate(`/analysis/${row.id}`, { state: { report } })
  }

  const columns: TableColumn<HistoryItem>[] = [
    {
      key: 'headline',
      header: 'Claim / Article',
      sortable: true,
      sortValue: (r) => r.headline.toLowerCase(),
      render: (row) => (
        <div className="max-w-md space-y-1">
          <p className="line-clamp-1 font-semibold">{row.headline}</p>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <Badge tone="neutral">{row.inputType || 'TEXT'}</Badge>
            <span style={{ color: 'var(--fs-text-tertiary)' }}>{row.publisher}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'verdict',
      header: 'Verdict',
      sortable: true,
      sortValue: (r) => (r.isReal ? 1 : 0),
      render: (row) => (
        <VerdictBadge
          verdict={row.isReal ? 'REAL' : 'FAKE'}
          confidence={row.confidence}
        />
      ),
    },
    {
      key: 'confidence',
      header: 'Score',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.confidence,
      render: (row) => <span className="tabular-nums font-bold">{row.confidence}%</span>,
    },
    {
      key: 'timestamp',
      header: 'Verified At',
      render: (row) => (
        <span className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
          {row.timestamp}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            size="icon"
            variant="ghost"
            disabled={togglingId === row.id}
            onClick={() => {
              void handleToggleSave(row)
            }}
            aria-label={row.isSaved ? 'Remove bookmark' : 'Save bookmark'}
            title={row.isSaved ? 'Remove bookmark' : 'Save article'}
          >
            {row.isSaved ? (
              <BookmarkCheck className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => openReport(row)}
            aria-label="Open full report"
            title="Open Full Report"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setDeleteTarget(row)}
            aria-label="Delete history record"
            title="Delete Record"
          >
            <Trash2 className="h-4 w-4" style={{ color: 'var(--fs-fake)' }} />
          </Button>
        </div>
      ),
    },
  ]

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
              <History className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Verification History
              </h1>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--fs-text-secondary)' }}>
                Search, filter, inspect, bookmark, delete, or export your persisted MySQL verification checks ({total} total).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              isLoading={isExporting}
              onClick={() => {
                void handleExport('csv')
              }}
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              Export CSV
            </Button>
            <Button
              size="sm"
              variant="secondary"
              isLoading={isExporting}
              onClick={() => {
                void handleExport('json')
              }}
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              Export JSON
            </Button>
            {total > 0 && (
              <Button
                size="sm"
                variant="danger"
                onClick={() => setClearAllOpen(true)}
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              >
                Clear All
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <Input
              placeholder="Search headlines, claims, summaries, or publishers..."
              leftIcon={<Search className="h-4 w-4" />}
              value={searchDraft}
              onChange={(e) => {
                setSearchDraft(e.target.value)
                if (page !== 1) setPage(1)
              }}
            />
          </div>

          <SegmentedTabs<VerdictFilter>
            value={verdict}
            onChange={(next) => {
              setPage(1)
              setVerdict(next)
            }}
            options={[
              { value: 'all', label: 'All' },
              { value: 'real', label: 'Real' },
              { value: 'fake', label: 'Fake' },
            ]}
          />

          <Button
            size="sm"
            variant="ghost"
            isLoading={isLoading}
            onClick={() => {
              void loadHistory()
            }}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </Card>

      {error ? (
        <SectionErrorBanner
          message={error}
          onRetry={() => {
            void loadHistory()
          }}
        />
      ) : (
        <DataTable
          data={visibleItems}
          columns={columns}
          getRowKey={(row) => row.id}
          isLoading={isLoading}
          emptyTitle="No verification history matches"
          emptyDescription="Run a deep scan from Document Upload or URL Forensics to record checks here."
          onRowClick={openReport}
        />
      )}

      {!trimmedSearch && total > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
            Showing page {page} of {totalPages} ({total} total records)
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {items.length === 0 && !isLoading && !error && (
        <div className="flex justify-center">
          <Link to="/verify/upload">
            <Button>Verify &amp; Record a Claim Now</Button>
          </Link>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null)
        }}
        onConfirm={() => {
          void handleConfirmDeleteOne()
        }}
        title="Delete verification record?"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.headline}" from your MySQL history?`
            : ''
        }
        confirmLabel="Delete Record"
        danger
        isLoading={isDeleting}
      />

      <ConfirmDialog
        open={clearAllOpen}
        onClose={() => {
          if (!isDeleting) setClearAllOpen(false)
        }}
        onConfirm={() => {
          void handleConfirmClearAll()
        }}
        title="Clear all verification history?"
        message="This permanently removes every verification record stored for your account in MySQL. Saved bookmarks linked to removed records will also disappear."
        confirmLabel="Clear All History"
        danger
        isLoading={isDeleting}
      />
    </div>
  )
}
