import { capitalize } from '../../utils/text'
import { SOLID_TONES, TONES } from './tones'

export function Badge({ tone = 'gray', icon, onPicture = false, children }) {
  const Icon = icon
  return (
    <span className={`badge ${(onPicture ? SOLID_TONES : TONES)[tone]}`}>
      {Icon && <Icon className="w-3 h-3" />}
      {children}
    </span>
  )
}

const REVIEW = { approved: 'green', pending: 'yellow', rejected: 'red' }

/** Where a song or album stands in the review. */
export const StatusBadge = ({ status, children = capitalize(status), onPicture }) => (
  <Badge tone={REVIEW[status] || 'gray'} onPicture={onPicture}>{children}</Badge>
)
