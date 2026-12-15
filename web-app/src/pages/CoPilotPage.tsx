import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  BookOpen,
  Bot,
  Copy,
  Eraser,
  ExternalLink,
  Globe2,
  Layers,
  Link2,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  MarkdownContent,
  SegmentedTabs,
  SkeletonText,
  VerdictBadge,
} from '@/components'
import { useCoPilotThreads, useToast, type CoPilotArticleMeta, type CoPilotMessage } from '@/hooks'
import {
  checkMultiSource,
  isApiError,
  searchKnowledge,
  sendChatMessage,
} from '@/services'
import type {
  ChatHistoryMessage,
  KnowledgeSearchResponse,
  MultiSourceCheckResponse,
} from '@/types'
import { looksLikeUrl, normalizeUrl, resolveSafeImageUrl } from '@/utilities'

const SUGGESTION_CHIPS = [
  'Is drinking lemon juice a cure for cancer?',
  'Check whether India is a state or a sovereign country',
  'Verify https://www.bbc.com/news',
  'How do typosquatted domains mimic trusted news wires?',
] as const

type EvidenceTab = 'knowledge' | 'consensus'

export function CoPilotPage() {
  const [searchParams] = useSearchParams()
  const initialContextParam = searchParams.get('context')?.trim() || ''
  const { showToast } = useToast()

  const {
    threads,
    activeThread,
    selectThread,
    startNewThread,
    deleteThread,
    updateActiveThread,
  } = useCoPilotThreads(initialContextParam)

  const [draft, setDraft] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [showThreadsPanel, setShowThreadsPanel] = useState(false)

  // Right RAG & Knowledge panel
  const [evidenceTab, setEvidenceTab] = useState<EvidenceTab>('knowledge')
  const [knowledgeQuery, setKnowledgeQuery] = useState('')
  const [knowledgeLoading, setKnowledgeLoading] = useState(false)
  const [knowledgeError, setKnowledgeError] = useState<string | null>(null)
  const [knowledgeResult, setKnowledgeResult] =
    useState<KnowledgeSearchResponse | null>(null)

  const [consensusQuery, setConsensusQuery] = useState(initialContextParam)
  const [consensusLoading, setConsensusLoading] = useState(false)
  const [consensusError, setConsensusError] = useState<string | null>(null)
  const [consensusResult, setConsensusResult] =
    useState<MultiSourceCheckResponse | null>(null)

  const scrollEndRef = useRef<HTMLDivElement | null>(null)
  const knowledgeSeqRef = useRef(0)
  const consensusSeqRef = useRef(0)

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [activeThread.id, activeThread.messages.length, isThinking])

  const sendMessage = async (rawText: string, retryErrorMsgId?: string) => {
    const clean = rawText.trim()
    if (!clean || isThinking) return

    const baseMessages = retryErrorMsgId
      ? activeThread.messages.filter((m) => m.id !== retryErrorMsgId)
      : activeThread.messages

    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })

    const nextMessages: CoPilotMessage[] = retryErrorMsgId
      ? baseMessages
      : [
          ...baseMessages,
          {
            id: `u-${Date.now()}`,
            role: 'user',
            content: clean,
            createdAt: nowTime,
          },
        ]

    const historyPayload: ChatHistoryMessage[] = baseMessages
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }))

    const trimmedCtx = activeThread.contextInput.trim()
    const contextPayload = trimmedCtx
      ? looksLikeUrl(trimmedCtx)
        ? { type: 'URL', url: normalizeUrl(trimmedCtx), text: trimmedCtx }
        : { type: 'TEXT', text: trimmedCtx }
      : undefined

    const shouldRename =
      activeThread.title === 'New Fact-Check Session' ||
      activeThread.messages.length <= 1

    updateActiveThread((thread) => ({
      ...thread,
      title: shouldRename ? clean.slice(0, 48) : thread.title,
      updatedAt: new Date().toISOString(),
      messages: nextMessages,
    }))

    if (!retryErrorMsgId) {
      setDraft('')
    }
    setIsThinking(true)

    try {
      const res = await sendChatMessage({
        message: clean,
        history: historyPayload,
        context: contextPayload,
      })

      const replyMeta = (res.articleMeta ?? null) as CoPilotArticleMeta | null

      updateActiveThread((thread) => ({
        ...thread,
        updatedAt: new Date().toISOString(),
        messages: [
          ...thread.messages,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: res.reply,
            createdAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            isReal: res.isReal,
            confidence: res.confidence,
            warningSignals: res.warningSignals,
            engine: res.engine,
            articleMeta: replyMeta,
          },
        ],
      }))
    } catch (err) {
      const errMsg = isApiError(err)
        ? err.message
        : 'Unable to reach FactScan Conversational Engine.'

      updateActiveThread((thread) => ({
        ...thread,
        updatedAt: new Date().toISOString(),
        messages: [
          ...thread.messages,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            createdAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            content: errMsg,
            isError: true,
            failedPrompt: clean,
          },
        ],
      }))
    } finally {
      setIsThinking(false)
    }
  }

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendMessage(draft)
  }

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      showToast({
        variant: 'info',
        title: 'Copied reply',
        description: 'AI CoPilot response copied to clipboard.',
      })
    } catch {
      showToast({
        variant: 'warning',
        title: 'Clipboard blocked',
        description: 'Copy text directly from the message bubble.',
      })
    }
  }

  const runKnowledgeLookup = async (rawQuery: string) => {
    const clean = rawQuery.trim()
    if (!clean) {
      setKnowledgeError('Enter a country, entity, or claim keyword to search.')
      return
    }
    const seq = ++knowledgeSeqRef.current
    setKnowledgeError(null)
    setKnowledgeLoading(true)
    try {
      const res = await searchKnowledge(clean)
      if (seq !== knowledgeSeqRef.current) return
      setKnowledgeResult(res)
    } catch (err) {
      if (seq !== knowledgeSeqRef.current) return
      setKnowledgeError(
        isApiError(err) ? err.message : 'Unable to query knowledge base.'
      )
    } finally {
      if (seq === knowledgeSeqRef.current) {
        setKnowledgeLoading(false)
      }
    }
  }

  const runConsensusLookup = async (rawClaim: string) => {
    const clean = rawClaim.trim()
    if (clean.length < 4) {
      setConsensusError('Enter a claim sentence to cross-reference global sources.')
      return
    }
    const seq = ++consensusSeqRef.current
    setConsensusError(null)
    setConsensusLoading(true)
    try {
      const res = await checkMultiSource({ claim: clean, maxSources: 5 })
      if (seq !== consensusSeqRef.current) return
      setConsensusResult(res)
    } catch (err) {
      if (seq !== consensusSeqRef.current) return
      setConsensusError(
        isApiError(err) ? err.message : 'Unable to query multi-source RAG bridge.'
      )
    } finally {
      if (seq === consensusSeqRef.current) {
        setConsensusLoading(false)
      }
    }
  }

  return (
    <div className="fs-animate-in space-y-4">
      {/* Top Thread History Switcher Strip */}
      <Card noPadding className="px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowThreadsPanel((prev) => !prev)}
              leftIcon={<MessageSquare className="h-3.5 w-3.5" />}
            >
              History ({threads.length})
            </Button>
            <Button
              size="sm"
              disabled={isThinking}
              onClick={() => startNewThread()}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              New Chat
            </Button>
          </div>

          <p className="truncate text-xs font-semibold" style={{ color: 'var(--fs-text-secondary)' }}>
            Active: <span style={{ color: 'var(--fs-text-primary)' }}>{activeThread.title}</span>
          </p>
        </div>

        {showThreadsPanel && (
          <div
            className="mt-3 flex flex-wrap gap-2 border-t pt-3"
            style={{ borderColor: 'var(--fs-border)' }}
          >
            {threads.map((thread) => {
              const active = thread.id === activeThread.id
              return (
                <div
                  key={thread.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--fs-primary-soft)',
                          borderColor: 'var(--fs-primary)',
                          color: 'var(--fs-primary)',
                        }
                      : {
                          backgroundColor: 'var(--fs-surface-muted)',
                          borderColor: 'var(--fs-border)',
                          color: 'var(--fs-text-secondary)',
                        }
                  }
                >
                  <button
                    type="button"
                    onClick={() => selectThread(thread.id)}
                    className="max-w-[180px] cursor-pointer truncate font-semibold"
                  >
                    {thread.title}
                  </button>
                  {threads.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteThread(thread.id)}
                      aria-label={`Delete thread ${thread.title}`}
                      className="cursor-pointer opacity-70 hover:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Conversational Verification Thread */}
        <div className="flex flex-col lg:col-span-8">
          <Card className="flex flex-1 flex-col" noPadding>
            {/* Chat Header */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
              style={{ borderColor: 'var(--fs-border)' }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'var(--fs-primary-soft)',
                    color: 'var(--fs-primary)',
                  }}
                >
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-extrabold tracking-tight">
                      FactScan AI CoPilot
                    </h1>
                    <Badge tone="accent">SLM &amp; RAG Grounded</Badge>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                    Multi-turn verification grounded on RSS wires &amp; Wikipedia
                  </p>
                </div>
              </div>

              <Button
                size="sm"
                variant="ghost"
                disabled={isThinking}
                onClick={() => startNewThread(activeThread.contextInput)}
                leftIcon={<Eraser className="h-3.5 w-3.5" />}
              >
                Clear Conversation
              </Button>
            </div>

            {/* Attached Claim / URL Context Field */}
            <div
              className="border-b px-5 py-3"
              style={{
                backgroundColor: 'var(--fs-surface-muted)',
                borderColor: 'var(--fs-border)',
              }}
            >
              <Input
                placeholder="Attach claim excerpt or https:// article URL for grounded Q&A..."
                leftIcon={<Link2 className="h-3.5 w-3.5" />}
                value={activeThread.contextInput}
                onChange={(e) => {
                  const val = e.target.value
                  updateActiveThread((thread) => ({
                    ...thread,
                    contextInput: val,
                  }))
                }}
                disabled={isThinking}
              />
            </div>

            {/* Scrollable Message Thread */}
            <div className="max-h-[540px] min-h-[360px] flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {activeThread.messages.map((msg) => {
                const isUser = msg.role === 'user'
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: msg.isError
                            ? 'var(--fs-fake-soft)'
                            : 'var(--fs-primary-soft)',
                          color: msg.isError
                            ? 'var(--fs-fake)'
                            : 'var(--fs-primary)',
                        }}
                      >
                        {msg.isError ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                      </span>
                    )}

                    <div
                      className="max-w-[88%] space-y-2.5 rounded-2xl border px-4 py-3"
                      style={
                        isUser
                          ? {
                              backgroundColor: 'var(--fs-primary)',
                              borderColor: 'var(--fs-primary)',
                              color: 'var(--fs-on-primary)',
                            }
                          : msg.isError
                            ? {
                                backgroundColor: 'var(--fs-fake-soft)',
                                borderColor: 'var(--fs-fake-border)',
                                color: 'var(--fs-fake-text)',
                              }
                            : {
                                backgroundColor: 'var(--fs-surface-muted)',
                                borderColor: 'var(--fs-border)',
                                color: 'var(--fs-text-primary)',
                              }
                      }
                    >
                      {msg.isReal !== undefined &&
                        msg.isReal !== null &&
                        msg.confidence !== undefined &&
                        msg.confidence !== null && (
                          <div className="flex flex-wrap items-center gap-2">
                            <VerdictBadge
                              verdict={msg.isReal ? 'REAL' : 'FAKE'}
                              confidence={msg.confidence}
                            />
                            {msg.engine && <Badge tone="neutral">{msg.engine}</Badge>}
                          </div>
                        )}

                      {msg.articleMeta && msg.articleMeta.title && (
                        <div
                          className="rounded-xl border px-3 py-2 text-xs"
                          style={{
                            backgroundColor: 'var(--fs-surface)',
                            borderColor: 'var(--fs-border)',
                            color: 'var(--fs-text-secondary)',
                          }}
                        >
                          <p className="font-bold" style={{ color: 'var(--fs-text-primary)' }}>
                            Grounded Article: {msg.articleMeta.title}
                          </p>
                          {(msg.articleMeta.publisher || msg.articleMeta.domain) && (
                            <p className="text-[11px]">
                              {msg.articleMeta.publisher} ({msg.articleMeta.domain})
                            </p>
                          )}
                        </div>
                      )}

                      {isUser ? (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      ) : (
                        <MarkdownContent content={msg.content} />
                      )}

                      {msg.warningSignals && msg.warningSignals.length > 0 && (
                        <div
                          className="space-y-1 border-t pt-2 text-xs"
                          style={{ borderColor: 'var(--fs-border)' }}
                        >
                          <p className="font-bold opacity-75">Detected Signals:</p>
                          <ul className="list-disc space-y-0.5 pl-4">
                            {msg.warningSignals.map((sig, i) => (
                              <li key={`${i}-${sig.slice(0, 14)}`}>{sig}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {!isUser && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[10px]">
                          <span className="opacity-65">{msg.createdAt}</span>
                          <div className="flex items-center gap-2">
                            {msg.isError && msg.failedPrompt && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  void sendMessage(msg.failedPrompt!, msg.id)
                                }}
                                leftIcon={<RefreshCw className="h-3 w-3" />}
                              >
                                Retry Turn
                              </Button>
                            )}
                            {!msg.isError && (
                              <button
                                type="button"
                                onClick={() => {
                                  void handleCopyMessage(msg.content)
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 opacity-70 hover:opacity-100"
                              >
                                <Copy className="h-3 w-3" /> Copy
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: 'var(--fs-surface-muted)',
                          color: 'var(--fs-text-secondary)',
                        }}
                      >
                        <UserIcon className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                )
              })}

              {isThinking && (
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: 'var(--fs-primary-soft)',
                      color: 'var(--fs-primary)',
                    }}
                  >
                    <Bot className="h-4 w-4 animate-pulse" />
                  </span>
                  <div
                    className="w-full max-w-xs space-y-2 rounded-2xl border p-3.5"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                    }}
                  >
                    <p
                      className="text-[11px] font-bold"
                      style={{ color: 'var(--fs-primary)' }}
                    >
                      Retrieving live RSS &amp; Wikipedia context...
                    </p>
                    <SkeletonText lines={2} />
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Starter Chips & Composer */}
            <div
              className="space-y-3 border-t p-4"
              style={{ borderColor: 'var(--fs-border)' }}
            >
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={isThinking}
                    onClick={() => {
                      void sendMessage(chip)
                    }}
                    className="fs-surface-hover cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--fs-surface-muted)',
                      borderColor: 'var(--fs-border)',
                      color: 'var(--fs-text-secondary)',
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <form onSubmit={handleChatSubmit} className="flex items-center gap-2.5">
                <div className="min-w-0 flex-1">
                  <Input
                    placeholder="Ask a fact-checking question or paste a claim..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={isThinking}
                    aria-label="CoPilot message input"
                  />
                </div>
                <Button
                  type="submit"
                  isLoading={isThinking}
                  disabled={!draft.trim()}
                  leftIcon={<Send className="h-4 w-4" />}
                  className="h-11"
                >
                  Send
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Right Column: Knowledge Registry & Live Wire RAG Panel */}
        <div className="lg:col-span-4">
          <Card className="h-full">
            <CardHeader>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  {evidenceTab === 'knowledge' ? (
                    <BookOpen className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                  ) : (
                    <Layers className="h-4 w-4" style={{ color: 'var(--fs-primary)' }} />
                  )}
                  <div>
                    <CardTitle>RAG &amp; Knowledge Evidence</CardTitle>
                    <CardDescription>
                      Inspect backend entity profiles and live wire corroboration
                    </CardDescription>
                  </div>
                </div>

                <SegmentedTabs<EvidenceTab>
                  value={evidenceTab}
                  onChange={setEvidenceTab}
                  fullWidth
                  options={[
                    { value: 'knowledge', label: 'Knowledge DB' },
                    { value: 'consensus', label: 'Wire RAG Check' },
                  ]}
                />
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {evidenceTab === 'knowledge' ? (
                <>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      void runKnowledgeLookup(knowledgeQuery)
                    }}
                    className="space-y-2.5"
                  >
                    <Input
                      placeholder="e.g. India, California, United States..."
                      leftIcon={<Search className="h-4 w-4" />}
                      value={knowledgeQuery}
                      onChange={(e) => {
                        setKnowledgeQuery(e.target.value)
                        if (knowledgeError) setKnowledgeError(null)
                      }}
                      error={knowledgeError ?? undefined}
                      disabled={knowledgeLoading}
                    />
                    <Button
                      type="submit"
                      variant="secondary"
                      fullWidth
                      isLoading={knowledgeLoading}
                    >
                      {knowledgeLoading ? 'Querying Knowledge DB...' : 'Lookup Verified Fact'}
                    </Button>
                  </form>

                  {knowledgeError && !knowledgeLoading && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        void runKnowledgeLookup(knowledgeQuery)
                      }}
                      leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                    >
                      Retry Lookup
                    </Button>
                  )}

                  {knowledgeLoading ? (
                    <SkeletonText lines={4} />
                  ) : !knowledgeResult ? (
                    <EmptyState
                      icon={<Globe2 className="h-5 w-5" />}
                      title="Search Knowledge Base"
                      description="Query canonical sovereign profiles and curated world facts from KnowledgeDatabase."
                    />
                  ) : !knowledgeResult.found || !knowledgeResult.data ? (
                    <EmptyState
                      icon={<Search className="h-5 w-5" />}
                      title={`No exact entry for "${knowledgeResult.query}"`}
                      description={
                        knowledgeResult.message ||
                        'Switch to Wire RAG Check or ask AI CoPilot directly.'
                      }
                    />
                  ) : (
                    <div
                      className="space-y-2.5 rounded-2xl border p-4 text-xs"
                      style={{
                        backgroundColor: 'var(--fs-surface-muted)',
                        borderColor: 'var(--fs-border)',
                      }}
                    >
                      <Badge tone="real">Verified Knowledge Match</Badge>
                      {Object.entries(knowledgeResult.data).map(([k, v]) => (
                        <div key={k} className="space-y-0.5">
                          <p
                            className="text-[10px] font-bold uppercase"
                            style={{ color: 'var(--fs-text-tertiary)' }}
                          >
                            {k.replace(/_/g, ' ')}
                          </p>
                          <p
                            className="font-medium leading-relaxed"
                            style={{ color: 'var(--fs-text-primary)' }}
                          >
                            {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      void runConsensusLookup(consensusQuery)
                    }}
                    className="space-y-2.5"
                  >
                    <Input
                      placeholder="Enter claim to retrieve live wire evidence..."
                      leftIcon={<Layers className="h-4 w-4" />}
                      value={consensusQuery}
                      onChange={(e) => {
                        setConsensusQuery(e.target.value)
                        if (consensusError) setConsensusError(null)
                      }}
                      error={consensusError ?? undefined}
                      disabled={consensusLoading}
                    />
                    <Button
                      type="submit"
                      variant="secondary"
                      fullWidth
                      isLoading={consensusLoading}
                    >
                      {consensusLoading
                        ? 'Cross-Referencing Wires...'
                        : 'Retrieve Live Wire Evidence'}
                    </Button>
                  </form>

                  {consensusError && !consensusLoading && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        void runConsensusLookup(consensusQuery)
                      }}
                      leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                    >
                      Retry Consensus Check
                    </Button>
                  )}

                  {consensusLoading ? (
                    <SkeletonText lines={5} />
                  ) : !consensusResult ? (
                    <EmptyState
                      icon={<Layers className="h-5 w-5" />}
                      title="Cross-Source Retrieval"
                      description="Query MultiSourceBridge to inspect corroborating and refuting wire articles."
                    />
                  ) : (
                    <div className="space-y-3 text-xs">
                      <div
                        className="space-y-2 rounded-xl border p-3.5"
                        style={{
                          backgroundColor: 'var(--fs-surface-muted)',
                          borderColor: 'var(--fs-border)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge tone="accent">
                            {consensusResult.multiSourceConsensus?.consensusVerdict ||
                              consensusResult.multiSourceConsensus?.verdict ||
                              'CONSENSUS'}
                          </Badge>
                          <span className="tabular-nums font-extrabold">
                            {Math.round(
                              consensusResult.multiSourceConsensus?.consensusScore ?? 0
                            )}
                            %
                          </span>
                        </div>
                        <p style={{ color: 'var(--fs-text-secondary)' }}>
                          {consensusResult.whyThisResult}
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            void sendMessage(
                              `Explain the evidence for: "${consensusResult.claim}"`
                            )
                          }}
                        >
                          Discuss in CoPilot →
                        </Button>
                      </div>

                      {consensusResult.crossSourceArticles.map((art, idx) => {
                        const safeHref = resolveSafeImageUrl(art.url)
                        return (
                          <div
                            key={`${idx}-${art.url}`}
                            className="space-y-1 rounded-xl border p-3"
                            style={{
                              backgroundColor: 'var(--fs-surface-muted)',
                              borderColor: 'var(--fs-border)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="font-bold"
                                style={{ color: 'var(--fs-primary)' }}
                              >
                                {art.publisher}
                              </span>
                              {art.stance && <Badge tone="neutral">{art.stance}</Badge>}
                            </div>
                            <p className="font-semibold leading-snug">{art.title}</p>
                            {safeHref && (
                              <a
                                href={safeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-bold hover:underline"
                                style={{ color: 'var(--fs-primary)' }}
                              >
                                Source <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
