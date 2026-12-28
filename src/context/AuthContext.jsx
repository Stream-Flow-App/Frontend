import { useCallback, useEffect, useMemo, useState } from 'react'
import { loginUser, logoutUser, registerUser, resumeUser } from '../api/account'
import { isStoredUserKey } from '../api/storedUser'
import { useWindowEvent } from '../hooks/useWindowEvent'
import { SIGNED_OUT } from '../utils/events'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    resumeUser().then(setUser).finally(() => setIsLoading(false))
  }, [])

  useWindowEvent(SIGNED_OUT, () => setUser(null))
  useWindowEvent('storage', ({ key, newValue }) => {
    if (isStoredUserKey(key) && !newValue) setUser(null) // signed out in another tab
  })

  const enter = useCallback((found) => {
    setUser(found)
    return found
  }, [])
  const login = useCallback(async (credentials, remember) => enter(await loginUser(credentials, remember)), [enter])
  const register = useCallback(async (details) => enter(await registerUser(details)), [enter])
  const logout = useCallback(async () => {
    await logoutUser()
    setUser(null)
  }, [])
  const updateUser = useCallback((changes) => setUser((before) => ({ ...before, ...changes })), [])

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), isLoading, login, register, logout, updateUser }),
    [user, isLoading, login, register, logout, updateUser],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
