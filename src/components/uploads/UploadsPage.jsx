import { useCallback, useState } from 'react'
import { Disc3, Edit2, Music, X } from 'lucide-react'
import { fetchAlbum, fetchMyAlbums } from '../../api/albums'
import { fetchMyUploads } from '../../api/songs'
import { useMusic } from '../../context/useMusic'
import { useLoad } from '../../hooks/useLoad'
import { useWindowEvent } from '../../hooks/useWindowEvent'
import { LIBRARY_CHANGED } from '../../utils/events'
import { idOf } from '../../utils/idOf'
import { capitalize } from '../../utils/text'
import { showErrorToast } from '../../utils/toast'
import { Button, Tabs } from '../common/Button'
import { TilesLoader } from '../common/Loading'
import Notice from '../common/Notice'
import { EmptyState, ErrorState } from '../common/States'
import { PageTitle } from '../common/Text'
import ListCard from '../playlist/ListCard'
import SongGrid from '../songCard/SongGrid'
import AlbumModal from './AlbumModal'
import DeleteAlbumModal from './DeleteAlbumModal'
import SongModal from './SongModal'

export default function UploadsPage() {
  const { state: { uploads }, dispatch } = useMusic()
  const [view, setView] = useState('songs') // or 'albums'
  const [isEditMode, setIsEditMode] = useState(false)
  const [open, setOpen] = useState(null) // { song }, { album } or { deleting: album }

  // The songs live in the shared state, because the profile and the cards use them too
  const load = useCallback(async () => {
    const [songs, albums] = await Promise.all([fetchMyUploads(), fetchMyAlbums()])
    dispatch({ type: 'SET_UPLOADS', payload: songs })
    return albums
  }, [dispatch])
  const { data: albums, error, reload } = useLoad(load, 'Your uploads could not be loaded.')
  useWindowEvent(LIBRARY_CHANGED, reload)

  const close = () => setOpen(null)
  const editAlbum = async (album) => {
    try {
      setOpen({ album: await fetchAlbum(idOf(album)) }) // the list may not have all of its songs
    } catch {
      showErrorToast('The album could not be opened. Please try again.')
    }
  }

  const content = () => {
    if (error && !albums) return <ErrorState onRetry={reload}>{error}</ErrorState>
    if (!albums) return <TilesLoader />
    if (view === 'songs') {
      if (uploads.length === 0) return <EmptyState icon={Music} title="No songs uploaded yet">Use &quot;Upload Song&quot; in the menu to share your first track.</EmptyState>
      return <SongGrid songs={uploads} isEditMode={isEditMode} onEdit={(song) => setOpen({ song })} />
    }
    if (albums.length === 0) return <EmptyState icon={Disc3} title="No albums created yet">Use &quot;Create Album&quot; in the menu to group your songs.</EmptyState>
    return (
      <div className="tiles">
        {albums.map((album) => (
          <ListCard key={idOf(album)} list={album} kind="album" showStatus editing={isEditMode ? { onEdit: () => editAlbum(album), onDelete: () => setOpen({ deleting: album }) } : null} />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-3">
          <PageTitle>Your Uploads</PageTitle>
          <Tabs
            label="Your uploads"
            items={[{ id: 'songs', label: `Songs (${uploads.length})` }, { id: 'albums', label: `Albums (${albums?.length ?? 0})` }]}
            value={view}
            onChange={setView}
          />
        </div>
        {isEditMode
          ? <Button kind="secondary" icon={X} onClick={() => setIsEditMode(false)} className="self-start sm:self-auto">Cancel</Button>
          : <Button kind="secondary" icon={Edit2} onClick={() => setIsEditMode(true)} disabled={!(view === 'songs' ? uploads : albums)?.length} className="self-start sm:self-auto">Edit {capitalize(view)}</Button>}
      </header>

      {isEditMode && <Notice>Edit mode is on. Use the buttons on the {view} to edit or delete them.</Notice>}
      {content()}

      {open?.song && <SongModal song={open.song} onClose={close} />}
      {open?.album && <AlbumModal album={open.album} onClose={close} />}
      {open?.deleting && <DeleteAlbumModal album={open.deleting} onDeleted={close} onClose={close} />}
    </div>
  )
}
