import { useState, useRef, useEffect } from "react"
import { Upload, Music, CheckCircle, Image } from "lucide-react"
import { useMusic } from "../../context/MusicContext"
import { getAudioDuration } from "../../utils/audioUtils"

import { uploadAudioAPI, updateAudioAPI, deleteAudioAPI, transformApiSong, parseDurationToMs } from "../../utils/apiUtils"
import { showErrorToast } from "../../utils/toastUtils"
import { reasonOf } from "../../utils/libraryUtils"
import { onCoverError } from "../../utils/smallImage"
import ConfirmModal from "../common/ConfirmModal"
import Modal from "../common/Modal"

/** One file to choose, by button or by dropping it on the box. `kind` is "image" or "audio". */
function FilePicker({ kind, label, icon, title, hint, button, disabled, onFile, children }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)

  const take = (file) => {
    if (!file) return
    if (file.type.startsWith(`${kind}/`)) onFile(file)
    else showErrorToast(kind === "image" ? "Please choose an image file" : "Please choose an audio file")
  }

  return (
    <div>
      <p className="field-label">{label}</p>
      <div
        className={`flex items-center gap-4 p-3 rounded-xl border border-dashed transition-colors ${over ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20" : "border-gray-300 dark:border-white/20"}`}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          if (!disabled) take(e.dataTransfer.files[0])
        }}
      >
        {icon}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" title={title}>{title}</p>
          <p className="mt-0.5 mb-2 text-xs text-gray-600 dark:text-gray-400">{hint}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => input.current?.click()} disabled={disabled} className="btn-secondary !px-4 !py-2 inline-flex items-center gap-2">
              <Upload className="w-4 h-4" /> {button}
            </button>
            {children}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          accept={`${kind}/*`}
          className="hidden"
          disabled={disabled}
          onChange={(e) => {
            take(e.target.files[0])
            e.target.value = ""
          }}
        />
      </div>
    </div>
  )
}

const pickerIcon = "w-20 h-20 rounded-lg flex-shrink-0 flex items-center justify-center bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"

