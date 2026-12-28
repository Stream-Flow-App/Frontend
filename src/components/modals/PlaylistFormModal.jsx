import { useState } from 'react'
import { descriptionOf } from '../../utils/libraryUtils'
import { Checkbox, TextArea, TextField } from '../common/Field'
import FormFooter from '../common/FormFooter'
import Modal from '../common/Modal'

/** Creates a playlist, or edits the one it is given. onSave gets { name, description, isPublic }. */
export default function PlaylistFormModal({ playlist, onClose, onSave }) {
  const [name, setName] = useState(playlist?.name || '')
  const [description, setDescription] = useState(descriptionOf(playlist))
  const [isPublic, setIsPublic] = useState(playlist?.isPublic || false)

  const submit = (event) => {
    event.preventDefault()
    onSave({ name: name.trim(), description: description.trim(), isPublic })
    onClose()
  }

  return (
    <Modal
      title={playlist ? 'Edit Playlist' : 'Create Playlist'}
      onClose={onClose}
      footer={<FormFooter form="playlist-form" submit={playlist ? 'Save Changes' : 'Create Playlist'} canSubmit={Boolean(name.trim())} onClose={onClose} />}
    >
      <form id="playlist-form" onSubmit={submit} className="space-y-5">
        <TextField label="Playlist Name *" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="Enter playlist name" autoFocus required />
        <TextArea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={70} placeholder="Add a description for your playlist" />
        <Checkbox checked={isPublic} onChange={setIsPublic}>Make playlist public</Checkbox>
      </form>
    </Modal>
  )
}
