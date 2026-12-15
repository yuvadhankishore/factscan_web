import type {
  AnalyzeResponse,
  AnalyzeSourceItem,
  AtomicClaim,
  CrossSourceArticle,
  EntityAudit,
  FactCheckResponse,
  ForensicMetrics,
  HistoryItem,
  MultiSourceConsensus,
  PublisherRating,
  QuotationAudit,
  SavedArticle,
  TemporalAudit,
  TrendingClaim,
  UrlForensicsBlock,
} from '@/types'
import { readStoredJson, writeStoredJson } from '@/utilities'

const RECENT_REPORTS_KEY = 'factscan_recent_reports'
const MAX_CACHED_REPORTS = 15

export interface UnifiedAnalysisReport {
  id: number | string
  headline: string
  publisher: string
  verdict: string
  isReal: boolean
  confidence: number
  timestamp: string
  summary: string
  whyThisResult: string
  verdictJustification: string
  reasoningSteps: string[]
  keyFindings: string[]
  warningSignals: string[]
  verifiedSources: string[]
  sources: AnalyzeSourceItem[]
  engine?: string
  groundingUsed?: boolean
  freshness?: string
  temporalAnchor?: string
  urlForensics?: UrlForensicsBlock | null
  viralSpreadCount?: number
  isViralHoax?: boolean
  clusterWarning?: string
  userDomainTrust?: string
  forensicMetrics?: ForensicMetrics | null
  multiSourceConsensus?: MultiSourceConsensus | null
  crossSourceArticles?: CrossSourceArticle[]
  atomicClaims?: AtomicClaim[]
  quotationAudit?: QuotationAudit | null
  temporalAudit?: TemporalAudit | null
  publisherRating?: PublisherRating | null
  entityAudit?: EntityAudit | null
  persistedInHistory?: boolean
  isSaved?: boolean
  inputQuery?: string
  inputType?: string
}

export function fromAnalyzeResponse(
  res: AnalyzeResponse,
  inputQuery?: string,
  inputType?: string
): UnifiedAnalysisReport {
  return {
    id: res.id ?? res.result?.id ?? Date.now(),
    headline: res.headline || res.result?.headline || 'Analyzed Claim',
    publisher: res.publisher || res.result?.publisher || 'FactScan AI Engine',
    verdict: res.verdict || (res.isReal ? 'REAL' : 'FAKE'),
    isReal: res.isReal,
    confidence: res.confidenceScore ?? res.result?.confidence ?? 0,
    timestamp: res.timestamp || res.result?.timestamp || 'Just now',
    summary: res.summary || res.result?.summary || '',
    whyThisResult: res.whyThisResult || res.result?.whyThisResult || res.summary,
    verdictJustification:
      res.verdictJustification || res.result?.verdictJustification || res.summary,
    reasoningSteps:
      res.reasoningSteps?.length > 0
        ? res.reasoningSteps
        : res.reasoning?.length > 0
          ? res.reasoning
          : [],
    keyFindings: res.result?.keyFindings ?? res.reasoning ?? [],
    warningSignals: res.result?.warningSignals ?? [],
    verifiedSources: res.result?.verifiedSources ?? [],
    sources: res.sources ?? [],
    engine: res.engine || res.reasoningEngine,
    groundingUsed: res.groundingUsed,
    freshness: res.freshness || res.result?.freshness,
    temporalAnchor: res.temporalAnchor || res.result?.temporalAnchor,
    urlForensics: res.url_forensics ?? res.result?.url_forensics ?? null,
    viralSpreadCount: res.viralSpreadCount ?? res.result?.viralSpreadCount,
    isViralHoax: res.isViralHoax ?? res.result?.isViralHoax,
    clusterWarning: res.clusterWarning ?? res.result?.clusterWarning,
    userDomainTrust: res.userDomainTrust ?? res.result?.userDomainTrust,
    persistedInHistory: Boolean(res.persistedInHistory),
    isSaved: false,
    inputQuery,
    inputType,
  }
}

