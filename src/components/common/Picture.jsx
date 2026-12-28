import { useState } from 'react'
import { User } from 'lucide-react'
import { coverOf, mediaUrl, NO_COVER, smallImage } from '../../utils/media'

const showNoCover = ({ currentTarget }) => {
  if (!currentTarget.src.endsWith(NO_COVER)) currentTarget.src = NO_COVER
}

/** The cover of a song, album or playlist. `width` is the size to download, in pixels. */
export const Cover = ({ of: item, width = 480, alt = '', className = '' }) => (
  <img src={coverOf(item, width)} onError={showNoCover} alt={alt} loading="lazy" className={`object-cover ${className}`} />
)

/** The small cover in a row of a list. */
export const RowCover = ({ of: item }) => <Cover of={item} width={120} className="w-10 h-10 rounded-lg flex-shrink-0" />

/** An icon in the place of a picture, in a row of a list. */
export function RowIcon({ icon }) {
  const Icon = icon
  return <span className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 flex items-center justify-center flex-shrink-0"><Icon className="w-5 h-5" /></span>
}

const AVATARS = {
  sm: ['w-8 h-8', 'w-4 h-4', 160],
  md: ['w-10 h-10', 'w-5 h-5', 160],
  xl: ['w-32 h-32 sm:w-40 sm:h-40 border-4 border-white dark:border-[#1c1c1c] shadow-xl', 'w-16 h-16', 480],
}

/** The picture of a person, or a sign when there is none. `src` shows a picture that is not saved yet. */
export function Avatar({ of: person, src, size = 'md', className = '' }) {
  const [box, sign, width] = AVATARS[size]
  const [broken, setBroken] = useState(null) // the address that did not load
  const picture = src || smallImage(mediaUrl(person?.profileImg), width)
  return (
    <span className={`${box} rounded-full overflow-hidden flex-shrink-0 inline-flex items-center justify-center bg-gradient-to-bl from-purple-600 to-blue-600 text-white ${className}`}>
      {picture && picture !== broken ? <img src={picture} onError={() => setBroken(picture)} alt="" className="w-full h-full object-cover" /> : <User className={sign} />}
    </span>
  )
}
