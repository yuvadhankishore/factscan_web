import { ShieldCheck } from 'lucide-react'

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 shadow-sm"
        style={{
          backgroundColor: 'var(--fs-primary)',
          color: 'var(--fs-on-primary)',
        }}
      >
        <ShieldCheck className="h-5 w-5" strokeWidth={2.25} />
      </div>
      {!compact && (
        <div className="flex items-baseline gap-1 font-extrabold tracking-tight">
          <span className="text-base" style={{ color: 'var(--fs-text-primary)' }}>
            FactScan
          </span>
          <span className="text-base" style={{ color: 'var(--fs-primary)' }}>
            AI
          </span>
        </div>
      )}
    </div>
  )
}
