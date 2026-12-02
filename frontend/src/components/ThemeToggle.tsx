import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return <button
    type="button"
    className="icon-btn"
    aria-label={'Switch to ' + next + ' theme'}
    title={'Switch to ' + next + ' theme'}
    onClick={() => setTheme(next)}>
    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
  </button>
}
