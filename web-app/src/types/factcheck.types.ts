export type VerdictLabel = 'REAL' | 'FAKE' | 'MISLEADING' | 'UNVERIFIED' | (string & {})

export type AnalyzeInputType = 'TEXT' | 'URL' | 'DOCUMENT'

export type FactCheckInputType =
  | 'URL'
  | 'TEXT_CLAIM'
  | 'DOCUMENT_UPLOAD'
  | 'IMAGE'
  | 'IMAGE_OCR'
  | 'AUDIO'
  | 'AUDIO_TRANSCRIPT'

export type DomainRuleType = 'TRUSTED' | 'FLAGGED'
export type DomainTrustStatus = 'TRUSTED' | 'FLAGGED' | 'NEUTRAL'
export type FeedbackCategory = 'AGREE' | 'DISAGREE' | 'INACCURATE_SOURCE' | 'OTHER'

export interface AnalyzeSourceItem {
  title: string
  url: string
  publisher: string
  timestamp?: string
  isLive?: boolean
}

export interface UrlForensicsBlock {
  domain: string
  domain_age: string
  domain_age_days: number | null
  publisher_status: string
  https_secure: boolean
  scrape_status: string
  clickbait_risk: string
  cross_source_match: string
}

export interface AnalyzeEmbeddedResult {
  id: number
  headline: string
  publisher: string
  verdict: VerdictLabel
  isReal: boolean
  confidence: number
  engine?: string
  reasoningEngine?: string
  isLiveWire?: boolean
  freshness?: string
  temporalAnchor?: string
  timestamp: string
  viralSpreadCount: number
  isViralHoax: boolean
  clusterWarning: string
  userDomainTrust: DomainTrustStatus | string
  url_forensics: UrlForensicsBlock | null
  summary: string
  whyThisResult: string
  verdictJustification: string
  reasoningSteps: string[]
  keyFindings: string[]
  warningSignals: string[]
  verifiedSources: string[]
}

export interface AnalyzeRequestPayload {
  type?: AnalyzeInputType
  input?: string
  text?: string
  claim?: string
  url?: string
  source?: string
  refresh?: boolean
}

export interface AnalyzeResponse {
  success: boolean
  verdict: VerdictLabel
  confidenceScore: number
  summary: string
  reasoning: string[]
  sources: AnalyzeSourceItem[]
  headline: string
  publisher: string
  isReal: boolean
  whyThisResult: string
  verdictJustification: string
  reasoningSteps: string[]
  engine: string
  reasoningEngine: string
  groundingUsed: boolean
  isLiveWire: boolean
  freshness: string
  temporalAnchor: string
  timestamp: string
  viralSpreadCount: number
  isViralHoax: boolean
  clusterWarning: string
  userDomainTrust: DomainTrustStatus | string
  url_forensics: UrlForensicsBlock | null
  cached?: boolean
  id?: number
  persistedInHistory?: boolean
  result: AnalyzeEmbeddedResult
}

export interface MultiSourceConsensus {
  consensusScore: number
  corroboratingCount: number
  refutingCount: number
  neutralCount?: number
  consensusVerdict?: string
  verdict?: string
  summary?: string
}

export interface CrossSourceArticle {
  title: string
  publisher: string
  url: string
  stance?: 'CORROBORATING' | 'REFUTING' | 'NEUTRAL' | string
  snippet?: string
  publishedAt?: string
}

export interface ForensicMetrics {
  emotionalManipulation?: number
  sensationalism?: number
  factualPrecision?: number
  sourceDiversity?: number
  [key: string]: number | string | undefined
}

export interface AtomicClaim {
  claim: string
  status: string
  evidence?: string
}

export interface QuotationAudit {
  quotesFound?: number
  directQuotesCount?: number
  verdict?: string
  attributionStatus?: string
  auditSummary?: string
  hasAnonymousSources?: boolean
  credibilityImpact?: number
}

export interface TemporalAudit {
  isRecycled?: boolean
  isRecycledOldNews?: boolean
  hasBreakingFraming?: boolean
  currentBaselineYear?: number
  temporalVerdict?: string
  temporalAuditExplanation?: string
  confidence?: number
}

