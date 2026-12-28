import { createContext, useContext } from 'react'

export const ThemeContext = createContext(null)

/** { isDark, toggleTheme } */
export const useTheme = () => {
  const theme = useContext(ThemeContext)
  if (!theme) throw new Error('useTheme must be used within a ThemeProvider')
  return theme
}
