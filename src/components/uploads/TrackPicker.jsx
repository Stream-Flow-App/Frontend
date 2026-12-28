import { useState } from 'react'
import { Check } from 'lucide-react'
import { idOf } from '../../utils/idOf'
import { SearchField } from '../common/Field'
import Notice from '../common/Notice'
import { RowCover } from '../common/Picture'
import { Note } from '../common/Text'

const Track = ({ track, isChosen, disabled, onToggle }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={isChosen}
    disabled={disabled}
    onClick={onToggle}
    className={`flex items-center gap-3 p-2 rounded-xl border text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${isChosen ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5'}`}
  >
    <RowCover of={track} />
    <span className="flex-1 min-w-0">
      <span className="block text-sm font-semibold truncate" title={track.title}>{track.title}</span>
      <span className="block text-xs text-gray-600 dark:text-gray-400 truncate">{track.genre}{track.status === 'pending' && ' · Pending'}</span>
    </span>
    <span className={`w-5 h-5 mr-1 rounded-full border flex items-center justify-center flex-shrink-0 ${isChosen ? 'bg-purple-600 border-purple-600 text-white' : 'border-gray-400 dark:border-gray-500'}`}>
      {isChosen && <Check className="w-3.5 h-3.5" />}
    </span>
  </button>
)

/** Chooses the songs of an album. `chosen` holds their ids, in the order of the album. */
export default function TrackPicker({ tracks, chosen, hint, disabled, onChange }) {
  const [query, setQuery] = useState('')
  const wanted = query.trim().toLowerCase()
  const shown = tracks.filter(({ title, genre }) => `${title}\n${genre}`.toLowerCase().includes(wanted))
  const toggle = (id) => onChange(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id])

  return (
    <div>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Tracks * <span className="font-normal text-gray-600 dark:text-gray-400">({chosen.length} selected)</span></p>
      <p className="mt-0.5 mb-3 text-xs text-gray-600 dark:text-gray-400">{hint}</p>
      {tracks.length === 0 ? <Notice>You haven&apos;t uploaded any tracks yet. Please use the &quot;Upload Song&quot; button first.</Notice> : (
        <>
          <SearchField label="Search tracks" value={query} onChange={setQuery} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }} />
          {shown.length === 0 && <Note className="py-4 text-center">No tracks match your search.</Note>}
          <div className="mt-3 grid sm:grid-cols-2 gap-2">
            {shown.map((track) => <Track key={idOf(track)} track={track} isChosen={chosen.includes(idOf(track))} disabled={disabled} onToggle={() => toggle(idOf(track))} />)}
          </div>
        </>
      )}
    </div>
  )
}
