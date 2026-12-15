export type ThemeMode = 'SYSTEM' | 'DARK' | 'LIGHT' | 'OLED_BLACK'

export interface AccentPalette {
  name: string
  hex: string
  primary: string
  secondary: string
  glow: string
  onPrimary: string
  soft: string
}