export interface PublisherRating {
  domain: string
  tier: string
  factuality: string
  credibilityScore: number
}

export interface EntityAudit {
  isContradiction: boolean
  entityType: string
  auditStatus: string
}

export interface FactCheckRequestPayload {
  input?: string
  claim?: string
  text?: string
  url?: string
  type?: FactCheckInputType
  image_data?: string
  mime_type?: string
}

export interface FactCheckResult {
  id: number
  headline: string
  publisher: string
  verdict: VerdictLabel
  isReal: boolean
  confidence: number
  timestamp: string
  isSaved: boolean
  summary: string
  whyThisResult: string
  verdictJustification: string
  reasoningSteps: string[]
  keyFindings: string[]
  warningSignals: string[]
  forensicMetrics: ForensicMetrics
  corroboratedSources: string[]
  verifiedSources: string[]
  crossSourceArticles: CrossSourceArticle[]
  multiSourceConsensus: MultiSourceConsensus
  atomicClaims: AtomicClaim[]
  quotationAudit: QuotationAudit
  temporalAudit: TemporalAudit
  publisherRating: PublisherRating
  entityAudit: EntityAudit
}

export interface FactCheckResponse {
  success: boolean
  analysisEngine: string
  result: FactCheckResult
}

export interface MultiSourceCheckPayload {
  claim: string
  maxSources?: number
}

export interface MultiSourceCheckResponse {
  success: boolean
  timestamp: string
  claim: string
  entityFactAudit: {
    isContradiction: boolean
    engine: string
    summary: string
    headline: string
  } | null
  whyThisResult: string
  verdictJustification: string
  multiSourceConsensus: MultiSourceConsensus
  crossSourceArticles: CrossSourceArticle[]
  articleCount: number
}

export interface KnowledgeSearchResponse {
  success: boolean
  query: string
  found: boolean
  data?: Record<string, unknown>
  message?: string
}

export interface ChatHistoryMessage {
  role: 'user' | 'assistant' | 'model'
  content: string
}

export interface ChatContextPayload {
  type?: string
  url?: string
  text?: string
  content?: string
}

export interface ChatRequestPayload {
  message: string
  history?: ChatHistoryMessage[]
  context?: ChatContextPayload
  user_id?: number
}

export interface ChatResponse {
  success: boolean
  reply: string
  isReal: boolean | null
  confidence: number | null
  warningSignals: string[]
  engine: string
  articleMeta?: Record<string, unknown> | null
  timestamp: string | number
}

export interface HistoryQueryParams {
  page?: number
  limit?: number
  q?: string
  verdict?: 'all' | 'real' | 'fake'
}

export interface HistoryItem {
  id: number
  headline: string
  publisher: string
  isReal: boolean
  confidence: number
  summary: string
  timestamp: string
  inputType: string
  claimInput: string
  warningSignals: string[]
  verifiedSources: string[]
  whyThisResult: string
  verdictJustification: string
  reasoningSteps: string[]
  isSaved: boolean
}

export interface HistoryListResponse {
  success: boolean
  total: number
  page: number
  limit: number
  history: HistoryItem[]
}

export interface SavedArticle {
  bookmarkId: number
  id: number
  headline: string
  publisher: string
  isReal: boolean
  confidence: number
  summary: string
  timestamp: string
  savedAt: string
  inputType: string
  warningSignals: string[]
  verifiedSources: string[]
  whyThisResult: string
  verdictJustification: string
  reasoningSteps: string[]
  isSaved: boolean
  corroboratingCount: number
  refutingCount: number
  consensusScore: number
  consensusVerdict: string
  multiSourceConsensus: MultiSourceConsensus
}

export interface SavedListResponse {
  success: boolean
  total: number
  savedArticles: SavedArticle[]
}

export interface SaveArticleResponse {
  success: boolean
  message: string
  verification_id: number
  isSaved: boolean
}

export interface ExportHistoryRecord {
  id?: number | string
  claim_text?: string
  verification_result?: string
  created_at?: string
}

export interface ExportHistoryJsonResponse {
  success: boolean
  count: number
  records: ExportHistoryRecord[]
}

export interface PersonalAnalysisDay {
  day: string
  date: string
  count: number
  isToday: boolean
  heightFraction: number
}

