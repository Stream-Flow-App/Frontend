import { useCallback, useState } from 'react'
import { History } from 'lucide-react'
import { fetchStaffActions } from '../../api/admin'
import { useLoad } from '../../hooks/useLoad'
import { idOf } from '../../utils/idOf'
import { describeAction } from '../../utils/staffActions'
import { formatDate } from '../../utils/time'
import DataTable from '../common/DataTable'
import { PageLoader } from '../common/Loading'
import Pager from '../common/Pager'
import { EmptyState, ErrorState } from '../common/States'
import { SectionTitle } from '../common/Text'

const Name = ({ className = '', children }) => <span className={`font-semibold text-gray-900 dark:text-white ${className}`}>{children}</span>

export default function AdminActivity() {
  const [page, setPage] = useState(1)
  const { data, error, reload } = useLoad(useCallback(() => fetchStaffActions(page), [page]), 'Failed to load the activity')
  if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>
  if (!data) return <PageLoader />

  return (
    <div className="space-y-6">
      <SectionTitle>Staff Activity</SectionTitle>
      {data.actions.length === 0 ? <EmptyState icon={History} title="Nothing yet">What admins and moderators do will be listed here.</EmptyState> : (
        <DataTable
          label="Staff activity"
          rows={data.actions.map((action) => ({ ...describeAction(action), id: idOf(action), at: action.createdAt }))}
          keyOf={idOf}
          columns={[
            { head: 'Staff', phone: 'hide', width: 'w-40', cell: (row) => <Name className="block truncate">{row.who}</Name> },
            {
              head: 'Action', main: true,
              cell: (row) => (
                <div className="break-words">
                  <Name className="md:hidden">{row.who} </Name>
                  {row.did} <Name>{row.target}</Name>
                  {row.extra && ` (${row.extra})`}
                  {row.reason && <p className="mt-1 text-xs">Reason: {row.reason}</p>}
                </div>
              ),
            },
            { head: 'When', right: true, width: 'w-48', cell: (row) => <time dateTime={row.at} className="block text-right text-xs md:text-sm max-w-[5.5rem] md:max-w-none">{formatDate(row.at)}</time> },
          ]}
        />
      )}
      <Pager page={page} pages={data.totalPages} onPage={setPage} />
    </div>
  )
}
