import { createContext } from 'react'
import type { AccentPalette, ThemeMode } from '@/types'

export const ACCENT_PALETTES: AccentPalette[] = [
  {
    name: 'Cyber Cyan',
    hex: '#00E5FF',
    primary: '#00E5FF',
    secondary: '#0284C7',
    glow: '#38BDF8',
    onPrimary: '#070A11',
    soft: 'rgba(0, 229, 255, 0.14)',
  },
  {
    name: 'Electric Blue',
    hex: '#2563EB',
    primary: '#2563EB',
    secondary: '#1D4ED8',
    glow: '#60A5FA',
    onPrimary: '#FFFFFF',
    soft: 'rgba(37, 99, 235, 0.14)',
  },
  {
    name: 'Emerald Green',
    hex: '#10B981',
    primary: '#10B981',
    secondary: '#059669',
    glow: '#34D399',
    onPrimary: '#06281E',
    soft: 'rgba(16, 185, 129, 0.14)',
  },
  {
    name: 'Neon Purple',
    hex: '#8B5CF6',
    primary: '#8B5CF6',
    secondary: '#6D28D9',
    glow: '#A78BFA',
    onPrimary: '#FFFFFF',
    soft: 'rgba(139, 92, 246, 0.14)',
  },
  {
    name: 'Sunset Amber',
    hex: '#F59E0B',
    primary: '#F59E0B',
    secondary: '#D97706',
    glow: '#FBBF24',
    onPrimary: '#0F172A',
    soft: 'rgba(245, 158, 11, 0.14)',
  },
  {
    name: 'Crimson Rose',
    hex: '#F43F5E',
    primary: '#F43F5E',
    secondary: '#E11D48',
    glow: '#FB7185',
    onPrimary: '#FFFFFF',
    soft: 'rgba(244, 63, 94, 0.14)',
  },
  {
    name: 'Midnight Sapphire',
    hex: '#38BDF8',
    primary: '#38BDF8',
    secondary: '#0369A1',
    glow: '#7DD3FC',
    onPrimary: '#070A11',
    soft: 'rgba(56, 189, 248, 0.14)',
  },
  {
    name: 'Mint Obsidian',
    hex: '#14B8A6',
    primary: '#14B8A6',
    secondary: '#0F766E',
    glow: '#5EEAD4',
    onPrimary: '#042F2E',
    soft: 'rgba(20, 184, 166, 0.14)',
  },
  {
    name: 'Golden Mirage',
    hex: '#EAB308',
    primary: '#EAB308',
    secondary: '#A16207',
    glow: '#FDE047',
    onPrimary: '#0F172A',
    soft: 'rgba(234, 179, 8, 0.15)',
  },
  {
    name: 'Solar Flare',
    hex: '#FF6B00',
    primary: '#FF6B00',
    secondary: '#C2410C',
    glow: '#FB923C',
    onPrimary: '#FFFFFF',
    soft: 'rgba(255, 107, 0, 0.14)',
  },
]

export interface ThemeContextValue {
  mode: ThemeMode
  resolvedMode: 'DARK' | 'LIGHT' | 'OLED_BLACK'
  palette: AccentPalette
  setMode: (mode: ThemeMode) => void
  setPalette: (palette: AccentPalette) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
