import { Check, Monitor, Moon, Sparkles, Sun } from 'lucide-react'
import { useTheme } from '@/hooks'
import { ACCENT_PALETTES } from '@/store'
import type { ThemeMode } from '@/types'

const DISPLAY_MODES: {
  value: ThemeMode
  title: string
  subtitle: string
  icon: typeof Sun
}[] = [
  { value: 'SYSTEM', title: 'System Default', subtitle: 'Match browser preference', icon: Monitor },
  { value: 'LIGHT', title: 'Bright Light', subtitle: 'High-clarity daytime canvas', icon: Sun },
  { value: 'DARK', title: 'Dark Navy', subtitle: 'Low-light investigative slate', icon: Moon },
  { value: 'OLED_BLACK', title: 'OLED Pitch Black', subtitle: 'Pure #000000 high contrast', icon: Sparkles },
]

export function ThemeCustomizerPanel() {
  const { mode, resolvedMode, palette, setMode, setPalette } = useTheme()

  return (
    <div className="space-y-6">
      <div>
        <p
          className="text-[11px] font-bold tracking-[0.08em] uppercase"
          style={{ color: 'var(--fs-text-tertiary)' }}
        >
          Display Mode ({resolvedMode})
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DISPLAY_MODES.map(({ value, title, subtitle, icon: Icon }) => {
            const active = mode === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition"
                style={{
                  backgroundColor: active ? 'var(--fs-primary-soft)' : 'var(--fs-card)',
                  borderColor: active ? 'var(--fs-primary)' : 'var(--fs-border)',
                }}
              >
                <Icon
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: active ? 'var(--fs-primary)' : 'var(--fs-text-tertiary)' }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold" style={{ color: 'var(--fs-text-primary)' }}>
                    {title}
                  </p>
                  <p className="mt-0.5 text-[11px]" style={{ color: 'var(--fs-text-tertiary)' }}>
                    {subtitle}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <p
            className="text-[11px] font-bold tracking-[0.08em] uppercase"
            style={{ color: 'var(--fs-text-tertiary)' }}
          >
            Accent Palette (10 Presets)
          </p>
          <span className="text-xs font-bold" style={{ color: 'var(--fs-primary)' }}>
            {palette.name}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {ACCENT_PALETTES.map((item) => {
            const active = item.name === palette.name
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setPalette(item)}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition"
                style={{
                  backgroundColor: active ? item.soft : 'var(--fs-card)',
                  borderColor: active ? item.primary : 'var(--fs-border)',
                }}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: item.primary, color: item.onPrimary }}
                >
                  {active && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
                <span
                  className="truncate text-xs font-semibold"
                  style={{ color: 'var(--fs-text-primary)' }}
                >
                  {item.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
