interface ConfidenceRingProps {
  value: number
  verdict?: string
  size?: number
  label?: string
}

export function ConfidenceRing({
  value,
  verdict = 'REAL',
  size = 116,
  label = 'confidence',
}: ConfidenceRingProps) {
  const clamped = Math.max(0, Math.min(100, value))
  const strokeWidth = 9
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  const upper = verdict.toUpperCase()
  const strokeColor =
    upper === 'REAL'
      ? 'var(--fs-real)'
      : upper === 'MISLEADING' || upper === 'UNCERTAIN' || upper === 'UNVERIFIED' || clamped < 50
        ? 'var(--fs-warn)'
        : 'var(--fs-fake)'

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90 transform"
        aria-label={`${clamped}% ${label}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--fs-border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="tabular-nums text-2xl font-extrabold tracking-tight"
          style={{ color: 'var(--fs-text-primary)' }}
        >
          {clamped}%
        </span>
        <span
          className="text-[10px] font-semibold tracking-wider uppercase"
          style={{ color: 'var(--fs-text-tertiary)' }}
        >
          {label}
        </span>
      </div>
    </div>
  )
}
