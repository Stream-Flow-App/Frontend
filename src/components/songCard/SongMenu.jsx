import { Edit2, ListMinus, MoreHorizontal, Music, PlayCircle, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useMusic } from '../../context/useMusic'
import { askToSignIn } from '../../utils/events'
import { showSuccessToast } from '../../utils/toast'
import { IconButton, MenuItem } from '../common/Button'
import Dropdown, { MenuLine } from '../common/Dropdown'

/** `editing` is { onEdit, onDelete } for a song of one's own. */
export default function SongMenu({ song, isInQueue, editing, onRemoveFromPlaylist }) {
  const { dispatch } = useMusic()
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <IconButton label="Sign in for more options" icon={MoreHorizontal} onClick={() => askToSignIn()} className="inline-flex -m-2" />
  }

  const addToQueue = () => {
    dispatch({ type: 'ADD_TO_QUEUE', payload: song })
    showSuccessToast(`"${song.title}" added to queue`)
  }
  const playNext = () => {
    dispatch({ type: 'ADD_NEXT', payload: song })
    showSuccessToast(`"${song.title}" will play next`)
  }

  return (
    <Dropdown side="above" button={(button) => <IconButton label="More options" icon={MoreHorizontal} className="inline-flex -m-2" {...button} />}>
      <MenuItem icon={Plus} onClick={addToQueue} disabled={isInQueue}>{isInQueue ? 'In Queue' : 'Add to Queue'}</MenuItem>
      <MenuItem icon={PlayCircle} onClick={playNext}>Play Next</MenuItem>
      <MenuLine />
      <MenuItem icon={Music} onClick={() => dispatch({ type: 'CHOOSE_PLAYLIST_FOR', payload: song })}>Add to Playlist</MenuItem>
      {onRemoveFromPlaylist && <MenuItem icon={ListMinus} onClick={onRemoveFromPlaylist}>Remove from Playlist</MenuItem>}
      {editing && (
        <>
          <MenuLine />
          <MenuItem icon={Edit2} onClick={editing.onEdit}>Edit</MenuItem>
          <MenuItem icon={Trash2} danger onClick={editing.onDelete}>Delete</MenuItem>
        </>
      )}
    </Dropdown>
  )
}
