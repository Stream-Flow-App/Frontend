import { useCallback, useEffect, useState } from 'react';
import { fetchStaffActions, problemOf } from '../../utils/adminApiUtils';
import { describeAction } from '../../utils/staffActions';
import DataTable from '../common/DataTable';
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
        <DataTable
          label="Staff activity"
          rows={data.actions.map((action) => ({ ...describeAction(action), id: action._id, at: action.createdAt }))}
          keyOf={(row) => row.id}
          columns={[
            { head: 'Staff', phone: 'hide', width: 'w-40', cell: (row) => <span className="block truncate font-semibold text-gray-900 dark:text-white">{row.who}</span> },
            {
              head: 'Action', main: true,
              cell: (row) => (
                <div className="break-words">
                  <span className="md:hidden font-semibold text-gray-900 dark:text-white">{row.who} </span>
                  {row.did} <span className="font-semibold text-gray-900 dark:text-white">{row.target}</span>
                  {row.extra && ` (${row.extra})`}
                  {row.reason && <p className="mt-1 text-xs">Reason: {row.reason}</p>}
                </div>
              ),
            },
            {
              head: 'When', right: true, width: 'w-48',
              cell: (row) => <time dateTime={row.at} className="block text-right text-xs md:text-sm max-w-[5.5rem] md:max-w-none">{new Date(row.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>,
            },
          ]}
        />
      )}
      <Pager page={page} pages={data.totalPages} onPage={setPage} />
    </div>
  );
}
