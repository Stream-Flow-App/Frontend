import { useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { useMusic } from '../../context/useMusic'
import { useDeleteSong } from '../../hooks/useDeleteSong'
import { useFavorite } from '../../hooks/useFavorite'
import { usePlaySong } from '../../hooks/usePlaySong'
import { isSame } from '../../utils/idOf'
import { shortArtists } from '../../utils/text'
import ConfirmModal from '../common/ConfirmModal'
import SongCover from './SongCover'
import SongMenu from './SongMenu'

/**
 * A song in a grid. `playlist` is the list around it, which becomes the queue.
 * In edit mode the cover shows edit and delete in place of play.
 */
export default function SongCard({ song, playlist = [], isEditMode = false, onEdit, onRemoveFromPlaylist }) {
  const { state } = useMusic()
  const { isAuthenticated } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorite(song)
  const playSong = usePlaySong()
  const deleteSong = useDeleteSong()
  const [isDeleting, setIsDeleting] = useState(false)

  const isCurrent = isSame(state.currentSong, song)
  const isPlaying = isCurrent && state.isPlaying
  const isInQueue = state.queue.some((queued) => isSame(queued, song))
  const play = () => playSong(song, playlist)
  const editing = { onEdit: () => onEdit(song), onDelete: () => setIsDeleting(true) }

  const confirmDelete = async () => {
    if (await deleteSong(song)) setIsDeleting(false)
  }

  return (
    <>
      <div
        className={`tile group relative has-[[aria-expanded=true]]:z-20 ${isEditMode ? '' : 'cursor-pointer'} ${isCurrent ? 'ring-2 ring-purple-500' : ''}`}
        onClick={(event) => { if (!isEditMode && !event.target.closest('button')) play() }}
      >
        <SongCover
          song={song}
          isAuthenticated={isAuthenticated}
          isPlaying={isPlaying}
          isFavorite={isAuthenticated && isFavorite}
          isWaiting={isInQueue && !isCurrent}
          editing={isEditMode ? editing : null}
          onPlay={play}
          onFavorite={toggleFavorite}
        />

        <h3 className={`font-sans font-semibold tracking-normal text-sm truncate ${isCurrent ? 'text-purple-700 dark:text-purple-400' : ''}`} title={song.title}>{song.title}</h3>
        <p className="text-xs truncate text-gray-600 dark:text-gray-400" title={song.artist}>{shortArtists(song.artist)}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs tabular-nums text-gray-600 dark:text-gray-400">{song.duration}</span>
          {!isEditMode && (
            <SongMenu
              song={song}
              isInQueue={isInQueue}
              editing={song.isUploaded ? editing : null}
              onRemoveFromPlaylist={onRemoveFromPlaylist && (() => onRemoveFromPlaylist(song))}
            />
          )}
        </div>
      </div>

      {isDeleting && (
        <ConfirmModal title="Delete Song" confirmText="Delete" onConfirm={confirmDelete} onClose={() => setIsDeleting(false)}>
          Delete <b>{song.title}</b>? This cannot be undone. The song also leaves every playlist and the queue.
        </ConfirmModal>
      )}
    </>
  )
}
