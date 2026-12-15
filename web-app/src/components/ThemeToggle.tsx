import { Monitor, Moon, Sparkles, Sun } from 'lucide-react'
import { useTheme } from '@/hooks'
import type { ThemeMode } from '@/types'

const MODES: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'LIGHT', label: 'Light', icon: Sun },
  { value: 'DARK', label: 'Dark Navy', icon: Moon },
  { value: 'OLED_BLACK', label: 'OLED', icon: Sparkles },
  { value: 'SYSTEM', label: 'System', icon: Monitor },
]

export function ThemeToggle() {
  const { mode, setMode } = useTheme()

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border p-1"
      style={{
        backgroundColor: 'var(--fs-surface)',
        borderColor: 'var(--fs-border)',
      }}
    >
      {MODES.map(({ value, label, icon: Icon }) => {
        const active = mode === value
        return (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            aria-label={`Switch theme to ${label}`}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              active ? 'text-white shadow-sm' : 'opacity-70 hover:opacity-100'
            }`}
            style={
              active
                ? { backgroundColor: 'var(--fs-primary)' }
                : { color: 'var(--fs-text-secondary)' }
            }
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
