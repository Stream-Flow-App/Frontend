import { useEffect, useState } from 'react'
import { createAlbum, updateAlbum } from '../../api/albums'
import { fetchMyUploads } from '../../api/songs'
import { usePreview } from '../../hooks/usePreview'
import { tellLibraryChanged } from '../../utils/events'
import { idOf } from '../../utils/idOf'
import { descriptionOf, reasonOf, songsIn } from '../../utils/libraryUtils'
import { NO_COVER } from '../../utils/media'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { TextArea, TextField } from '../common/Field'
import FormFooter from '../common/FormFooter'
import Modal from '../common/Modal'
import CoverPicker from './CoverPicker'
import DeleteAlbumModal from './DeleteAlbumModal'
import TrackPicker from './TrackPicker'

const WORDS = {
  new: {
    title: 'Create Album', subtitle: 'Group your uploaded tracks into an album. Our team reviews it first.', tracks: 'Choose from the tracks you uploaded.',
    submit: 'Submit Album', busy: 'Submitting...', done: 'Album submitted for moderation!', failed: 'Failed to create album.',
  },
  edit: {
    title: 'Edit Album', subtitle: 'Change the details, or take tracks out.', tracks: 'Untick a track to take it out of the album.',
    submit: 'Save Changes', busy: 'Saving...', done: 'Album updated successfully!', failed: 'Failed to update album',
  },
}

/** The form the server reads. An album without a cover takes the one of its last song. */
const toForm = ({ album, name, description, chosen, tracks, cover }) => {
  const form = new FormData()
  form.append('name', name)
  form.append('description', description || (album ? '' : 'New Album'))
  if (!album) form.append('isPublic', 'true')
  chosen.forEach((id) => form.append('audio', id))
  const lastCover = tracks.find((track) => idOf(track) === chosen.at(-1))?.cover
  if (cover) form.append('cover', cover)
  else if (!album?.cover && lastCover && lastCover !== NO_COVER) form.append('coverUrl', lastCover)
  return form
}

/** Creates an album, or edits the one it is given. Its songs must be loaded. */
export default function AlbumModal({ album, canDelete = true, onClose }) {
  const [name, setName] = useState(album?.name || '')
  const [description, setDescription] = useState(descriptionOf(album))
  const [tracks, setTracks] = useState(() => songsIn(album).songs)
  const [chosen, setChosen] = useState(() => songsIn(album).songs.map(idOf))
  const [cover, setCover] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const preview = usePreview(cover)
  const words = WORDS[album ? 'edit' : 'new']

  // An edit only takes songs out, so it needs no others
  const isNew = !album
  useEffect(() => {
    if (isNew) fetchMyUploads().then(setTracks).catch(() => showErrorToast('Your tracks could not be loaded'))
  }, [isNew])

  const submit = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    try {
      const form = toForm({ album, name: name.trim(), description, chosen, tracks, cover })
      await (album ? updateAlbum(idOf(album), form) : createAlbum(form))
      showSuccessToast(words.done)
      tellLibraryChanged()
      onClose()
    } catch (error) {
      showErrorToast(reasonOf(error, words.failed))
      setIsSaving(false)
    }
  }

  return (
    <Modal
      title={words.title}
      subtitle={words.subtitle}
      size="lg"
      onClose={onClose}
      busy={isSaving}
      footer={(
        <FormFooter form="album-form" submit={isSaving ? words.busy : words.submit} isBusy={isSaving} canSubmit={Boolean(name.trim()) && chosen.length > 0} onClose={onClose} onDelete={album && canDelete && (() => setIsDeleting(true))} what="Album" />
      )}
    >
      <form id="album-form" onSubmit={submit} className="space-y-5">
        <CoverPicker label="Album Cover" hint="Optional. Without one, the cover of the last track is used." cover={preview || album?.cover} file={cover} disabled={isSaving} onFile={setCover} />
        <TextField label="Album Title *" value={name} onChange={(e) => setName(e.target.value)} placeholder="Album title" disabled={isSaving} required />
        <TextArea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="About this album" disabled={isSaving} />
        <TrackPicker tracks={tracks} chosen={chosen} hint={words.tracks} disabled={isSaving} onChange={setChosen} />
      </form>
      {isDeleting && <DeleteAlbumModal album={album} onDeleted={onClose} onClose={() => setIsDeleting(false)} />}
    </Modal>
  )
}
