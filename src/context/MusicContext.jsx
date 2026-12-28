import { useEffect, useMemo, useReducer } from 'react'
import { createLibraryActions } from './libraryActions'
import { initialState, musicReducer } from './musicReducer'
import { useAuth } from './useAuth'
import { MusicContext } from './useMusic'

const KEY = 'musicAppData'

/** Volume and repeat stay in this browser. The library and the queue belong to the account. */
const startState = () => {
  try {
    const { volume, repeatMode } = JSON.parse(localStorage.getItem(KEY)) || {}
    return {
      ...initialState,
      ...(typeof volume === 'number' && { volume: Math.max(0, Math.min(1, volume)) }),
      ...(['off', 'all', 'one'].includes(repeatMode) && { repeatMode }),
    }
  } catch {
    return initialState
  }
}

export function MusicProvider({ children }) {
  const [state, dispatch] = useReducer(musicReducer, undefined, startState)
  const actions = useMemo(() => createLibraryActions(dispatch), [])
  const { user } = useAuth()
  const { volume, repeatMode } = state

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ volume, repeatMode }))
  }, [volume, repeatMode])

  useEffect(() => {
    if (!user) {
      dispatch({ type: 'SET_LIBRARY', payload: {} })
      return
    }
    // The client logs a failure, and what was there stays
    actions.fetchPlaylists().catch(() => {})
    actions.fetchFavorites().catch(() => {})
  }, [user, actions])

  const value = useMemo(() => ({ state, dispatch, ...actions }), [state, actions])
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
}
