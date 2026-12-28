import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, Edit2, Globe, ListMusic, Lock, Save, Share2, Trash2 } from 'lucide-react'
import { clonePlaylist, fetchPlaylist } from '../../api/playlists'
import { useAuth } from '../../context/useAuth'
import { useMusic } from '../../context/useMusic'
import { useLoad } from '../../hooks/useLoad'
import { idOf } from '../../utils/idOf'
import { descriptionOf, isOwnedBy, reasonOf, savedCopyOf, songsIn } from '../../utils/libraryUtils'
import { count } from '../../utils/text'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { PageLoader } from '../common/Loading'
import Notice from '../common/Notice'
import { EmptyState, ErrorState } from '../common/States'
import { Note, PageTitle } from '../common/Text'
import PlaylistFormModal from '../modals/PlaylistFormModal'
import SongGrid from '../songCard/SongGrid'
import RemovePlaylistModal from './RemovePlaylistModal'

function ShareButton() {
  const [isCopied, setIsCopied] = useState(false)
  const share = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }
  return <Button kind="secondary" icon={isCopied ? Check : Share2} onClick={share} title="Share playlist">{isCopied ? 'Copied!' : 'Share'}</Button>
}

export default function PlaylistPage() {
  const { playlistId } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { state, updatePlaylist, deletePlaylist, removeSongFromPlaylist, fetchPlaylists } = useMusic()
  const { data, setData, error, reload } = useLoad(useCallback(() => fetchPlaylist(playlistId), [playlistId]))
  const [open, setOpen] = useState(null) // 'edit' or 'remove'
  const [isSaving, setIsSaving] = useState(false)

  // The library knows it already, though its songs are only ids there
  const playlist = data || state.playlists.find((mine) => idOf(mine) === playlistId)
  if (!playlist) {
    if (!error) return <PageLoader>Loading playlist...</PageLoader>
    return <ErrorState title="Playlist not found" action={<Button to="/">Go Home</Button>}>The playlist you&apos;re looking for doesn&apos;t exist or is private.</ErrorState>
  }

  const { songs, count: songCount, isPartial } = songsIn(playlist)
  const isOwner = isOwnedBy(playlist, user)
  const { isSavedAlbum } = playlist
  const isHidden = playlist.isAvailable === false
  const canEdit = isOwner && !isSavedAlbum
  const savedCopy = savedCopyOf(playlistId, state.playlists)

  /** Does it, says so, or says why not. */
  const attempt = async (action, done, failed) => {
    try {
      await action()
      showSuccessToast(done)
    } catch (reason) {
      showErrorToast(reasonOf(reason, failed))
    }
  }
  const save = (details) => attempt(async () => setData(await updatePlaylist(playlistId, details)), 'Playlist updated', 'Failed to update playlist')
  const removeSong = (song) => attempt(
    async () => setData(await removeSongFromPlaylist(playlistId, idOf(song))),
    `Removed "${song.title}" from the playlist`,
    'Failed to remove the song',
  )
  const saveCopy = async () => {
    setIsSaving(true)
    await attempt(async () => {
      await clonePlaylist(playlistId)
      fetchPlaylists().catch(() => {}) // the copy itself is saved by now
    }, 'Playlist saved to your library', 'Failed to save playlist')
    setIsSaving(false)
  }
  const remove = async () => {
    const what = isSavedAlbum ? 'Album removed from your library' : isOwner ? 'Playlist deleted' : 'Playlist removed from your library'
    await attempt(async () => {
      await deletePlaylist(isOwner ? playlistId : idOf(savedCopy))
      if (isOwner) navigate('/')
    }, what, 'Failed to delete playlist')
    setOpen(null)
  }

  const songList = () => {
    if (isPartial && !error) return <PageLoader>Loading songs...</PageLoader>
    if (isPartial) return <ErrorState title="The songs could not be loaded" onRetry={reload} />
    if (songs.length > 0) return <SongGrid songs={songs} onRemoveFromPlaylist={canEdit ? removeSong : undefined} />
    return (
      <EmptyState icon={ListMusic} title={isHidden ? 'This album is not available now' : 'No songs in this playlist yet'}>
        {canEdit && 'Start building your playlist: choose "Add to Playlist" in the menu of any song.'}
      </EmptyState>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <PageTitle>{playlist.name}</PageTitle>
            {playlist.isPublic ? <Badge tone="green" icon={Globe}>Public</Badge> : <Badge icon={Lock}>Private</Badge>}
          </div>
          {descriptionOf(playlist) && <Note className="sm:text-base">{descriptionOf(playlist)}</Note>}
          <Note>{count(songCount, 'song')}</Note>
        </div>

        <div className="flex flex-wrap gap-2 flex-shrink-0">
          {playlist.isPublic && <ShareButton />}
          {canEdit && <Button kind="secondary" icon={Edit2} onClick={() => setOpen('edit')} title="Edit playlist">Edit</Button>}
          {isOwner && (
            <Button kind="dangerSoft" icon={Trash2} onClick={() => setOpen('remove')} title={isSavedAlbum ? 'Remove from Library' : 'Delete playlist'}>{isSavedAlbum ? 'Remove' : 'Delete'}</Button>
          )}
          {isAuthenticated && !isOwner && (savedCopy
            ? <Button kind="dangerSoft" icon={Trash2} onClick={() => setOpen('remove')} title="Remove from Library">Remove</Button>
            : <Button kind="secondary" icon={Save} onClick={saveCopy} busy={isSaving} title="Save to Library">{isSaving ? 'Saving...' : 'Save'}</Button>
          )}
        </div>
      </header>

      {isSavedAlbum && (
        <Notice>{isHidden ? 'The artist or StreamFlow has hidden this album. It comes back here if it is public again.' : 'Saved album. It updates when the artist updates it.'}</Notice>
      )}
      {songList()}

      {open === 'edit' && <PlaylistFormModal playlist={playlist} onClose={() => setOpen(null)} onSave={save} />}
      {open === 'remove' && <RemovePlaylistModal playlist={isOwner ? playlist : savedCopy} isCopy={isSavedAlbum || !isOwner} onConfirm={remove} onClose={() => setOpen(null)} />}
    </div>
  )
}
