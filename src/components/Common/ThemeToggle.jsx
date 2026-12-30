import { Moon, Sun } from 'lucide-react'
import useTheme from '../../hooks/useTheme.js'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button className="menu-action" onClick={toggleTheme} role="menuitem">
      {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
      <span>Switch to {theme === 'light' ? 'dark' : 'light'} mode</span>
    </button>
  )
}
