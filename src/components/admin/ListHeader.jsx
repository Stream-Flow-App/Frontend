import { SearchField } from '../common/Field'
import { SectionTitle } from '../common/Text'

/** The title of a list with its number of entries, and the search beside it. */
export default function ListHeader({ title, total, searchLabel, search, onSearch }) {
  return (
    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
      <SectionTitle className="">{title} {total != null && <span className="font-normal text-gray-600 dark:text-gray-400">({total})</span>}</SectionTitle>
      <div className="w-full sm:w-64"><SearchField label={searchLabel} value={search} onChange={onSearch} /></div>
    </div>
  )
}
