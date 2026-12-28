import { Pause, Play } from 'lucide-react'
import { onCoverError, smallImage } from '../../utils/smallImage'

const ON_PHONE = {
  hide: 'hidden md:table-cell',
  below: 'block w-full order-last pl-[52px] md:table-cell md:w-auto md:pl-4',
}

/**
 * Every table on the site. Each column: { head, cell(row, index), width, right, main, phone }.
 * On a phone the titles go and each row is one line: the `main` column takes the free space,
 * and a column with phone 'hide' is left out or with 'below' goes on a line of its own.
 * The roles are written out because `display` takes the table meaning away on phones.
 */
export default function DataTable({ label, columns, rows, keyOf, isActive, onRowClick }) {
  return (
    <div className="panel overflow-hidden">
      <table role="table" aria-label={label} className="block md:table w-full table-fixed text-sm text-left">
        <thead role="rowgroup" className="hidden md:table-header-group bg-gray-50 dark:bg-white/5 text-xs text-gray-600 dark:text-gray-400">
          <tr role="row">
            {columns.map(({ head, width = '', right }) => (
              <th key={head} role="columnheader" scope="col" className={`px-4 py-3 font-semibold ${width} ${right ? 'text-right' : ''}`}>{head}</th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group divide-y divide-gray-200 dark:divide-white/10">
          {rows.map((row, index) => (
            <tr
              key={keyOf(row)}
              role="row"
              onClick={onRowClick && (() => onRowClick(row, index))}
              className={`group flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 md:table-row transition-colors ${onRowClick ? 'cursor-pointer' : ''} ${isActive?.(row) ? 'bg-purple-50 dark:bg-purple-900/20' : 'hover:bg-gray-50 dark:hover:bg-white/5'}`}
            >
              {columns.map(({ head, cell, right, main, phone }) => (
                <td
                  key={head}
                  role="cell"
                  className={`md:px-4 md:py-3 align-middle text-gray-600 dark:text-gray-400 ${ON_PHONE[phone] || 'block md:table-cell'} ${main ? 'flex-1 min-w-0' : ''} ${right ? 'md:text-right' : ''}`}
                >
                  {cell(row, index)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The first thing in a row: a picture or icon, a name, and a small line under it. */
export const RowTitle = ({ picture, title, note, badge, active }) => (
  <div className="flex items-center gap-3 min-w-0">
    {picture}
    <div className="min-w-0">
      <p className={`flex items-center gap-2 font-semibold ${active ? 'text-purple-700 dark:text-purple-400' : 'text-gray-900 dark:text-white'}`}>
        <span className="truncate">{title}</span>
        {badge}
      </p>
      <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{note}</p>
    </div>
  </div>
)

/** A cover that plays its song. The sign shows on hover; without a mouse it always shows. */
export const PlayCover = ({ song, onPlay, isPlaying = false }) => {
  const Sign = isPlaying ? Pause : Play
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onPlay() }}
      aria-label={`${isPlaying ? 'Pause' : 'Play'} ${song.title}`}
      className="group/play relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0"
    >
      <img src={smallImage(song.cover, 120)} onError={onCoverError} alt="" className="w-full h-full object-cover" />
      <span className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${isPlaying ? '' : '[@media(hover:hover)]:opacity-0 group-hover:!opacity-100 group-focus-visible/play:!opacity-100'}`}>
        <Sign className="text-white" size={16} fill="currentColor" />
      </span>
    </button>
  )
}
