import { useEffect, useRef } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Sign } from '../common/Card'
import Modal from '../common/Modal'
import { Note } from '../common/Text'

/** Says that it worked, and closes by itself. */
export default function SongSaved({ isEdit, onClose }) {
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    const timer = setTimeout(() => close.current(), 2000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <Modal title={isEdit ? 'Song Updated' : 'Song Uploaded'} size="sm" onClose={onClose}>
      <div className="py-2 text-center">
        <Sign icon={CheckCircle2} tone="green" size="lg" className="mb-3" />
        <Note>{isEdit ? 'Your changes are saved.' : 'Your song has been added to your uploads.'}</Note>
      </div>
    </Modal>
  )
}
