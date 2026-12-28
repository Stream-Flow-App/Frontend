import { useAuth } from '../context/useAuth'
import { useMusic } from '../context/useMusic'
import { askToSignIn } from '../utils/events'
import { isSame } from '../utils/idOf'
import { showErrorToast, showSuccessToast } from '../utils/toast'

/** Whether this song is liked, and the function that changes it. */
export const useFavorite = (song) => {
  const { state, setFavorite } = useMusic()
  const { isAuthenticated } = useAuth()
  const isFavorite = state.favorites.some((favorite) => isSame(favorite, song))

  const toggleFavorite = async () => {
    if (!isAuthenticated) return askToSignIn()
    showSuccessToast(isFavorite ? `Removed "${song.title}" from favorites` : `Added "${song.title}" to favorites`)
    try {
      await setFavorite(song, !isFavorite)
    } catch {
      showErrorToast('Your favorites could not be saved. Please try again.')
    }
  }
  return { isFavorite, toggleFavorite }
}
