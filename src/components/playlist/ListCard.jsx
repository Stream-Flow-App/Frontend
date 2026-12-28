import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { idOf } from '../../utils/idOf'
import { reviewLabel, songsIn } from '../../utils/libraryUtils'
import { count } from '../../utils/text'
import { StatusBadge } from '../common/Badge'
import CoverActions from '../common/CoverActions'
import { Cover } from '../common/Picture'

/**
 * An album or playlist in a grid. `kind` is 'album' or 'playlist'.
 * `editing` { onEdit, onDelete } puts edit and delete on the cover; without it the card opens the list.
 */
export default function ListCard({ list, kind, editing, showStatus = false }) {
  const Frame = editing ? 'div' : Link
  return (
    <Frame {...(!editing && { to: `/${kind}/${idOf(list)}` })} className="tile group block">
      <div className="relative aspect-square rounded-xl overflow-hidden">
        <Cover of={list} className="w-full h-full transition-transform duration-300 group-hover:scale-105" />
        {editing ? <CoverActions what={kind} {...editing} /> : (
          <span className="absolute bottom-2 right-2 p-2 rounded-full bg-purple-600 text-white shadow-lg opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"><Play className="w-5 h-5" /></span>
        )}
        {showStatus && list.status && <span className="absolute top-2 left-2"><StatusBadge status={list.status} onPicture>{reviewLabel(list)}</StatusBadge></span>}
      </div>
      <h3 className="mt-3 font-sans font-semibold tracking-normal text-sm truncate">{list.name}</h3>
      <p className="mt-1 text-xs truncate text-gray-600 dark:text-gray-400">{list.owner?.name || 'Unknown User'} • {count(songsIn(list).count, 'track')}</p>
    </Frame>
  )
}
