import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PuffLoader } from 'react-spinners';
import { Button, IconButton } from '../common/Button';

export const Loading = () => (
  <div className="flex items-center justify-center h-64"><PuffLoader color="#8b5cf6" size={40} /></div>
);

/** Something could not be loaded. That is never shown as an empty list. */
export const Failed = ({ children, onRetry }) => (
  <div role="alert" className="panel px-4 py-12 text-center">
    <p className="mb-4 text-sm text-red-700 dark:text-red-400">{children}</p>
    <Button onClick={onRetry}>Try Again</Button>
  </div>
);

export const Empty = ({ title, children }) => (
  <div className="panel px-4 py-14 text-center">
    <h3 className="mb-1 text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
    <p className="text-sm text-gray-600 dark:text-gray-400">{children}</p>
  </div>
);

export const Pager = ({ page, pages, onPage }) => pages > 1 && (
  <div className="flex items-center justify-between">
    <span className="text-sm text-gray-600 dark:text-gray-400">Page {page} of {pages}</span>
    <div className="flex gap-2">
      <IconButton kind="soft" label="Previous page" icon={ChevronLeft} onClick={() => onPage(page - 1)} disabled={page <= 1} />
      <IconButton kind="soft" label="Next page" icon={ChevronRight} onClick={() => onPage(page + 1)} disabled={page >= pages} />
    </div>
  </div>
);
