import { Fragment, type ReactNode } from 'react'
import { resolveSafeImageUrl } from '@/utilities'

function renderInlineSegments(text: string): ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+|\*[^*\n]+\*)/g
  const parts = text.split(tokenRegex)

  return parts.map((part, idx) => {
    if (!part) return null

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded px-1.5 py-0.5 font-mono text-[0.88em]"
          style={{ backgroundColor: 'rgba(148, 163, 184, 0.18)' }}
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      )
    }

    if (/^https?:\/\//i.test(part)) {
      const safeHref = resolveSafeImageUrl(part)
      if (safeHref) {
        return (
          <a
            key={idx}
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-dotted underline-offset-2 hover:opacity-80"
          >
            {part}
          </a>
        )
      }
    }

    return <Fragment key={idx}>{part}</Fragment>
  })
}

/**
 * Safely renders structured Markdown returned by FactScan AI endpoints
 * without injecting raw HTML.
 */
export function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let bulletBuffer: string[] = []
  let orderedBuffer: string[] = []

  const flushLists = (keyPrefix: string) => {
    if (bulletBuffer.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc space-y-1 pl-5">
          {bulletBuffer.map((item, i) => (
            <li key={i}>{renderInlineSegments(item)}</li>
          ))}
        </ul>
      )
      bulletBuffer = []
    }
    if (orderedBuffer.length > 0) {
      blocks.push(
        <ol key={`${keyPrefix}-ol`} className="list-decimal space-y-1 pl-5">
          {orderedBuffer.map((item, i) => (
            <li key={i}>{renderInlineSegments(item)}</li>
          ))}
        </ol>
      )
      orderedBuffer = []
    }
  }

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim()
    const key = `line-${idx}`

    if (!trimmed) {
      flushLists(key)
      return
    }

    const bulletMatch = trimmed.match(/^(?:•|-|\*)\s+(.+)$/)
    if (bulletMatch) {
      if (orderedBuffer.length > 0) flushLists(key)
      bulletBuffer.push(bulletMatch[1])
      return
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/)
    if (orderedMatch) {
      if (bulletBuffer.length > 0) flushLists(key)
      orderedBuffer.push(orderedMatch[1])
      return
    }

    flushLists(key)

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4 key={key} className="pt-1 text-sm font-extrabold">
          {renderInlineSegments(trimmed.slice(4))}
        </h4>
      )
      return
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h3 key={key} className="pt-1 text-base font-extrabold">
          {renderInlineSegments(trimmed.slice(3))}
        </h3>
      )
      return
    }

    if (trimmed.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={key}
          className="border-l-2 pl-3 text-xs italic opacity-90"
          style={{ borderColor: 'var(--fs-primary)' }}
        >
          {renderInlineSegments(trimmed.slice(2))}
        </blockquote>
      )
      return
    }

    blocks.push(
      <p key={key} className="leading-relaxed">
        {renderInlineSegments(trimmed)}
      </p>
    )
  })

  flushLists('end')

  return <div className="space-y-2 text-sm">{blocks}</div>
}
