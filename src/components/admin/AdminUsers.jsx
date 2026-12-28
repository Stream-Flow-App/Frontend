import { useCallback, useEffect, useState } from 'react'
import { Shield, ShieldAlert, Users } from 'lucide-react'
import { banUser, changeRole, fetchUsers } from '../../api/admin'
import { useAuth } from '../../context/useAuth'
import { useDebounce } from '../../hooks/useDebounce'
import { useLoad } from '../../hooks/useLoad'
import { idOf } from '../../utils/idOf'
import { reasonOf } from '../../utils/libraryUtils'
import { capitalize } from '../../utils/text'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { Badge } from '../common/Badge'
import { IconButton, Tabs } from '../common/Button'
import ConfirmModal from '../common/ConfirmModal'
import DataTable, { RowTitle } from '../common/DataTable'
import { SelectField } from '../common/Field'
import { PageLoader } from '../common/Loading'
import Pager from '../common/Pager'
import { Avatar } from '../common/Picture'
import { EmptyState, ErrorState } from '../common/States'
import BanModal from './BanModal'
import ListHeader from './ListHeader'
import { isBanned, isSuspended, mayBan } from './suspension'

const GROUPS = [{ id: 'users', label: 'Listeners' }, { id: 'artists', label: 'Artists' }, { id: 'mods', label: 'Staff' }]
const ROLES = ['user', 'artist', 'moderator', 'admin'].map((role) => ({ value: role, label: capitalize(role) }))

function UsersTable({ users, me, onBan, onRole }) {
  return (
    <DataTable
      label="Users"
      rows={users}
      keyOf={idOf}
      columns={[
        {
          head: 'User', main: true, width: 'w-[38%]',
          cell: (user) => (
            <RowTitle
              picture={<Avatar of={user} />}
              title={user.name || user.username}
              note={<>@{user.username}<span className="md:hidden"> · {user.email}</span></>}
              badge={isSuspended(user) && <Badge tone="red">{isBanned(user) ? 'Banned' : 'Deactivated'}</Badge>}
            />
          ),
        },
        { head: 'Email', phone: 'hide', cell: (user) => <span className="block truncate" title={user.email}>{user.email}</span> },
        {
          head: 'Role', phone: 'below', width: 'w-44',
          cell: (user) => (me.role === 'admin' && user.role !== 'admin'
            ? <SelectField hiddenLabel label={`Role of ${user.username}`} options={ROLES} value={user.role} onChange={(e) => onRole({ user, role: e.target.value })} className="w-36" />
            : <Badge>{capitalize(user.role)}</Badge>),
        },
        {
          head: 'Ban', right: true, width: 'w-20',
          cell: (user) => mayBan(me, user) && (
            <IconButton
              kind="warn"
              active={isSuspended(user)}
              activeLook="yellow"
              icon={isSuspended(user) ? ShieldAlert : Shield}
              label={`${isSuspended(user) ? 'Manage the ban of' : 'Suspend'} ${user.username}`}
              title={isSuspended(user) ? 'Manage Ban' : 'Suspend User'}
              onClick={() => onBan(user)}
            />
          ),
        },
      ]}
    />
  )
}

export default function AdminUsers() {
  const { user: me } = useAuth()
  const [group, setGroup] = useState('users')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [banning, setBanning] = useState(null)
  const [changing, setChanging] = useState(null) // { user, role }

  const wanted = useDebounce(search)
  const load = useCallback(() => fetchUsers({ search: wanted, page, group }), [wanted, page, group])
  const { data, setData, error, reload } = useLoad(load, 'The users could not be loaded.')

  // The last person of the last page may just have moved to another group
  const lastPage = data ? Math.max(1, data.totalPages) : page
  useEffect(() => { if (page > lastPage) setPage(lastPage) }, [page, lastPage])

  const openGroup = (id) => {
    setData(null)
    setGroup(id)
    setPage(1)
  }
  const find = (text) => {
    setSearch(text)
    setPage(1)
  }

  const attempt = async (action, done, failed) => {
    try {
      await action()
      showSuccessToast(done)
      reload()
    } catch (reason) {
      showErrorToast(reasonOf(reason, failed))
    }
    setBanning(null)
    setChanging(null)
  }
  const ban = (duration) => attempt(() => banUser(banning.username, duration), duration === '0' ? 'Ban lifted' : 'User banned', 'Failed to update ban status')
  const saveRole = () => attempt(() => changeRole(changing.user.username, changing.role), 'User role updated', 'Failed to update role')

  const list = () => {
    if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>
    if (!data) return <PageLoader />
    if (data.users.length === 0) return <EmptyState icon={Users} title="Nobody here">{search ? 'Nobody matches your search.' : 'There is nobody in this group yet.'}</EmptyState>
    return (
      <>
        <UsersTable users={data.users} me={me} onBan={setBanning} onRole={setChanging} />
        <Pager page={page} pages={data.totalPages} onPage={setPage} />
      </>
    )
  }

  return (
    <div className="space-y-6">
      <ListHeader title="Manage Users" total={data?.totalUsers} searchLabel="Search users" search={search} onSearch={find} />
      <Tabs label="Groups of users" items={GROUPS} value={group} onChange={openGroup} />
      {list()}

      {changing && (
        <ConfirmModal title="Change Role" confirmText="Change" isDangerous={changing.role === 'admin'} onConfirm={saveRole} onClose={() => setChanging(null)}>
          Change <b>{changing.user.username}</b> from {changing.user.role} to <b>{changing.role}</b>?
          {changing.role === 'admin' && ' Admins can do everything here, also to other admins.'}
        </ConfirmModal>
      )}
      {banning && <BanModal user={banning} onBan={ban} onClose={() => setBanning(null)} />}
    </div>
  )
}
