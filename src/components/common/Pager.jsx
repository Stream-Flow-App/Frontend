import { ChevronLeft, ChevronRight } from 'lucide-react'
import { IconButton } from './Button'

export default function Pager({ page, pages, onPage }) {
  if (!(pages > 1)) return null
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600 dark:text-gray-400">Page {page} of {pages}</span>
      <div className="flex gap-2">
        <IconButton kind="soft" label="Previous page" icon={ChevronLeft} onClick={() => onPage(page - 1)} disabled={page <= 1} />
        <IconButton kind="soft" label="Next page" icon={ChevronRight} onClick={() => onPage(page + 1)} disabled={page >= pages} />
      </div>
    </div>
  )
}
