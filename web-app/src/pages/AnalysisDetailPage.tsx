import { useEffect, useState } from 'react'
import { ArrowLeft, FileSearch } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Button,
  EmptyState,
  FactCheckResultSkeleton,
  ForensicReportView,
} from '@/components'
import { useAuth } from '@/hooks'
import { getHistory, getSavedArticles, getTrendingClaims, isApiError } from '@/services'
import {
  fromHistoryItem,
  fromSavedArticle,
  fromTrendingClaim,
  getCachedAnalysisReport,
  type UnifiedAnalysisReport,
} from '@/utilities'

function AnalysisDetailContent({
  reportId,
  initialReport,
}: {
  reportId: string
  initialReport: UnifiedAnalysisReport | null
}) {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [report, setReport] = useState<UnifiedAnalysisReport | null>(initialReport)
  const [isLoading, setIsLoading] = useState<boolean>(initialReport === null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialReport !== null) return
    let cancelled = false

    const hydrate = async () => {
      try {
        if (isAuthenticated) {
          const [histRes, savedRes] = await Promise.all([
            getHistory({ page: 1, limit: 50 }).catch(() => null),
            getSavedArticles().catch(() => null),
          ])
          if (cancelled) return

          const histHit = histRes?.history?.find(
            (h) => String(h.id) === String(reportId)
          )
          if (histHit) {
            setReport(fromHistoryItem(histHit))
            return
          }

          const savedHit = savedRes?.savedArticles?.find(
            (s) =>
              String(s.id) === String(reportId) ||
              String(s.bookmarkId) === String(reportId)
          )
          if (savedHit) {
            setReport(fromSavedArticle(savedHit))
            return
          }
        }

        const trendRes = await getTrendingClaims().catch(() => null)
        if (cancelled) return
        const trendHit = trendRes?.trending?.find(
          (t) => String(t.id) === String(reportId)
        )
        if (trendHit) {
          setReport(fromTrendingClaim(trendHit))
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            isApiError(err)
              ? err.message
              : 'Unable to fetch verification report from server.'
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void hydrate()
    return () => {
      cancelled = true
    }
  }, [initialReport, isAuthenticated, reportId])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back
        </Button>

        <div className="flex items-center gap-2">
          <Link to="/verify/url">
            <Button size="sm" variant="secondary">
              Verify New URL
            </Button>
          </Link>
          <Link to="/verify/upload">
            <Button size="sm" variant="secondary">
              Upload Document
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <FactCheckResultSkeleton />
      ) : error ? (
        <EmptyState
          icon={<FileSearch className="h-5 w-5" />}
          title="Unable to load report"
          description={error}
          action={
            <Link to="/dashboard">
              <Button>Return to Dashboard</Button>
            </Link>
          }
        />
      ) : !report ? (
        <EmptyState
          icon={<FileSearch className="h-5 w-5" />}
          title="Verification report not found"
          description="This report may belong to an expired ephemeral session or another user account."
          action={
            <Link to="/verify/url">
              <Button>Run Fresh Verification</Button>
            </Link>
          }
        />
      ) : (
        <ForensicReportView report={report} />
      )}
    </div>
  )
}

export function AnalysisDetailPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const stateReport =
    (location.state as { report?: UnifiedAnalysisReport } | null)?.report ??
    getCachedAnalysisReport(id)

  return (
    <AnalysisDetailContent
      key={id}
      reportId={id}
      initialReport={stateReport}
    />
  )
}
