import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PuffLoader } from 'react-spinners';
import { fetchStaffActions, problemOf } from '../../utils/adminApiUtils';
import { describeAction } from '../../utils/staffActions';

const PAGER = 'p-2 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';

export default function AdminActivity() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (wanted) => {
    try {
      setError('');
      setData(await fetchStaffActions(wanted));
    } catch (err) {
      setError(problemOf(err, 'Failed to load the activity'));
    }
  }, []);
  useEffect(() => { load(page); }, [load, page]);

  if (error) return <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400">{error}</div>;
  if (!data) return <div className="flex items-center justify-center h-64"><PuffLoader color="#8b5cf6" size={40} /></div>;

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Staff Activity</h2>
      {data.actions.length === 0 ? (
        <p className="text-center py-16 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-800">
          Nothing yet. What admins and moderators do will be listed here.
        </p>
      ) : (
        <ul className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 divide-y divide-gray-200 dark:divide-gray-800">
          {data.actions.map((action) => {
            const { who, did, target, extra, reason } = describeAction(action);
            return (
              <li key={action._id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-sm">
                <div className="min-w-0 text-gray-700 dark:text-gray-300 break-words">
                  <span className="font-semibold text-gray-900 dark:text-white">{who}</span> {did}{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{target}</span>
                  {extra && <span> ({extra})</span>}
                  {reason && <p className="mt-1 text-gray-500 dark:text-gray-400">Reason: {reason}</p>}
                </div>
                <time dateTime={action.createdAt} className="flex-shrink-0 text-gray-500 dark:text-gray-400">{new Date(action.createdAt).toLocaleString()}</time>
              </li>
            );
          })}
        </ul>
      )}
      {data.totalPages > 1 && (
        <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4">
          <span className="text-sm text-gray-500 dark:text-gray-400">Showing Page {page} of {data.totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(page - 1)} disabled={page <= 1} aria-label="Previous page" className={PAGER}><ChevronLeft size={20} /></button>
            <button onClick={() => setPage(page + 1)} disabled={page >= data.totalPages} aria-label="Next page" className={PAGER}><ChevronRight size={20} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
