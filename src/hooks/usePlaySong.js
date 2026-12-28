import { useAuth } from '../context/useAuth'
import { useMusic } from '../context/useMusic'
import { askToSignIn } from '../utils/events'
import { isSame } from '../utils/idOf'

/** play(song, itsList): starts the song and makes its list the queue, or pauses it when it is the one playing. */
export const usePlaySong = () => {
  const { state, dispatch } = useMusic()
  const { isAuthenticated } = useAuth()
  const { currentSong, isPlaying, queue } = state

  return (song, list = []) => {
    if (!isAuthenticated) return askToSignIn()
    // A song that stands alone in the queue gets its list back
    const isOnlyPaused = isSame(currentSong, song) && (isPlaying || queue.length > 1)
    dispatch(isOnlyPaused ? { type: 'TOGGLE_PLAY' } : { type: 'PLAY_SONG', payload: { song, playlist: list } })
  }
}
