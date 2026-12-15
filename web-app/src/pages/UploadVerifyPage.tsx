import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowRight,
  ExternalLink,
  FileAudio,
  FileText,
  FileUp,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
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
  ForensicReportView,
  Input,
  SegmentedTabs,
  Textarea,
} from '@/components'
import { useAuth } from '@/hooks'
import {
  analyzeClaim,
  analyzeDocumentMultipart,
  isApiError,
  verifyMediaWithFactcheckApi,
  verifyWithFactcheckApi,
} from '@/services'
import {
  cacheAnalysisReport,
  fromAnalyzeResponse,
  fromFactCheckResponse,
  validateUploadFile,
  type UnifiedAnalysisReport,
} from '@/utilities'

type UploadMode = 'file' | 'text'

export function UploadVerifyPage() {
  const { isAuthenticated } = useAuth()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [mode, setMode] = useState<UploadMode>('file')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [captionPrompt, setCaptionPrompt] = useState('')
  const [textContent, setTextContent] = useState('')
  const [textEngine, setTextEngine] = useState<'deep' | 'rag'>('deep')
  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<UnifiedAnalysisReport | null>(null)

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl)
      }
    }
  }, [imagePreviewUrl])

  const assignFile = (file: File | null) => {
    setError(null)
    if (file) {
      setReport(null)
    }
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl)
      setImagePreviewUrl(null)
    }

    if (!file) {
      setSelectedFile(null)
      return
    }

    const validation = validateUploadFile(file, ['document', 'image', 'audio'])
    if (!validation.valid) {
      setSelectedFile(null)
      setError(validation.error || 'Unsupported file selected.')
      return
    }

    setSelectedFile(file)
    if (validation.category === 'image') {
      setImagePreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    assignFile(e.target.files?.[0] ?? null)
    e.target.value = ''
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragActive(false)
    assignFile(e.dataTransfer.files?.[0] ?? null)
  }

  const selectedFileValidation = selectedFile
    ? validateUploadFile(selectedFile, ['document', 'image', 'audio'])
    : null

  const handleAnalyzeFile = async () => {
    if (isLoading) return
    if (!selectedFile) {
      setError('Select a PDF, DOCX, TXT, image screenshot, or audio file first.')
      return
    }
    const validation = validateUploadFile(selectedFile, ['document', 'image', 'audio'])
    if (!validation.valid) {
      setError(validation.error || 'Unsupported file.')
      return
    }

    setError(null)
    setUploadProgress(0)
    setIsLoading(true)

    try {
      let nextReport: UnifiedAnalysisReport

      if (validation.category === 'document' && !isAuthenticated) {
        // Guests without user history persistence can verify docs cleanly via analyze.php
        const res = await analyzeDocumentMultipart(selectedFile, {
          input: captionPrompt.trim() || undefined,
          source: 'web_upload',
          onUploadProgress: setUploadProgress,
        })
        nextReport = fromAnalyzeResponse(
          res,
          selectedFile.name,
          'DOCUMENT'
        )
      } else {
        // Unified persistent document / image OCR / audio analysis via api/factcheck.php
        const res = await verifyMediaWithFactcheckApi(selectedFile, {
          prompt: captionPrompt.trim() || undefined,
          onUploadProgress: setUploadProgress,
        })
        nextReport = fromFactCheckResponse(
          res,
          captionPrompt.trim() || selectedFile.name,
          validation.category.toUpperCase()
        )
      }

      cacheAnalysisReport(nextReport)
      setReport(nextReport)
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Unable to process uploaded file.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const runTextAnalysis = async (rawText: string) => {
    if (isLoading) return
    const trimmed = rawText.trim()
    if (trimmed.length < 10) {
      setError('Please paste at least 10 characters of article content or claim text.')
      return
    }

    setError(null)
    setIsLoading(true)
    try {
      let nextReport: UnifiedAnalysisReport
      if (textEngine === 'rag') {
        const res = await analyzeClaim({
          input: trimmed,
          type: 'TEXT',
          source: 'web_text_rag',
        })
        nextReport = fromAnalyzeResponse(res, trimmed, 'TEXT')
      } else {
        const res = await verifyWithFactcheckApi({
          input: trimmed,
          type: 'TEXT_CLAIM',
        })
        nextReport = fromFactCheckResponse(res, trimmed, 'TEXT_CLAIM')
      }
      cacheAnalysisReport(nextReport)
      setReport(nextReport)
    } catch (err) {
      setError(
        isApiError(err) ? err.message : 'Unable to verify pasted article text.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnalyzeText = (e: FormEvent) => {
    e.preventDefault()
    void runTextAnalysis(textContent)
  }

  return (
    <div className="fs-animate-in space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'var(--fs-primary-soft)',
                  color: 'var(--fs-primary)',
                }}
              >
                <FileUp className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>Document, Screenshot &amp; Article Analyzer</CardTitle>
                  <Badge tone="neutral">PDF · DOCX · TXT · IMG · AUDIO</Badge>
                </div>
                <CardDescription>
                  Upload documents, news screenshots, or paste full article excerpts for deep claim decomposition and evidence scoring.
                </CardDescription>
              </div>
            </div>

            <SegmentedTabs<UploadMode>
              value={mode}
              onChange={(next) => {
                setMode(next)
                setError(null)
              }}
              options={[
                { value: 'file', label: 'File / Capture' },
                { value: 'text', label: 'Paste Article' },
              ]}
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--fs-fake-soft)',
                borderColor: 'var(--fs-fake)',
                color: 'var(--fs-fake)',
              }}
            >
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </span>
              {(mode === 'file' ? Boolean(selectedFile) : textContent.trim().length >= 10) && (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={isLoading}
                  onClick={() => {
                    if (mode === 'file') {
                      void handleAnalyzeFile()
                    } else {
                      void runTextAnalysis(textContent)
                    }
                  }}
                  leftIcon={<RefreshCw className="h-3 w-3" />}
                >
                  Retry
                </Button>
              )}
            </div>
          )}

          {mode === 'file' ? (
            <div className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition"
                style={{
                  backgroundColor: dragActive
                    ? 'var(--fs-primary-soft)'
                    : 'var(--fs-surface-muted)',
                  borderColor: dragActive
                    ? 'var(--fs-primary)'
                    : 'var(--fs-border-strong)',
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.csv,.jpg,.jpeg,.png,.webp,.mp3,.wav,.m4a,.aac,.ogg"
                  onChange={handleFileInput}
                  className="hidden"
                />

                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: 'var(--fs-primary-soft)',
                    color: 'var(--fs-primary)',
                  }}
                >
                  <FileUp className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-bold">
                  Drop a document, screenshot, or audio clip here
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                  Supports PDF, DOCX, TXT, MD, CSV, JPG/PNG/WEBP, MP3/WAV (Max 10 MB)
                </p>
              </div>

              {selectedFile && (
                <div
                  className="flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center"
                  style={{
                    backgroundColor: 'var(--fs-surface-muted)',
                    borderColor: 'var(--fs-border)',
                  }}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {imagePreviewUrl ? (
                      <img
                        src={imagePreviewUrl}
                        alt={selectedFile.name}
                        decoding="async"
                        className="h-14 w-14 rounded-xl border object-cover"
                        style={{ borderColor: 'var(--fs-border)' }}
                      />
                    ) : (
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: 'var(--fs-primary-soft)',
                          color: 'var(--fs-primary)',
                        }}
                      >
                        {selectedFileValidation?.category === 'audio' ? (
                          <FileAudio className="h-5 w-5" />
                        ) : selectedFileValidation?.category === 'image' ? (
                          <ImageIcon className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                      </span>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{selectedFile.name}</p>
                      <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                        {(selectedFile.size / 1024).toFixed(1)} KB ·{' '}
                        {selectedFile.type || 'Detected by extension'}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isLoading}
                    onClick={() => assignFile(null)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Remove
                  </Button>
                </div>
              )}

              <Input
                label="Optional Claim Context or Question"
                placeholder="e.g. Check whether the headline claim in this screenshot is accurate"
                value={captionPrompt}
                onChange={(e) => setCaptionPrompt(e.target.value)}
                disabled={isLoading}
              />

              {isLoading && uploadProgress > 0 && uploadProgress < 100 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Uploading media payload...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--fs-surface-muted)' }}
                  >
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${uploadProgress}%`,
                        backgroundColor: 'var(--fs-primary)',
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button
                  size="lg"
                  isLoading={isLoading}
                  disabled={!selectedFile}
                  onClick={() => {
                    void handleAnalyzeFile()
                  }}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {isLoading ? 'Extracting & Analyzing...' : 'Analyze Uploaded File'}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAnalyzeText} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--fs-text-secondary)' }}>
                  Verification Pipeline Mode
                </span>
                <SegmentedTabs<'deep' | 'rag'>
                  value={textEngine}
                  onChange={setTextEngine}
                  options={[
                    { value: 'deep', label: 'Deep Forensic Audit & Persist' },
                    { value: 'rag', label: 'Live Wire RAG + SLM' },
                  ]}
                />
              </div>
              <Textarea
                label="Article Excerpt or Pasted News Forward"
                placeholder="Paste multi-paragraph article text, WhatsApp forward, or social claim to verify..."
                rows={7}
                maxLength={8000}
                showCharCount
                value={textContent}
                onChange={(e) => {
                  setTextContent(e.target.value)
                  if (error) setError(null)
                }}
                disabled={isLoading}
              />

              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={isLoading}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {isLoading ? 'Verifying Article...' : 'Verify Article Text'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {isLoading && (
        <Card role="status" aria-live="polite">
          <CardContent className="flex items-center gap-3 p-5">
            <RefreshCw className="h-5 w-5 shrink-0 animate-spin" style={{ color: 'var(--fs-primary)' }} />
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                Extracting content &amp; running FactScan AI verification...
              </p>
              <p className="text-xs" style={{ color: 'var(--fs-text-tertiary)' }}>
                Parsing text layers (or multimodal PDF/image frames), cross-checking news wires, and scoring evidence.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {report && !isLoading && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fs-text-tertiary)' }}>
              Verification Output
            </p>
            <Link to={`/analysis/${report.id}`} state={{ report }}>
              <Button
                size="sm"
                variant="outline"
                rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                Open Full Report Page
              </Button>
            </Link>
          </div>
          <ForensicReportView report={report} />
        </div>
      )}
    </div>
  )
}