export function fromFactCheckResponse(
  res: FactCheckResponse,
  inputQuery?: string,
  inputType?: string
): UnifiedAnalysisReport {
  const r = res.result
  return {
    id: r.id,
    headline: r.headline,
    publisher: r.publisher,
    verdict: r.verdict || (r.isReal ? 'REAL' : 'FAKE'),
    isReal: r.isReal,
    confidence: r.confidence,
    timestamp: r.timestamp,
    summary: r.summary,
    whyThisResult: r.whyThisResult || r.verdictJustification || r.summary,
    verdictJustification: r.verdictJustification || r.summary,
    reasoningSteps: r.reasoningSteps ?? [],
    keyFindings: r.keyFindings ?? [],
    warningSignals: r.warningSignals ?? [],
    verifiedSources: r.verifiedSources ?? [],
    sources: [],
    engine: res.analysisEngine,
    forensicMetrics: r.forensicMetrics ?? null,
    multiSourceConsensus: r.multiSourceConsensus ?? null,
    crossSourceArticles: r.crossSourceArticles ?? [],
    atomicClaims: r.atomicClaims ?? [],
    quotationAudit: r.quotationAudit ?? null,
    temporalAudit: r.temporalAudit ?? null,
    publisherRating: r.publisherRating ?? null,
    entityAudit: r.entityAudit ?? null,
    persistedInHistory: true,
    isSaved: r.isSaved,
    inputQuery,
    inputType: inputType || 'TEXT_CLAIM',
  }
}

export function fromHistoryItem(item: HistoryItem): UnifiedAnalysisReport {
  return {
    id: item.id,
    headline: item.headline,
    publisher: item.publisher,
    verdict: item.isReal ? 'REAL' : 'FAKE',
    isReal: item.isReal,
    confidence: item.confidence,
    timestamp: item.timestamp,
    summary: item.summary,
    whyThisResult: item.whyThisResult,
    verdictJustification: item.verdictJustification,
    reasoningSteps: item.reasoningSteps ?? [],
    keyFindings: [],
    warningSignals: item.warningSignals ?? [],
    verifiedSources: item.verifiedSources ?? [],
    sources: [],
    persistedInHistory: true,
    isSaved: item.isSaved,
    inputQuery: item.claimInput,
    inputType: item.inputType || 'TEXT_CLAIM',
  }
}

export function fromSavedArticle(item: SavedArticle): UnifiedAnalysisReport {
  return {
    id: item.id,
    headline: item.headline,
    publisher: item.publisher,
    verdict: item.isReal ? 'REAL' : 'FAKE',
    isReal: item.isReal,
    confidence: item.confidence,
    timestamp: item.timestamp,
    summary: item.summary,
    whyThisResult: item.whyThisResult,
    verdictJustification: item.verdictJustification,
    reasoningSteps: item.reasoningSteps ?? [],
    keyFindings: [],
    warningSignals: item.warningSignals ?? [],
    verifiedSources: item.verifiedSources ?? [],
    sources: [],
    multiSourceConsensus: item.multiSourceConsensus,
    persistedInHistory: true,
    isSaved: true,
    inputType: item.inputType,
  }
}

export function fromTrendingClaim(item: TrendingClaim): UnifiedAnalysisReport {
  return {
    id: item.id,
    headline: item.headline,
    publisher: item.publisher,
    verdict: item.verdict || (item.isReal ? 'REAL' : 'FAKE'),
    isReal: item.isReal,
    confidence: item.confidence,
    timestamp: item.timestamp,
    summary: item.summary,
    whyThisResult: item.multiSourceSummary || item.summary,
    verdictJustification: item.summary,
    reasoningSteps: item.keyFindings ?? [],
    keyFindings: item.keyFindings ?? [],
    warningSignals: [],
    verifiedSources: [],
    sources: [],
    multiSourceConsensus: {
      consensusScore: item.consensusScore,
      corroboratingCount: item.corroboratingCount,
      refutingCount: item.refutingCount,
      consensusVerdict: item.consensusVerdict,
      summary: item.multiSourceSummary,
    },
    persistedInHistory: false,
  }
}

export function cacheAnalysisReport(report: UnifiedAnalysisReport): void {
  if (typeof window === 'undefined') return
  const existing = readStoredJson<UnifiedAnalysisReport[]>(RECENT_REPORTS_KEY, [])
  const next = [
    report,
    ...existing.filter((item) => String(item.id) !== String(report.id)),
  ].slice(0, MAX_CACHED_REPORTS)
  try {
    sessionStorage.setItem(RECENT_REPORTS_KEY, JSON.stringify(next))
  } catch {
    writeStoredJson(RECENT_REPORTS_KEY, next)
  }
}

export function getCachedAnalysisReport(
  id: string
): UnifiedAnalysisReport | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(RECENT_REPORTS_KEY)
    if (raw) {
      const list = JSON.parse(raw) as UnifiedAnalysisReport[]
      const found = list.find((item) => String(item.id) === String(id))
      if (found) return found
    }
  } catch {
    // fallback below
  }
  const lsList = readStoredJson<UnifiedAnalysisReport[]>(RECENT_REPORTS_KEY, [])
  return lsList.find((item) => String(item.id) === String(id)) ?? null
}
