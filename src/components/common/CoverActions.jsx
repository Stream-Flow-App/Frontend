import { Edit2, Trash2 } from 'lucide-react'
import { IconButton } from './Button'

/** Edit and delete on top of the cover of my own song or album. */
export default function CoverActions({ what, onEdit, onDelete }) {
  return (
    <div className="absolute inset-0 rounded-xl bg-black/40 flex items-center justify-center gap-3">
      <IconButton kind="primary" label={`Edit ${what}`} icon={Edit2} onClick={onEdit} />
      <IconButton kind="danger" label={`Delete ${what}`} icon={Trash2} onClick={onDelete} />
    </div>
  )
}
