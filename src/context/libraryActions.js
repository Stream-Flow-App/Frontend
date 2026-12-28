import * as playlists from '../api/playlists'
import { fetchFavorites, toggleFavorite } from '../api/songs'
import { idOf } from '../utils/idOf'

/** What changes the library on the server and then here. Each one throws when the server refuses. */
export const createLibraryActions = (dispatch) => ({
  fetchPlaylists: async () => dispatch({ type: 'SET_PLAYLISTS', payload: await playlists.fetchMyPlaylists() }),
  fetchFavorites: async () => dispatch({ type: 'SET_FAVORITES', payload: await fetchFavorites() }),

  createPlaylist: async (details) => {
    const playlist = await playlists.createPlaylist(details)
    dispatch({ type: 'ADD_PLAYLIST', payload: playlist })
    return playlist
  },
  updatePlaylist: async (id, changes) => {
    const playlist = await playlists.updatePlaylist(id, changes)
    dispatch({ type: 'REPLACE_PLAYLIST', payload: playlist })
    return playlist
  },
  deletePlaylist: async (id) => {
    await playlists.deletePlaylist(id)
    dispatch({ type: 'REMOVE_PLAYLIST', payload: id })
  },
  addSongToPlaylist: async (id, songId) => {
    const playlist = await playlists.addSong(id, songId)
    dispatch({ type: 'REPLACE_PLAYLIST', payload: playlist })
    return playlist
  },
  removeSongFromPlaylist: async (id, songId) => {
    const playlist = await playlists.removeSong(id, songId)
    dispatch({ type: 'REPLACE_PLAYLIST', payload: playlist })
    return playlist
  },

  /** Shows the heart at once, and takes it back when the server refuses. */
  setFavorite: async (song, isFavorite) => {
    const show = (on) => dispatch(on ? { type: 'ADD_TO_FAVORITES', payload: song } : { type: 'REMOVE_FROM_FAVORITES', payload: idOf(song) })
    show(isFavorite)
    try {
      await toggleFavorite(idOf(song))
    } catch (error) {
      show(!isFavorite)
      throw error
    }
  },
})
