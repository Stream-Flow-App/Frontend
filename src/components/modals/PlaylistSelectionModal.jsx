import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { useMusic } from '../../context/useMusic'
import { idOf, isSame } from '../../utils/idOf'
import { reasonOf, songsIn } from '../../utils/libraryUtils'
import { count } from '../../utils/text'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Checkbox, TextField } from '../common/Field'
import Modal from '../common/Modal'
import PickRow from '../common/PickRow'
import { RowCover, RowIcon } from '../common/Picture'
import { Note } from '../common/Text'

const has = (playlist, song) => (playlist.audio || playlist.songs || []).some((entry) => isSame(entry, song))

function NewPlaylistForm({ isBusy, onCreate, onCancel }) {
  const [name, setName] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const submit = (event) => {
    event.preventDefault()
    onCreate({ name: name.trim(), description: '', isPublic })
  }
  return (
    <form onSubmit={submit} className="pb-5 mb-3 space-y-3 border-b border-gray-200 dark:border-white/10">
      <TextField hiddenLabel label="Playlist name" placeholder="Playlist name" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} disabled={isBusy} autoFocus />
      <Checkbox checked={isPublic} onChange={setIsPublic}>Make playlist public</Checkbox>
      <div className="flex justify-end gap-3">
        <Button kind="secondary" onClick={onCancel} disabled={isBusy}>Cancel</Button>
        <Button type="submit" disabled={!name.trim()} busy={isBusy}>Create</Button>
      </div>
    </form>
  )
}

/** Puts a song in one of my playlists, or in a new one. */
export default function PlaylistSelectionModal({ song }) {
  const { state, dispatch, createPlaylist, addSongToPlaylist, fetchPlaylists } = useMusic()
  const [isCreating, setIsCreating] = useState(false)
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    fetchPlaylists().catch(() => showErrorToast('Could not load your playlists'))
  }, [fetchPlaylists])

  const close = () => dispatch({ type: 'CHOOSE_PLAYLIST_FOR', payload: null })
  const attempt = async (action, done, failed) => {
    setIsBusy(true)
    try {
      await action()
      showSuccessToast(done)
      close()
    } catch (error) {
      showErrorToast(reasonOf(error, failed))
      setIsBusy(false)
    }
  }
  const create = (details) => attempt(() => createPlaylist({ ...details, audio: [idOf(song)] }), `Added to "${details.name}"`, 'Failed to create the playlist')
  const addTo = (playlist) => attempt(() => addSongToPlaylist(idOf(playlist), idOf(song)), 'Added to the playlist', 'Failed to add the song')

  // A saved album follows the artist's album, so songs cannot be added to it
  const playlists = state.playlists.filter((playlist) => !playlist.isSavedAlbum)

  return (
    <Modal title="Add to Playlist" size="sm" onClose={close} busy={isBusy} closeOnBackdrop={!isCreating}>
      {isCreating
        ? <NewPlaylistForm isBusy={isBusy} onCreate={create} onCancel={() => setIsCreating(false)} />
        : <PickRow picture={<RowIcon icon={Plus} />} title="New Playlist" onClick={() => setIsCreating(true)} className="mb-3 border border-dashed border-gray-300 dark:border-white/20" />}
      <div className="space-y-1">
        {playlists.map((playlist) => {
          const isAdded = has(playlist, song)
          return (
            <PickRow
              key={idOf(playlist)}
              picture={<RowCover of={playlist} />}
              title={playlist.name}
              note={count(songsIn(playlist).count, 'song')}
              end={isAdded && <Badge tone="green">Added</Badge>}
              onClick={() => addTo(playlist)}
              disabled={isAdded || isBusy}
            />
          )
        })}
        {playlists.length === 0 && !isCreating && <Note className="py-4 text-center">You don&apos;t have any playlists yet.</Note>}
      </div>
    </Modal>
  )
}
