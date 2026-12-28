import { smallImage, NO_COVER, onCoverError } from "../../utils/smallImage"
import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import Modal from '../common/Modal'
import { useMusic } from '../../context/MusicContext'
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils'
import { reasonOf } from '../../utils/libraryUtils'

export default function PlaylistSelectionModal() {
  const { state, closePlaylistModal, createPlaylist, addSongToPlaylist, fetchPlaylists } = useMusic()
  const [newPlaylistName, setNewPlaylistName] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [loading, setLoading] = useState(false)

  const isOpen = state.playlistModal?.isOpen
  const song = state.playlistModal?.song

  useEffect(() => {
    if (isOpen) {
      fetchPlaylists().catch(() => showErrorToast('Could not load your playlists'))
      setIsCreating(false)
      setNewPlaylistName('')
      setIsPublic(false)
    }
  }, [isOpen, fetchPlaylists])

  if (!isOpen || !song) return null

  // A saved album follows the artist's album, so songs cannot be added to it
  const playlists = state.playlists.filter((p) => !p.isSavedAlbum)

  const handleClose = () => {
    closePlaylistModal()
  }

  const handleCreatePlaylist = async (e) => {
    e.preventDefault()
    if (!newPlaylistName.trim()) return

    try {
      setLoading(true)
      await createPlaylist(newPlaylistName.trim(), "", isPublic, [song.id || song._id])
      showSuccessToast(`Added to "${newPlaylistName.trim()}"`)
      handleClose()
    } catch (error) {
      showErrorToast(reasonOf(error, 'Failed to create the playlist'))
    } finally {
      setLoading(false)
    }
  }

  const handleAddToPlaylist = async (playlistId) => {
    try {
      setLoading(true)
      await addSongToPlaylist(playlistId, song.id || song._id)
      showSuccessToast('Added to the playlist')
      handleClose()
    } catch (error) {
      showErrorToast(reasonOf(error, 'Failed to add the song'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Add to Playlist" size="sm" onClose={handleClose} busy={loading} closeOnBackdrop={!isCreating}>
      {!isCreating ? (
        <button
          onClick={() => setIsCreating(true)}
          className="w-full flex items-center gap-3 p-2 mb-3 rounded-xl border border-dashed border-gray-300 dark:border-white/20 hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors text-left text-sm font-medium"
        >
          <span className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </span>
          New Playlist
        </button>
      ) : (
        <form onSubmit={handleCreatePlaylist} className="pb-5 mb-3 space-y-4 border-b border-gray-200 dark:border-white/10">
          <input type="text" autoFocus aria-label="Playlist name" placeholder="Playlist name" value={newPlaylistName} onChange={(e) => setNewPlaylistName(e.target.value)} maxLength={30} className="field" disabled={loading} />
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="w-4 h-4 accent-purple-600" />
            Make playlist public
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setIsCreating(false)} className="btn-secondary" disabled={loading}>Cancel</button>
            <button type="submit" disabled={!newPlaylistName.trim() || loading} className="btn-primary">Create</button>
          </div>
        </form>
      )}

      <div className="space-y-1">
        {playlists.map((playlist) => {
          const tracks = playlist.audio || playlist.songs || []
          const isAdded = tracks.some((t) => (t._id || t.id || t) === (song._id || song.id))
          return (
            <button
              key={playlist._id || playlist.id}
              onClick={() => handleAddToPlaylist(playlist._id || playlist.id)}
              disabled={isAdded || loading}
              className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-left disabled:cursor-not-allowed disabled:hover:bg-transparent"
            >
              <img
                src={playlist.cover && playlist.cover !== 'No Cover' ? smallImage(playlist.cover, 160) : NO_COVER}
                onError={onCoverError}
                alt=""
                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
              />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold truncate">{playlist.name}</span>
                <span className="block text-xs text-gray-600 dark:text-gray-400">{tracks.length} {tracks.length === 1 ? 'song' : 'songs'}</span>
              </span>
              {isAdded && <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Added</span>}
            </button>
          )
        })}
        {playlists.length === 0 && !isCreating && (
          <p className="py-4 text-center text-sm text-gray-600 dark:text-gray-400">You don't have any playlists yet.</p>
        )}
      </div>
    </Modal>
  )
}
