import { useEffect, useRef, useState } from 'react'
import { Copy, Download } from 'lucide-react'
import { Button, Dialog } from '@/components/ui'
import { useToast } from '@/hooks'
import type { UnifiedAnalysisReport } from '@/utilities'

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = w
      if (lines.length >= maxLines) break
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current)
  }
  return lines
}

export function DebunkCardModal({
  open,
  onClose,
  report,
}: {
  open: boolean
  onClose: () => void
  report: UnifiedAnalysisReport
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { showToast } = useToast()
  const [dataUrl, setDataUrl] = useState<string>('')

  useEffect(() => {
    if (!open) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = 900
    const height = 1040
    const pad = 60

    // Dark obsidian slate background matching Android DebunkCardGenerator
    const bgGrad = ctx.createLinearGradient(0, 0, width, height)
    bgGrad.addColorStop(0, '#070B14')
    bgGrad.addColorStop(1, '#0F172A')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, width, height)

    // Header label
    ctx.fillStyle = '#38BDF8'
    ctx.font = 'bold 24px Inter, system-ui, sans-serif'
    ctx.fillText('FACTSCAN AI  ·  VERIFICATION REPLY CARD', pad, 95)

    // Stamp Pill
    const vUpper = report.verdict.toUpperCase()
    const stampColor =
      vUpper === 'MISLEADING' || vUpper === 'UNVERIFIED'
        ? '#D97706'
        : report.isReal
          ? '#16A34A'
          : '#DC2626'
    const stampLabel =
      vUpper === 'MISLEADING'
        ? 'MISLEADING'
        : vUpper === 'UNVERIFIED'
          ? 'UNVERIFIED'
          : report.isReal
            ? 'VERIFIED REAL'
            : 'DEBUNKED · FAKE'

    ctx.fillStyle = stampColor
    ctx.beginPath()
    ctx.roundRect(pad, 130, 420, 62, 16)
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 26px Inter, system-ui, sans-serif'
    ctx.fillText(`${stampLabel} · ${report.confidence}%`, pad + 24, 170)

    // Claim Headline
    ctx.fillStyle = '#F8FAFC'
    ctx.font = 'bold 34px Inter, system-ui, sans-serif'
    let y = 256
    const headlineLines = wrapCanvasLines(
      ctx,
      `"${report.headline}"`,
      width - pad * 2,
      3
    )
    for (const line of headlineLines) {
      ctx.fillText(line, pad, y)
      y += 46
    }

    // Executive Summary Box
    y += 18
    ctx.fillStyle = '#1E293B'
    ctx.beginPath()
    ctx.roundRect(pad, y, width - pad * 2, 230, 20)
    ctx.fill()

    ctx.fillStyle = '#38BDF8'
    ctx.font = 'bold 18px Inter, system-ui, sans-serif'
    ctx.fillText('EVIDENCE SUMMARY', pad + 28, y + 40)

    ctx.fillStyle = '#E2E8F0'
    ctx.font = '22px Inter, system-ui, sans-serif'
    const summaryLines = wrapCanvasLines(
      ctx,
      report.summary || report.whyThisResult,
      width - pad * 2 - 56,
      5
    )
    let sy = y + 80
    for (const sl of summaryLines) {
      ctx.fillText(sl, pad + 28, sy)
      sy += 32
    }

    y += 265

    // Key bullets
    const bullets =
      report.reasoningSteps.length > 0
        ? report.reasoningSteps.slice(0, 3)
        : report.keyFindings.slice(0, 3)

    if (bullets.length > 0) {
      ctx.fillStyle = '#94A3B8'
      ctx.font = 'bold 18px Inter, system-ui, sans-serif'
      ctx.fillText('FORENSIC FINDINGS', pad, y)
      y += 34

      ctx.fillStyle = '#CBD5E1'
      ctx.font = '20px Inter, system-ui, sans-serif'
      for (const b of bullets) {
        const bLines = wrapCanvasLines(ctx, `• ${b}`, width - pad * 2, 2)
        for (const bl of bLines) {
          ctx.fillText(bl, pad, y)
          y += 28
        }
        y += 10
      }
    }

    // Footer Metadata
    ctx.strokeStyle = '#334155'
    ctx.beginPath()
    ctx.moveTo(pad, height - 96)
    ctx.lineTo(width - pad, height - 96)
    ctx.stroke()

    ctx.fillStyle = '#94A3B8'
    ctx.font = '18px Inter, system-ui, sans-serif'
    ctx.fillText(`Source: ${report.publisher} · ${report.timestamp}`, pad, height - 52)

    Promise.resolve().then(() => {
      setDataUrl(canvas.toDataURL('image/png'))
    })
  }, [open, report])

  const handleDownload = () => {
    if (!dataUrl) return
    const link = document.createElement('a')
    link.download = `factscan-card-${report.id}.png`
    link.href = dataUrl
    link.click()
    showToast({
      variant: 'success',
      title: 'Debunk card downloaded',
      description: 'Saved PNG reply card for sharing.',
    })
  }

  const handleCopyText = async () => {
    const shareText = `[FactScan AI · ${report.verdict} (${report.confidence}%)]\n"${report.headline}"\n\nSummary: ${report.summary}\nSource: ${report.publisher}`
    try {
      await navigator.clipboard.writeText(shareText)
      showToast({
        variant: 'success',
        title: 'Summary copied',
        description: 'Verification verdict summary copied to clipboard.',
      })
    } catch {
      showToast({
        variant: 'error',
        title: 'Clipboard unavailable',
        description: 'Copy permission denied by browser.',
      })
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Shareable Verification Card"
      description="High-contrast reply card generated natively for social & messaging apps."
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            leftIcon={<Copy className="h-3.5 w-3.5" />}
            onClick={() => {
              void handleCopyText()
            }}
          >
            Copy Text Verdict
          </Button>
          <Button
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={handleDownload}
            disabled={!dataUrl}
          >
            Download PNG Card
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4">
        <canvas
          ref={canvasRef}
          width={900}
          height={1040}
          className="hidden"
        />
        {dataUrl && (
          <img
            src={dataUrl}
            alt={`FactScan ${report.verdict} reply card`}
            decoding="async"
            className="max-h-[60vh] w-auto rounded-2xl border shadow-lg"
            style={{ borderColor: 'var(--fs-border)' }}
          />
        )}
      </div>
    </Dialog>
  )
}
