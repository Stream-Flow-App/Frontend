/** A row to choose from in a narrow list: a picture, a name, a small line under it. */
export default function PickRow({ picture, title, note, end, className = '', ...button }) {
  return (
    <button type="button" className={`pick-row group ${className}`} {...button}>
      {picture}
      <span className="flex-1 min-w-0">
        <span className="block truncate font-semibold text-gray-900 dark:text-white">{title}</span>
        {note && <span className="block truncate text-xs text-gray-600 dark:text-gray-400">{note}</span>}
      </span>
      {end}
    </button>
  )
}