export interface SuspiciousPatternItem {
  title: string
  count: number
  label: string
  progress: number
}

export interface CategoryExposureItem {
  category: string
  count: number
}

export interface PersonalAnalysisResponse {
  success: boolean
  userId: number
  period: 'week' | 'month' | string
  summary: {
    totalAnalyzed: number
    realCount: number
    realPercentage: number
    fakeCount: number
    fakePercentage: number
    uncertainCount: number
    uncertainPercentage: number
    savedArticlesCount: number
  }
  activity: {
    periodLabel: string
    periodTotal: number
    days: PersonalAnalysisDay[]
  }
  suspiciousPatterns: SuspiciousPatternItem[]
  aiHabitInsight: string
  categoryExposure: CategoryExposureItem[]
  literacyTip: string
  rankProfile: {
    rankTitle: string
    totalVerified: number
    hoaxesCaught: number
    unlockedBadges: string[]
  }
}

export interface StatsResponse {
  success: boolean
  globalStats: {
    totalClaimsAnalyzed: number
    realClaimsCount: number
    fakeClaimsCount: number
    realPercentage: number
    fakePercentage: number
    todayScans: number
  }
  userStats: {
    totalScans: number
    realScans: number
    fakeScans: number
    savedArticlesCount: number
  } | null
  recentVerifications: Array<{
    id: number
    headline: string
    publisher: string
    isReal: boolean
    confidence: number
    timestamp: string
  }>
}

export interface TrendingClaim {
  id: number
  headline: string
  publisher: string
  verdict: VerdictLabel
  isReal: boolean
  confidence: number
  summary: string
  category: string
  keyFindings: string[]
  timestamp: string
  corroboratingCount: number
  refutingCount: number
  consensusScore: number
  consensusVerdict: string
  multiSourceSummary: string
}

export interface TrendingResponse {
  success: boolean
  count: number
  trending: TrendingClaim[]
}

export interface HoaxRadarAlert {
  id: number
  title: string
  summary: string
  category: string
  verdict: VerdictLabel
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string
  sourceName: string
  spreadCount: number
  timestamp: string
}

export interface HoaxRadarResponse {
  success: boolean
  category: string
  count: number
  unreadCount: number
  alerts: HoaxRadarAlert[]
  timestamp: string
}

export interface ViralCluster {
  fingerprint: string
  canonical_claim: string
  keywords: string
  verdict: VerdictLabel
  spread_count: number
  last_seen: string | number
}

export interface ViralClustersResponse {
  success: boolean
  count: number
  clusters: ViralCluster[]
  timestamp: string
}

export interface NotificationItem {
  id: number
  title: string
  body: string
  verdict: VerdictLabel
  confidence: number
  created_at: string
  category: string
  severity: string
}

export interface NotificationsResponse {
  success: boolean
  count: number
  notifications: NotificationItem[]
}

export interface MarkNotificationReadResponse {
  success: boolean
  marked_read: number
}

export interface TrustedSource {
  id: number
  name: string
  category: string
  url: string
  iconUrl: string | null
  description: string
  trustRating: number | string
}

export interface TrustedSourcesResponse {
  success: boolean
  total: number
  sources: TrustedSource[]
}

export interface DomainWatchlistResponse {
  success: boolean
  trusted: string[]
  flagged: string[]
}

export interface DomainCheckResponse {
  success: boolean
  domain: string
  status: DomainTrustStatus
}

export interface DomainBatchCheckResponse {
  success: boolean
  results: Record<string, DomainTrustStatus>
}

export interface DomainWatchlistMutationPayload {
  domain: string
  rule_type?: DomainRuleType
  action?: 'add' | 'remove'
}

export interface DomainWatchlistMutationResponse {
  success: boolean
  domain?: string
  ruleType?: DomainRuleType
  error?: string
  watchlist?: {
    trusted: string[]
    flagged: string[]
  }
}

export interface RadarPreferencesResponse {
  success: boolean
  topics: string[]
}

export interface FeedbackPayload {
  verification_id?: number
  feedback_type?: FeedbackCategory
  comment: string
  message?: string
}

export interface FeedbackResponse {
  success: boolean
  message: string
}
