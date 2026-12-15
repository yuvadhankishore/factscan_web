import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AccentPalette, ThemeMode } from '@/types'
import { readStoredJson, writeStoredJson } from '@/utilities'
import { ACCENT_PALETTES, ThemeContext } from './theme.context'

const MODE_KEY = 'factscan_theme_mode'
const PALETTE_KEY = 'factscan_theme_palette'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    readStoredJson<ThemeMode>(MODE_KEY, 'DARK')
  )
  const [paletteName, setPaletteName] = useState<string>(() =>
    readStoredJson<string>(PALETTE_KEY, 'Cyber Cyan')
  )
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches)
    mq.addEventListener('change', listener)
    return () => mq.removeEventListener('change', listener)
  }, [])

  const resolvedMode: 'DARK' | 'LIGHT' | 'OLED_BLACK' =
    mode === 'SYSTEM' ? (systemPrefersDark ? 'DARK' : 'LIGHT') : mode

  const palette = useMemo(
    () => ACCENT_PALETTES.find((p) => p.name === paletteName) ?? ACCENT_PALETTES[0],
    [paletteName]
  )

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', resolvedMode)
    root.classList.toggle('dark', resolvedMode !== 'LIGHT')
    root.style.setProperty('--fs-primary', palette.primary)
    root.style.setProperty('--fs-secondary', palette.secondary)
    root.style.setProperty('--fs-glow', palette.glow)
    root.style.setProperty('--fs-on-primary', palette.onPrimary)
    root.style.setProperty('--fs-primary-soft', palette.soft)
  }, [resolvedMode, palette])

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode)
    writeStoredJson(MODE_KEY, nextMode)
  }, [])

  const setPalette = useCallback((nextPalette: AccentPalette) => {
    setPaletteName(nextPalette.name)
    writeStoredJson(PALETTE_KEY, nextPalette.name)
  }, [])

  const value = useMemo(
    () => ({ mode, resolvedMode, palette, setMode, setPalette }),
    [mode, resolvedMode, palette, setMode, setPalette]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
