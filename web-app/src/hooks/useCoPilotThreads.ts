import { useCallback, useState } from 'react'
import { useAuth } from '@/hooks'
import { readStoredJson, writeStoredJson } from '@/utilities'

export interface CoPilotArticleMeta {
  title?: string
  publisher?: string
  domain?: string
  url?: string
}

export interface CoPilotMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  isReal?: boolean | null
  confidence?: number | null
  warningSignals?: string[]
  engine?: string
  articleMeta?: CoPilotArticleMeta | null
  isError?: boolean
  failedPrompt?: string
}

export interface CoPilotThread {
  id: string
  title: string
  contextInput: string
  updatedAt: string
  messages: CoPilotMessage[]
}

const MAX_THREADS = 20

const INITIAL_GREETING =
  "Hello! I'm **FactScan AI CoPilot**. Ask me to verify a breaking claim, analyze an attached URL or document, or inspect evidence retrieved from accredited wires and world knowledge registries."

function getStorageKey(userId?: number | null): string {
  return userId && userId > 0
    ? `factscan_copilot_threads_${userId}`
    : 'factscan_copilot_threads_guest'
}

export function createWelcomeMessage(contextInput = ''): CoPilotMessage {
  return {
    id: `greet-${Date.now()}`,
    role: 'assistant',
    createdAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    content: contextInput
      ? `Loaded grounding context:\n> "${contextInput}"\n\nAsk any follow-up verification question below.`
      : INITIAL_GREETING,
  }
}

function createEmptyThread(contextInput = ''): CoPilotThread {
  return {
    id: `thread-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: contextInput ? contextInput.slice(0, 44) : 'New Fact-Check Session',
    contextInput,
    updatedAt: new Date().toISOString(),
    messages: [createWelcomeMessage(contextInput)],
  }
}

export function useCoPilotThreads(initialContext = '') {
  const { user } = useAuth()
  const storageKey = getStorageKey(user?.id)

  const [threadsByScope, setThreadsByScope] = useState<
    Record<string, CoPilotThread[]>
  >(() => {
    const saved = readStoredJson<CoPilotThread[]>(storageKey, [])
    if (initialContext) {
      const ctxThread = createEmptyThread(initialContext)
      return { [storageKey]: [ctxThread, ...saved].slice(0, MAX_THREADS) }
    }
    if (saved.length > 0) {
      return { [storageKey]: saved }
    }
    return { [storageKey]: [createEmptyThread()] }
  })

  const threads = (() => {
    const existing = threadsByScope[storageKey]
    if (existing && existing.length > 0) return existing
    const loaded = readStoredJson<CoPilotThread[]>(storageKey, [])
    return loaded.length > 0 ? loaded : [createEmptyThread(initialContext)]
  })()

  const [activeIdMap, setActiveIdMap] = useState<Record<string, string>>({})
  const activeThreadId =
    activeIdMap[storageKey] && threads.some((t) => t.id === activeIdMap[storageKey])
      ? activeIdMap[storageKey]
      : threads[0].id

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0]

  const persistThreads = useCallback(
    (updater: (prev: CoPilotThread[]) => CoPilotThread[]) => {
      setThreadsByScope((prevMap) => {
        const current =
          prevMap[storageKey] ??
          readStoredJson<CoPilotThread[]>(storageKey, [createEmptyThread()])
        const updated = updater(current).slice(0, MAX_THREADS)
        writeStoredJson(storageKey, updated)
        return { ...prevMap, [storageKey]: updated }
      })
    },
    [storageKey]
  )

  const selectThread = useCallback(
    (id: string) => {
      setActiveIdMap((prev) => ({ ...prev, [storageKey]: id }))
    },
    [storageKey]
  )

  const startNewThread = useCallback(
    (contextInput = '') => {
      const fresh = createEmptyThread(contextInput)
      persistThreads((prev) => [fresh, ...prev])
      setActiveIdMap((prev) => ({ ...prev, [storageKey]: fresh.id }))
      return fresh
    },
    [persistThreads, storageKey]
  )

  const deleteThread = useCallback(
    (id: string) => {
      persistThreads((prev) => {
        const remaining = prev.filter((t) => t.id !== id)
        return remaining.length > 0 ? remaining : [createEmptyThread()]
      })
    },
    [persistThreads]
  )

  const updateActiveThread = useCallback(
    (updater: (thread: CoPilotThread) => CoPilotThread) => {
      persistThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? updater(t) : t))
      )
    },
    [activeThread.id, persistThreads]
  )

  return {
    threads,
    activeThread,
    selectThread,
    startNewThread,
    deleteThread,
    updateActiveThread,
  }
}
