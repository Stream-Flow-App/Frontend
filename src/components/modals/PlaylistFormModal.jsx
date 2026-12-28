import { useState } from "react"
import Modal from "../common/Modal"
import { descriptionOf } from "../../utils/libraryUtils"

/** Creates a playlist, or edits the one it is given. */
export default function PlaylistFormModal({ playlist = null, onClose, onSave }) {
  const [name, setName] = useState(playlist?.name || "")
  const [description, setDescription] = useState(playlist ? descriptionOf(playlist) : "")
  const [isPublic, setIsPublic] = useState(playlist?.isPublic || false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onSave(name.trim(), description.trim(), isPublic)
    onClose()
  }

  return (
    <Modal
      title={playlist ? "Edit Playlist" : "Create Playlist"}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" form="playlist-form" disabled={!name.trim()} className="btn-primary">
            {playlist ? "Save Changes" : "Create Playlist"}
          </button>
        </>
      }
    >
      <form id="playlist-form" onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="field-label">Playlist Name *</span>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="Enter playlist name" className="field" autoFocus required />
        </label>
        <label className="block">
          <span className="field-label">Description</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={70} rows={3} placeholder="Add a description for your playlist" className="field resize-none" />
        </label>
        <label className="flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="w-4 h-4 accent-purple-600" />
          Make playlist public
        </label>
      </form>
    </Modal>
  )
}
