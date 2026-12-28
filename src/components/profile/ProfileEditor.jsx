import { useRef, useState } from 'react'
import { Camera, Save } from 'lucide-react'
import { updateProfile } from '../../api/account'
import { useAuth } from '../../context/useAuth'
import { usePreview } from '../../hooks/usePreview'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { TextField } from '../common/Field'
import Notice from '../common/Notice'
import { Avatar } from '../common/Picture'
import { Note, PageTitle } from '../common/Text'

const MAX_PICTURE = 5 * 1024 * 1024

/** The name, username and picture that everybody sees. */
export default function ProfileEditor() {
  const { user, updateUser } = useAuth()
  const fileInput = useRef(null)
  const [draft, setDraft] = useState(null) // { name, username, profileImg } while editing
  const [isSaving, setIsSaving] = useState(false)
  const [result, setResult] = useState(null) // { kind, text }

  const preview = usePreview(draft?.profileImg)

  const change = (changes) => setDraft((before) => ({ name: user.name || '', username: user.username || '', ...before, ...changes }))
  const pickPicture = ({ target }) => {
    const [file] = target.files
    target.value = ''
    if (!file) return
    if (file.size > MAX_PICTURE) return setResult({ kind: 'error', text: 'Image size must be less than 5MB' })
    setResult(null)
    change({ profileImg: file })
  }

  const save = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    const { name, username, profileImg } = draft
    try {
      updateUser(await updateProfile({ name, username, profileImg }))
      setDraft(null)
      setResult({ kind: 'success', text: 'Profile updated successfully!' })
    } catch (error) {
      setResult({ kind: 'error', text: error.message })
    }
    setIsSaving(false)
  }

  return (
    <Card as="form" onSubmit={save}>
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 -mt-16 sm:-mt-20">
        <button type="button" aria-label="Change picture" onClick={() => fileInput.current.click()} className="group relative rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-purple-500">
          <Avatar of={user} src={preview} size="xl" />
          <span className="absolute inset-0 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"><Camera className="w-8 h-8" /></span>
        </button>
        <input ref={fileInput} type="file" accept="image/*" onChange={pickPicture} className="hidden" />
        <div className="flex-1 min-w-0 text-center sm:text-left sm:pb-2">
          <PageTitle>{user.name}</PageTitle>
          <Note>@{user.username}</Note>
        </div>
        <Button kind="secondary" onClick={() => (draft ? setDraft(null) : change({}))} className="sm:mb-2">{draft ? 'Cancel Edit' : 'Edit Profile'}</Button>
      </div>

      {result && <Notice kind={result.kind} className="mt-6">{result.text}</Notice>}

      {draft && (
        <>
          <div className="grid md:grid-cols-2 gap-5 mt-6">
            <TextField label="Public Name" value={draft.name} onChange={(e) => change({ name: e.target.value })} required />
            <TextField label="Username" value={draft.username} onChange={(e) => change({ username: e.target.value })} required />
          </div>
          <div className="flex justify-end mt-5">
            <Button type="submit" icon={Save} busy={isSaving}>{isSaving ? 'Saving...' : 'Save Public Profile'}</Button>
          </div>
        </>
      )}
    </Card>
  )
}
