import { useState } from 'react'
import { ListMusic, Plus } from 'lucide-react'
import { useMusic } from '../../context/useMusic'
import { idOf } from '../../utils/idOf'
import { reasonOf, songsIn } from '../../utils/libraryUtils'
import { count } from '../../utils/text'
import { showErrorToast } from '../../utils/toast'
import { IconButton } from '../common/Button'
import { GroupLabel } from '../common/Text'
import PlaylistFormModal from '../modals/PlaylistFormModal'
import NavItem from './NavItem'

export default function PlaylistNav({ onNavigate }) {
  const { state, createPlaylist } = useMusic()
  const [isCreating, setIsCreating] = useState(false)

  const create = (details) => createPlaylist(details).catch((error) => showErrorToast(reasonOf(error, 'Failed to create the playlist')))
  const noteOf = (playlist) => {
    const { count: songs } = songsIn(playlist)
    return songs > 0 && count(songs, 'song')
  }

  return (
    <div className="py-2 flex-1 flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-1 pl-3 sm:pl-4">
        <GroupLabel>Playlists ({state.playlists.length})</GroupLabel>
        <IconButton size="lg" label="Create new playlist" icon={Plus} onClick={() => setIsCreating(true)} />
      </div>
      <nav aria-label="Playlists" className="space-y-1 overflow-y-auto flex-1 pr-1">
        {state.playlists.map((playlist) => (
          <NavItem key={idOf(playlist)} to={`/playlist/${idOf(playlist)}`} icon={ListMusic} note={noteOf(playlist)} onClick={onNavigate}>{playlist.name}</NavItem>
        ))}
      </nav>
      {isCreating && <PlaylistFormModal onClose={() => setIsCreating(false)} onSave={create} />}
    </div>
  )
}
