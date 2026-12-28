import { useState } from 'react'
import { Music } from 'lucide-react'
import { updateSong, uploadSong } from '../../api/songs'
import { useDeleteSong } from '../../hooks/useDeleteSong'
import { usePreview } from '../../hooks/usePreview'
import { tellLibraryChanged } from '../../utils/events'
import { idOf } from '../../utils/idOf'
import { reasonOf } from '../../utils/libraryUtils'
import { durationToMs, readDuration } from '../../utils/time'
import { showErrorToast } from '../../utils/toast'
import { Button } from '../common/Button'
import ConfirmModal from '../common/ConfirmModal'
import { TextField } from '../common/Field'
import FilePicker, { PickerSign } from '../common/FilePicker'
import FormFooter from '../common/FormFooter'
import Modal from '../common/Modal'
import CoverPicker from './CoverPicker'
import SongSaved from './SongSaved'

const FIELDS = [
  { key: 'title', label: 'Song Title *', placeholder: 'Song title', required: true },
  { key: 'artist', label: 'Artist *', placeholder: 'e.g., Dua Lipa, Elton John', required: true },
  { key: 'genre', label: 'Genre', placeholder: 'e.g., Pop, Hip Hop, Electronic' },
]
const WORDS = {
  new: { title: 'Upload Song', submit: 'Upload Song', busy: 'Uploading...', failed: 'The song could not be uploaded. Please try again.' },
  edit: { title: 'Edit Song', submit: 'Save Changes', busy: 'Saving...', failed: 'The song could not be saved. Please try again.' },
}

const nameOf = (file) => file?.name.replace(/\.[^/.]+$/, '')
const sizeOf = (file) => `${(file.size / 1024 ** 2).toFixed(2)} MB`

/** The form the server reads. What stays as it was is left out. */
const toForm = async ({ song, texts, sound, cover }) => {
  const form = new FormData()
  form.append('title', texts.title)
  form.append('singer', texts.artist)
  form.append('genre', texts.genre || 'Unknown Genre')
  form.append('duration', sound ? await readDuration(sound) : durationToMs(song.duration))
  if (!song) form.append('isPrivate', 'false')
  if (sound) form.append('audio', sound)
  if (cover) form.append('cover', cover)
  return form
}

/** Uploads a song, or edits the one it is given. */
export default function SongModal({ song, canDelete = true, onClose }) {
  const deleteSong = useDeleteSong()
  const [texts, setTexts] = useState({ title: song?.title || '', artist: song?.artist || '', genre: song?.genre || '' })
  const [sound, setSound] = useState(null)
  const [cover, setCover] = useState(null)
  const [step, setStep] = useState('form') // 'form', 'saving', 'deleting' (asks first) or 'saved'
  const preview = usePreview(cover)

  if (step === 'saved') return <SongSaved isEdit={Boolean(song)} onClose={onClose} />

  const words = WORDS[song ? 'edit' : 'new']
  const isBusy = step === 'saving'
  const isComplete = texts.title && texts.artist && (song || (sound && cover))

  const chooseSound = (file) => {
    // The file name fills the title in, until someone types their own
    if (!texts.title || texts.title === nameOf(sound)) setTexts({ ...texts, title: nameOf(file) })
    setSound(file)
  }
  const submit = async (event) => {
    event.preventDefault()
    setStep('saving')
    try {
      const form = await toForm({ song, texts, sound, cover })
      await (song ? updateSong(idOf(song), form) : uploadSong(form))
      setStep('saved')
      tellLibraryChanged()
    } catch (error) {
      showErrorToast(reasonOf(error, words.failed))
      setStep('form')
    }
  }
  const confirmDelete = async () => {
    if (await deleteSong(song)) onClose()
    else setStep('form')
  }

  return (
    <Modal
      title={words.title}
      onClose={onClose}
      busy={isBusy}
      footer={(
        <FormFooter form="song-form" submit={isBusy ? words.busy : words.submit} isBusy={isBusy} canSubmit={Boolean(isComplete)} onClose={onClose} onDelete={song && canDelete && (() => setStep('deleting'))} what="Song" />
      )}
    >
      <form id="song-form" onSubmit={submit} className="space-y-5">
        <CoverPicker label={song ? 'Cover Image' : 'Cover Image *'} cover={preview || song?.cover} file={cover} disabled={isBusy} onFile={setCover} />
        <FilePicker
          kind="audio"
          label={song ? 'Music File' : 'Music File *'}
          title={sound?.name || (song ? 'Current audio file' : 'No file chosen')}
          hint={sound ? sizeOf(sound) : 'MP3, WAV, M4A and more. You can also drop it here.'}
          button={song ? 'Replace File' : sound ? 'Change File' : 'Choose File'}
          disabled={isBusy}
          onFile={chooseSound}
          picture={<PickerSign icon={Music} />}
        >
          {song && sound && <Button kind="text" size="sm" onClick={() => setSound(null)} disabled={isBusy}>Keep the current one</Button>}
        </FilePicker>
        {FIELDS.map(({ key, ...field }) => (
          <TextField key={key} {...field} value={texts[key]} onChange={(e) => setTexts({ ...texts, [key]: e.target.value })} disabled={isBusy} />
        ))}
      </form>

      {step === 'deleting' && (
        <ConfirmModal title="Delete Song" confirmText="Delete" onConfirm={confirmDelete} onClose={() => setStep('form')}>
          Delete <b>{song.title}</b>? This cannot be undone.
        </ConfirmModal>
      )}
    </Modal>
  )
}
