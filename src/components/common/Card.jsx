import { Link } from 'react-router-dom'
import { Note } from './Text'
import { TONES } from './tones'

/** A plain box with room around its content. */
export function Card({ as = 'section', className = '', children, ...rest }) {
  const Tag = as
  return <Tag className={`panel p-5 sm:p-6 ${className}`} {...rest}>{children}</Tag>
}

const SIGN_SIZES = { md: ['w-10 h-10', 'w-5 h-5'], lg: ['w-14 h-14', 'w-7 h-7'] }

/** A round sign that says what something is about. */
export function Sign({ icon, tone = 'purple', size = 'md', className = '' }) {
  const Icon = icon
  const [box, inside] = SIGN_SIZES[size]
  return <span className={`${box} ${TONES[tone]} inline-flex items-center justify-center flex-shrink-0 rounded-full ${className}`}><Icon className={inside} /></span>
}

/** One number of a dashboard. With `to` it leads to the page about it. */
export function StatCard({ icon, tone, label, value, note, to }) {
  const Frame = to ? Link : 'div'
  return (
    <Frame {...(to && { to })} className={`panel p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 ${to ? 'transition-colors hover:border-purple-500 dark:hover:border-purple-500' : ''}`}>
      <Sign icon={icon} tone={tone} />
      <div className="min-w-0">
        <Note>{label}</Note>
        <p className="text-xl sm:text-2xl font-bold tabular-nums">{value}</p>
        {note && <p className="text-xs text-gray-600 dark:text-gray-400">{note}</p>}
      </div>
    </Frame>
  )
}
