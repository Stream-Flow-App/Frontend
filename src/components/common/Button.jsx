import { Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'

/*
 * Every button of the site comes from this file.
 *   Button      words, with or without an icon
 *   IconButton  only an icon; the label is read aloud and shown on hover
 *   Tabs        one of a few views of the same thing
 *   Chip        one filter or section out of many
 *   MenuItem    a line in a small menu (inside .menu)
 *   Switch      on or off
 * className is for the place on the page (margin, width), not for the look.
 */

const FOCUS = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-900'
const OFF = 'disabled:opacity-50 disabled:cursor-not-allowed'

const KINDS = {
  primary: 'bg-purple-600 hover:bg-purple-700 text-white',
  secondary: 'bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-900 dark:text-white border border-gray-200 dark:border-white/5',
  danger: 'bg-red-600 hover:bg-red-700 text-white',
  dangerSoft: 'bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-400 border border-red-500/20',
  ghost: 'hover:bg-gray-100 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200',
  // On a dark or coloured picture, in both themes
  light: 'bg-white hover:bg-gray-100 text-purple-900',
  outline: 'border border-white/40 hover:bg-white/10 text-white',
  // Reads like a link
  text: 'text-purple-700 dark:text-purple-400 hover:underline',
  textDanger: 'text-red-600 dark:text-red-400 hover:underline',
}

const SIZES = {
  sm: 'min-h-[40px] px-4 py-1.5 text-sm',
  md: 'min-h-[44px] px-5 py-2 text-sm',
  lg: 'min-h-[48px] px-7 py-2.5 text-base',
}

// In the middle of a sentence: easy to tap, without pushing the lines apart
const INLINE = 'inline py-3 -my-3'

export function Button({ kind = 'primary', size = 'md', icon, busy = false, full = false, to, href, disabled, className = '', children, ...rest }) {
  const Icon = icon
  const shape = size === 'inline'
    ? INLINE
    : `inline-flex items-center justify-center gap-2 text-center ${kind.startsWith('text') ? SIZES[size].replace(/px-\S+/, 'px-1') : SIZES[size]}`
  const look = `${shape} rounded-full font-medium transition-colors ${KINDS[kind]} ${FOCUS} ${OFF} ${full ? 'w-full' : ''} ${className}`
  const inside = (
    <>
      {busy ? <Loader2 className="w-4 h-4 flex-shrink-0 animate-spin" /> : Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
      {children}
    </>
  )
  if (to) return <Link to={to} className={look} {...rest}>{inside}</Link>
  if (href) return <a href={href} className={look} {...rest}>{inside}</a>
  return <button type="button" disabled={disabled || busy} className={look} {...rest}>{inside}</button>
}

const ICON_KINDS = {
  ghost: 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10',
  soft: 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/20',
  primary: 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg',
  danger: 'bg-red-600 hover:bg-red-700 text-white shadow-lg',
  // Turns red under the mouse: delete, suspend
  warn: 'text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10',
  // On top of a picture
  cover: 'bg-black/60 hover:bg-black/80 text-white',
  floating: 'bg-white dark:bg-[#2A2A2A] text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 shadow-lg hover:bg-gray-100 dark:hover:bg-[#3a3a3a]',
}
const ACTIVE = {
  purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40',
  redSolid: 'bg-red-600 hover:bg-red-700 text-white',
  yellow: 'bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-800 dark:text-yellow-400',
}
const ICON_SIZES = {
  md: ['w-10 h-10', 'w-5 h-5'],
  lg: ['w-11 h-11', 'w-5 h-5'],
  xl: ['w-16 h-16', 'w-8 h-8'],
}

export function IconButton({ label, icon, kind = 'ghost', size = 'md', active = false, activeLook = 'purple', filled = false, title = label, to, className = 'inline-flex', ...rest }) {
  const Icon = icon
  const [box, sign] = ICON_SIZES[size]
  const look = `${box} items-center justify-center flex-shrink-0 rounded-full transition-colors ${active ? ACTIVE[activeLook] : ICON_KINDS[kind]} ${FOCUS} ${OFF} ${className}`
  const inside = <Icon className={`${sign} ${filled ? 'fill-current' : ''}`} />
  if (to) return <Link to={to} aria-label={label} title={title} className={look} {...rest}>{inside}</Link>
  return <button type="button" aria-label={label} title={title} className={look} {...rest}>{inside}</button>
}

/** items: [{ id, label, icon }]. With `full` the tabs share the whole width. */
export function Tabs({ label, items, value, onChange, full = false, className = '' }) {
  return (
    <div role="group" aria-label={label} className={`${full ? 'flex w-full' : 'inline-flex max-w-full'} overflow-x-auto scrollbar-hide p-1 rounded-full bg-gray-100 dark:bg-white/10 ${className}`}>
      {items.map(({ id, label: name, icon }) => {
        const Icon = icon
        return (
          <button
            key={id}
            type="button"
            aria-pressed={id === value}
            onClick={() => id !== value && onChange(id)}
            className={`min-h-[40px] px-3 sm:px-4 inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500 ${full ? 'flex-1' : ''} ${
              id === value ? 'bg-purple-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {Icon && <Icon className="hidden sm:block w-4 h-4" />}
            {name}
          </button>
        )
      })}
    </div>
  )
}

export function Chip({ active = false, icon, children, ...rest }) {
  const Icon = icon
  return (
    <button
      type="button"
      className={`min-h-[40px] px-4 inline-flex items-center gap-2 flex-shrink-0 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${FOCUS} ${
        active ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20'
      }`}
      {...rest}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  )
}

export function MenuItem({ icon, danger = false, to, children, ...rest }) {
  const Icon = icon
  const look = `w-full min-h-[40px] px-3 flex items-center gap-3 rounded-lg text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500 ${OFF} ${
    danger ? 'text-red-600 dark:text-red-400 hover:bg-red-500/10' : 'text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10'
  }`
  const inside = <><Icon className="w-4 h-4 flex-shrink-0" />{children}</>
  return to ? <Link to={to} className={look} {...rest}>{inside}</Link> : <button type="button" className={look} {...rest}>{inside}</button>
}

export function Switch({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex flex-shrink-0 h-8 w-14 items-center rounded-full transition-colors ${FOCUS} ${checked ? 'bg-purple-600' : 'bg-gray-300 dark:bg-white/20'}`}
    >
      <span className={`inline-block h-6 w-6 rounded-full bg-white transition-transform ${checked ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
  )
}
