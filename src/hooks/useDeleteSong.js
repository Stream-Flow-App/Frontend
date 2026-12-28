import { useCallback } from 'react'
import { deleteSong } from '../api/songs'
import { useMusic } from '../context/useMusic'
import { tellLibraryChanged } from '../utils/events'
import { idOf } from '../utils/idOf'
import { reasonOf } from '../utils/libraryUtils'
import { showErrorToast, showSuccessToast } from '../utils/toast'

/** Deletes a song of mine everywhere and says how it went. Answers true when it is gone. */
export const useDeleteSong = () => {
  const { dispatch } = useMusic()
  return useCallback(async (song) => {
    try {
      await deleteSong(idOf(song))
    } catch (error) {
      showErrorToast(reasonOf(error, 'Failed to delete the song'))
      return false
    }
    dispatch({ type: 'FORGET_SONG', payload: idOf(song) })
    tellLibraryChanged()
    showSuccessToast(`"${song.title}" deleted successfully`)
    return true
  }, [dispatch])
}
