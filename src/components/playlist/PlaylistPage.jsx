import { ListMusic, Edit2, Trash2, Search, Globe, Lock, Share2, Copy, Check, Save } from "lucide-react"
import SongCard from "../songCard/SongCard.jsx"
import { useMusic } from "../../context/MusicContext"
import { useAuth } from "../../context/AuthContext"
import { useParams, useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import * as playlistUtils from "../../utils/playlistUtils"
import { isOwnedBy, savedCopyOf, descriptionOf, reasonOf, songsIn } from "../../utils/libraryUtils"
import { showToast } from "../../utils/toastUtils"
import PlaylistFormModal from "../modals/PlaylistFormModal"
import ConfirmModal from "../common/ConfirmModal"

export default function PlaylistPage() {
  const { state, deletePlaylist, updatePlaylist, removeSongFromPlaylist, fetchPlaylists } = useMusic()
  const { user, isAuthenticated } = useAuth()
  const { playlistId } = useParams()
  const navigate = useNavigate()
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isCloning, setIsCloning] = useState(false)
  
  const [fetchedPlaylist, setFetchedPlaylist] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Find the specific playlist by ID from context
  const contextPlaylist = state.playlists?.find(p => (p.id || p._id) === playlistId)
  
  // Prefer the fetched playlist, but never one that belongs to the page we just left
  const fetched = fetchedPlaylist && (fetchedPlaylist._id || fetchedPlaylist.id) === playlistId ? fetchedPlaylist : null
  const playlist = fetched || contextPlaylist
  // Until the playlist itself is loaded, its songs are only ids
  const { songs: playlistSongs, count: songCount, isPartial } = songsIn(playlist)

  const isOwner = isOwnedBy(playlist, user)
  const isSavedAlbum = Boolean(playlist?.isSavedAlbum)

  // The copy this person saved of somebody else's playlist
  const savedCopy = savedCopyOf(playlistId, state.playlists)
  const isSaved = Boolean(savedCopy)

  useEffect(() => {
    let isMounted = true
    const loadPlaylist = async () => {
      try {
        setIsLoading(true)
        const data = await playlistUtils.fetchPlaylistById(playlistId)
        if (isMounted && data.success) {
          setFetchedPlaylist(data.playlist)
        }
      } catch (err) {
        console.error("Failed to fetch playlist", err)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }
    
    loadPlaylist()
    
    return () => { isMounted = false }
  }, [playlistId])

  const showSaved = (response) => {
    if (response?.playlist) setFetchedPlaylist(response.playlist)
  }

  const handleUpdatePlaylist = async (name, description, isPublic) => {
    try {
      showSaved(await updatePlaylist(playlistId, { name, description, isPublic }))
      showToast('Playlist updated', 'success')
    } catch (e) {
      showToast(reasonOf(e, 'Failed to update playlist'), 'error')
    }
  }

  const handleRemoveSong = async (song) => {
    try {
      showSaved(await removeSongFromPlaylist(playlistId, song.id || song._id))
      showToast(`Removed "${song.title}" from the playlist`, 'success')
    } catch (e) {
      showToast(reasonOf(e, 'Failed to remove the song'), 'error')
    }
  }

  const handleDeleteClick = () => {
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    setShowDeleteModal(false)
    try {
      if (isOwner) {
        await deletePlaylist(playlistId)
        showToast(isSavedAlbum ? 'Album removed from your library' : 'Playlist deleted', 'success')
        navigate("/")
      } else if (savedCopy) {
        await deletePlaylist(savedCopy._id || savedCopy.id)
        showToast('Playlist removed from your library', 'success')
      }
    } catch (e) {
      showToast(reasonOf(e, 'Failed to delete playlist'), 'error')
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClonePlaylist = async () => {
    if (!isAuthenticated) {
      window.dispatchEvent(new CustomEvent('auth:required'));
      return;
    }
    if (isSaved) {
      setShowDeleteModal(true) // asks first
      return
    }
    try {
      setIsCloning(true);
      await playlistUtils.clonePlaylist(playlistId);
      showToast('Playlist saved to your library', 'success');
      fetchPlaylists().catch(() => {}); // the copy itself is saved by now
    } catch (e) {
      showToast(reasonOf(e, 'Failed to save playlist'), 'error');
    } finally {
      setIsCloning(false);
    }
  };

  // Handle loading state
  if (isLoading && !playlist) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  // Handle case where playlist is not found or user is not authorized
  if (!playlist) {
    return (
      <div className="text-center py-8 sm:py-16 px-4">
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
          <ListMusic className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" />
        </div>
        <h3 className="text-lg sm:text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Playlist not found
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg">
          The playlist you're looking for doesn't exist or is private.
        </p>
      </div>
    )
  }

  // What the delete button takes away: the playlist itself, or only the saved copy
  const removable = isOwner ? playlist : savedCopy
  const isSavedCopy = isSavedAlbum || !isOwner
  const removableCount = (removable?.audio || removable?.songs || []).length

  return (
    <>
      <div className="space-y-4 sm:space-y-6">
        {/* Header Section */}
        <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white break-words">
                {playlist.name}
              </h1>
              {playlist.isPublic ? (
                <div className="flex items-center space-x-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">
                  <Globe className="w-3 h-3" />
                  <span>Public</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full text-xs font-medium">
                  <Lock className="w-3 h-3" />
                  <span>Private</span>
                </div>
              )}
            </div>
            {isSavedAlbum && (
              <p className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 mb-2">{playlist.isAvailable === false
                ? 'The artist or StreamFlow has hidden this album. It comes back here if it is public again.'
                : 'Saved album. It updates when the artist updates it.'}</p>
            )}
            {descriptionOf(playlist) && (
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 line-clamp-2 mb-3 sm:mb-4">
                {descriptionOf(playlist)}
              </p>
            )}
            <div className="flex items-center space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              <span>
                {songCount} {songCount === 1 ? 'song' : 'songs'}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 sm:ml-4 flex-shrink-0">
            {playlist.isPublic && (
              <button
                onClick={handleShare}
                className="flex items-center space-x-2 px-5 py-2 rounded-full text-sm font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 shadow hover:shadow-md transition-all hover:text-purple-600 dark:hover:text-purple-400"
                title="Share playlist"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
                <span className="inline">{copied ? "Copied!" : "Share"}</span>
              </button>
            )}
            
            {isOwner && (
              <>
                {!isSavedAlbum && (
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex items-center space-x-2 px-5 py-2 rounded-full text-sm font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 shadow hover:shadow-md transition-all"
                  title="Edit playlist"
                >
                  <Edit2 className="w-4 h-4" />
                  <span className="inline">Edit</span>
                </button>
                )}
                <button
                  onClick={handleDeleteClick}
                  className="flex items-center space-x-2 px-5 py-2 rounded-full text-sm font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 shadow hover:shadow-md transition-all hover:text-red-600 dark:hover:text-red-400"
                  title={isSavedAlbum ? "Remove from Library" : "Delete playlist"}
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="inline">{isSavedAlbum ? "Remove" : "Delete"}</span>
                </button>
              </>
            )}
            
            {isAuthenticated && !isOwner && (
              <button
                onClick={handleClonePlaylist}
                disabled={isCloning}
                className={`flex items-center space-x-2 px-5 py-2 rounded-full text-sm font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow hover:shadow-md transition-all disabled:opacity-50 ${isSaved ? 'text-purple-600 dark:text-purple-400' : 'text-gray-700 dark:text-gray-200'}`}
                title={isSaved ? "Remove from Library" : "Save to Library"}
              >
                {isSaved ? (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span className="inline">Remove</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span className="inline">{isCloning ? 'Saving...' : 'Save'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>


        {isPartial && isLoading ? (
          <div className="flex justify-center py-10" role="status" aria-label="Loading songs">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
          </div>
        ) : isPartial && playlistSongs.length === 0 ? (
          <p className="text-center py-10 text-gray-500 dark:text-gray-400">The songs could not be loaded. Please refresh the page.</p>
        ) : playlistSongs.length === 0 ? (
          // No songs in playlist
          <div className="text-center py-8 sm:py-10">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <ListMusic className="w-10 h-10 sm:w-12 sm:h-12 text-purple-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2 sm:mb-3">
              {playlist.isAvailable === false ? 'This album is not available now' : 'No songs in this playlist yet'}
            </h3>
            {!isSavedAlbum && <p className="text-gray-400 dark:text-gray-500 text-sm mb-6 sm:mb-8 max-w-sm mx-auto px-4">
              Start building your playlist by adding your favorite songs from your library.
            </p>}
          </div>
        ) : (
          // Show songs grid - Mobile-first responsive grid
          <div className="tiles">
            {playlistSongs.map((song) => (
              <SongCard key={song.id || song._id} song={song} playlist={playlistSongs} onRemoveFromPlaylist={isOwner && !isSavedAlbum ? handleRemoveSong : null} />
            ))}
          </div>
        )}
      </div>

      {showEditModal && playlist && (
        <PlaylistFormModal playlist={playlist} onClose={() => setShowEditModal(false)} onSave={handleUpdatePlaylist} />
      )}

      <ConfirmModal
        isOpen={showDeleteModal && Boolean(removable)}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title={isSavedCopy ? "Remove from Library" : "Delete Playlist"}
        confirmText={isSavedCopy ? "Remove" : "Delete"}
        message={removable && (
          <>
            {isSavedCopy ? "Remove" : "Delete"} <b className="text-gray-900 dark:text-white">{removable.name}</b>?{" "}
            {!isSavedCopy
              ? `This cannot be undone. The playlist has ${removableCount} ${removableCount === 1 ? "song" : "songs"}; the songs themselves stay on StreamFlow.`
              : removable.isSavedAlbum
                ? "It leaves your library. You can save the album again any time."
                : "Your saved copy goes, with any changes you made to it. The original stays."}
          </>
        )}
      />
    </>
  )
}