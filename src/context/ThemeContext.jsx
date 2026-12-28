import { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './useTheme'

const KEY = 'theme'
const system = window.matchMedia('(prefers-color-scheme: dark)')

/** Follows the device until the person chooses. */
export function ThemeProvider({ children }) {
  const [chosen, setChosen] = useState(() => localStorage.getItem(KEY))
  const [systemIsDark, setSystemIsDark] = useState(system.matches)
  const isDark = chosen ? chosen === 'dark' : systemIsDark

  useEffect(() => {
    const onChange = (event) => setSystemIsDark(event.matches)
    system.addEventListener('change', onChange)
    return () => system.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  const toggleTheme = useCallback(() => {
    const next = isDark ? 'light' : 'dark'
    localStorage.setItem(KEY, next)
    setChosen(next)
  }, [isDark])

  const value = useMemo(() => ({ isDark, toggleTheme }), [isDark, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
