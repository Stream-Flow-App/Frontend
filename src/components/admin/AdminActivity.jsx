import { useCallback, useEffect, useState } from 'react';
import { fetchStaffActions, problemOf } from '../../utils/adminApiUtils';
import { describeAction } from '../../utils/staffActions';
import { Empty, Failed, Loading, Pager } from './AdminParts';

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

  if (error) return <Failed onRetry={() => load(page)}>{error}</Failed>;
  if (!data) return <Loading />;

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Staff Activity</h2>
      {data.actions.length === 0 ? (
        <Empty title="Nothing yet">What admins and moderators do will be listed here.</Empty>
      ) : (
        <ul className="panel divide-y divide-gray-200 dark:divide-white/10">
          {data.actions.map((action) => {
            const { who, did, target, extra, reason } = describeAction(action);
            return (
              <li key={action._id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-sm">
                <div className="min-w-0 text-gray-700 dark:text-gray-300 break-words">
                  <span className="font-semibold text-gray-900 dark:text-white">{who}</span> {did}{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{target}</span>
                  {extra && <span> ({extra})</span>}
                  {reason && <p className="mt-1 text-gray-600 dark:text-gray-400">Reason: {reason}</p>}
                </div>
                <time dateTime={action.createdAt} className="flex-shrink-0 text-gray-600 dark:text-gray-400">{new Date(action.createdAt).toLocaleString()}</time>
              </li>
            );
          })}
        </ul>
      )}
      <Pager page={page} pages={data.totalPages} onPage={setPage} />
    </div>
  );
}