export default function UploadModal({ onClose, editSong = null, canDelete = true }) {
  const { dispatch } = useMusic()
  const [selectedFile, setSelectedFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    artist: "",
    genre: "",
  })
  // Cover image states
  const [selectedCover, setSelectedCover] = useState(null)
  const [coverPreview, setCoverPreview] = useState(null)

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Check if we're in edit mode
  const isEditMode = editSong !== null

  useEffect(() => {
    // If editing, populate the form with existing data
    if (isEditMode && editSong) {
      setFormData({
        title: editSong.title || "",
        artist: editSong.artist || "",
        genre: editSong.genre || "",
      })
      setCoverPreview(editSong.cover || null)
    }
  }, [isEditMode, editSong])

  const handleSong = (file) => {
    // The file name fills the title in, until someone types their own
    const nameOf = (f) => f?.name.replace(/\.[^/.]+$/, "")
    if (!formData.title || formData.title === nameOf(selectedFile)) {
      setFormData((prev) => ({ ...prev, title: nameOf(file) }))
    }
    setSelectedFile(file)
  }

  const handleCover = (file) => {
    setSelectedCover(file)
    const reader = new FileReader()
    reader.onload = (e) => setCoverPreview(e.target.result)
    reader.readAsDataURL(file)
  }

  const handleDelete = async () => {
    if (!editSong || !editSong.id) return
    setIsDeleting(true)
    try {
      await deleteAudioAPI(editSong.id)
      window.dispatchEvent(new CustomEvent('songUploaded'))
      onClose()
    } catch (error) {
      console.error('Failed to delete song', error)
      showErrorToast(reasonOf(error, 'Failed to delete the song'))
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsUploading(true)

    try {
      let durationStr = "0:00"
      
      if (selectedFile) {
        durationStr = await getAudioDuration(selectedFile)
      } else if (isEditMode && editSong) {
        durationStr = editSong.duration
      }

      const durationMs = parseDurationToMs(durationStr)
      const data = new FormData()
      
      // Basic Metadata
      data.append("title", formData.title)
      data.append("genre", formData.genre || "Unknown Genre")
      data.append("singer", formData.artist || "Unknown Artist")
      data.append("duration", durationMs)
      if (!isEditMode) data.append("isPrivate", "false") // an edit leaves it as it is

      // Audio file (only append if there's a new selected file)
      if (selectedFile) {
        data.append("audio", selectedFile)
      }
      
      // Cover file (only append if it's a File object, not a string URL)
      if (selectedCover instanceof File) {
        data.append("cover", selectedCover)
      }

      let returnedAudioData;
      
      if (isEditMode) {
        const response = await updateAudioAPI(editSong.id, data)
        returnedAudioData = response.audio
      } else {
        if (!selectedFile) throw new Error("Audio file is required for new uploads")
        if (!selectedCover || !(selectedCover instanceof File)) throw new Error("Cover image is required for new uploads")
        
        const response = await uploadAudioAPI(data)
        returnedAudioData = response.audio
      }

      const songData = transformApiSong(returnedAudioData)
      songData.isUploaded = true // Explicitly mark it for the UI

      if (isEditMode) {
        dispatch({ type: "UPDATE_UPLOAD", payload: songData })
      } else {
        dispatch({ type: "ADD_UPLOAD", payload: songData })
      }

      setUploadSuccess(true)
      window.dispatchEvent(new CustomEvent('songUploaded'))
      setTimeout(onClose, 2000)
    } catch (error) {
      console.error("Upload error:", error)
      showErrorToast(reasonOf(error, isEditMode ? "The song could not be saved. Please try again." : "The song could not be uploaded. Please try again."))
    } finally {
      setIsUploading(false)
    }
  }

  if (uploadSuccess) {
    return (
      <Modal title={isEditMode ? "Song Updated" : "Song Uploaded"} size="sm" onClose={onClose}>
        <div className="py-2 text-center">
          <CheckCircle className="w-14 h-14 text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {isEditMode ? "Your changes are saved." : "Your song has been added to your uploads."}
          </p>
        </div>
      </Modal>
    )
  }

  const busy = isUploading || isDeleting
  const isComplete = formData.title && formData.artist && (isEditMode || (selectedFile && selectedCover))

  return (
    <Modal
      title={isEditMode ? "Edit Song" : "Upload Song"}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          {isEditMode && canDelete && (
            <button type="button" onClick={() => setShowDeleteConfirm(true)} disabled={busy} className="mr-auto py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50">
              Delete<span className="hidden sm:inline"> Song</span>
            </button>
          )}
          <button type="button" onClick={onClose} disabled={busy} className="btn-secondary">Cancel</button>
          <button type="submit" form="song-form" disabled={!isComplete || busy} className="btn-primary">
            {isUploading ? (isEditMode ? "Saving..." : "Uploading...") : isEditMode ? "Save Changes" : "Upload Song"}
          </button>
        </>
      }
    >
      <form id="song-form" onSubmit={handleSubmit} className="space-y-5">
        <FilePicker
          kind="image"
          label={isEditMode ? "Cover Image" : "Cover Image *"}
          title={selectedCover ? selectedCover.name : coverPreview ? "Current cover" : "No cover chosen"}
          hint="PNG or JPG. You can also drop it here."
          button={coverPreview ? "Change Cover" : "Choose Cover"}
          disabled={busy}
          onFile={handleCover}
          icon={coverPreview
            ? <img src={coverPreview} onError={onCoverError} alt="Cover preview" className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
            : <span className={pickerIcon}><Image className="w-7 h-7" /></span>}
        />

        <FilePicker
          kind="audio"
          label={isEditMode ? "Music File" : "Music File *"}
          title={selectedFile ? selectedFile.name : isEditMode ? "Current audio file" : "No file chosen"}
          hint={selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB` : "MP3, WAV, M4A and more. You can also drop it here."}
          button={isEditMode ? "Replace File" : selectedFile ? "Change File" : "Choose File"}
          disabled={busy}
          onFile={handleSong}
          icon={<span className={pickerIcon}><Music className="w-7 h-7" /></span>}
        >
          {isEditMode && selectedFile && (
            <button type="button" onClick={() => setSelectedFile(null)} disabled={busy} className="text-sm text-gray-600 dark:text-gray-400 hover:underline">Keep the current one</button>
          )}
        </FilePicker>

        {[["title", "Song Title *", "Song title"], ["artist", "Artist *", "Artist name"], ["genre", "Genre", "e.g., Pop, Hip Hop, Electronic"]].map(([key, label, placeholder]) => (
          <label key={key} className="block">
            <span className="field-label">{label}</span>
            <input
              type="text"
              value={formData[key]}
              onChange={(e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }))}
              placeholder={placeholder}
              className="field"
              required={key !== "genre"}
              disabled={busy}
            />
          </label>
        ))}
      </form>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Song"
        message={`Are you sure you want to delete "${formData.title}"? This action cannot be undone.`}
        confirmText="Delete"
        isDangerous={true}
        isLoading={isDeleting}
      />
    </Modal>
  )
}
