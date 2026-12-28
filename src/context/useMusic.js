import { createContext, useContext } from 'react'

export const MusicContext = createContext(null)

/** { state, dispatch } of the player and the library (see musicReducer), with the actions of libraryActions. */
export const useMusic = () => {
  const music = useContext(MusicContext)
  if (!music) throw new Error('useMusic must be used within a MusicProvider')
  return music
}
