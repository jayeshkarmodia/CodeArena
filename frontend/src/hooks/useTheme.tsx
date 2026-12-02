import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Theme } from '../types/workspace'

const ThemeContext = createContext<{ theme: Theme; setTheme: (value: Theme) => void } | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, update] = useState<Theme>(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  function setTheme(value: Theme) {
    document.documentElement.dataset.theme = value
    update(value)
    try { localStorage.setItem('codearena-theme', value) } catch { /* In private storage modes the session theme still works. */ }
  }
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('ThemeProvider is required')
  return context
}
