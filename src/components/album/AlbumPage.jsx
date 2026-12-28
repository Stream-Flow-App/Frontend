import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Music, Pause, Play, Save, Trash2 } from 'lucide-react'
import { fetchAlbum } from '../../api/albums'
import { useAuth } from '../../context/useAuth'
import { useMusic } from '../../context/useMusic'
import { useLoad } from '../../hooks/useLoad'
import { usePlaySong } from '../../hooks/usePlaySong'
import { idOf, isSame } from '../../utils/idOf'
import { descriptionOf, reasonOf, savedCopyOf, songsIn } from '../../utils/libraryUtils'
import { count } from '../../utils/text'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { PictureHeader } from '../common/Banner'
import { Button, IconButton } from '../common/Button'
import { PageLoader } from '../common/Loading'
import Notice from '../common/Notice'
import { Cover } from '../common/Picture'
import { EmptyState, ErrorState } from '../common/States'
import { Note } from '../common/Text'
import AlbumSongs from './AlbumSongs'

/** Puts the album in my library or takes it out. */
const useSavedAlbum = (album) => {
  const { state, createPlaylist, deletePlaylist, fetchPlaylists } = useMusic()
  const [isBusy, setIsBusy] = useState(false)
  const copy = savedCopyOf(idOf(album), state.playlists)

  const toggle = async () => {
    setIsBusy(true)
    try {
      if (copy) await deletePlaylist(idOf(copy))
      else await createPlaylist({ name: album.name, originalId: idOf(album) }) // the server copies the cover and songs from the album itself
      showSuccessToast(copy ? 'Album removed from your library' : 'Album saved to your library')
      fetchPlaylists().catch(() => {}) // the album itself is saved by now
    } catch (error) {
      showErrorToast(reasonOf(error, copy ? 'Failed to remove album' : 'Failed to save album'))
    }
    setIsBusy(false)
  }
  return { isSaved: Boolean(copy), isBusy, toggle }
}

const EDIT_NOTES = {
  rejected: 'This edit was rejected. Listeners still see the album as it was. You can edit it again.',
  pending: 'This edit waits for review. Until then, listeners see the album as it was.',
}

function Album({ album }) {
  const { state, dispatch } = useMusic()
  const { isAuthenticated } = useAuth()
  const playSong = usePlaySong()
  const { isSaved, isBusy, toggle } = useSavedAlbum(album)

  const { songs } = songsIn(album)
  const artists = [...new Set(songs.flatMap((song) => song.artists))].join(', ') || 'Unknown Artist'
  const isInPlayer = songs.length > 0 && state.originalPlaylist.length === songs.length && songs.every((song, i) => isSame(song, state.originalPlaylist[i]))
  const isPlaying = isInPlayer && state.isPlaying
  const playAlbum = () => {
    if (isInPlayer) dispatch({ type: 'TOGGLE_PLAY' })
    else if (songs.length > 0) playSong(songs[0], songs)
  }

  return (
    <div className="space-y-6">
      <PictureHeader
        kind="Album"
        title={album.name}
        picture={(
          <div className="group relative w-44 h-44 sm:w-52 sm:h-52 flex-shrink-0 rounded-2xl overflow-hidden shadow-2xl">
            <Cover of={album.cover ? album : songs[0]} width={640} alt={`${album.name} cover`} className="w-full h-full transition-transform duration-500 group-hover:scale-105" />
            <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${isPlaying ? '' : '[@media(hover:hover)]:opacity-0 group-hover:!opacity-100 focus-within:!opacity-100'}`}>
              <IconButton kind="primary" size="xl" label={isPlaying ? 'Pause album' : 'Play album'} icon={isPlaying ? Pause : Play} onClick={playAlbum} disabled={songs.length === 0} />
            </div>
          </div>
        )}
      >
        {descriptionOf(album) && <Note className="max-w-md">{descriptionOf(album)}</Note>}
        <Note>By <b className="font-semibold text-gray-900 dark:text-white">{artists}</b> · {count(songs.length, 'track')}</Note>
        {isAuthenticated && (
          <div className="pt-2"><Button kind="secondary" icon={isSaved ? Trash2 : Save} onClick={toggle} busy={isBusy}>{isSaved ? 'Remove from Library' : 'Save to Library'}</Button></div>
        )}
      </PictureHeader>

      {album.isLive && EDIT_NOTES[album.status] && <Notice>{EDIT_NOTES[album.status]}</Notice>}
      {songs.length > 0
        ? <AlbumSongs name={album.name} songs={songs} />
        : <EmptyState icon={Music} title="No tracks in this album yet" />}
    </div>
  )
}

export default function AlbumPage() {
  const { albumId } = useParams()
  const { data: album, error } = useLoad(useCallback(() => fetchAlbum(albumId), [albumId]), 'The album you are looking for does not exist.')
  if (error) return <ErrorState title="Album Not Found" action={<Button to="/">Go Home</Button>}>{error}</ErrorState>
  return album ? <Album album={album} /> : <PageLoader>Loading album...</PageLoader>
}
