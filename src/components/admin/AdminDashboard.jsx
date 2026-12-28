import { useSearchParams } from 'react-router-dom'
import { FileText, History, LayoutDashboard, Music, ShieldAlert, Users } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { Chip } from '../common/Button'
import { Note, PageTitle } from '../common/Text'
import AdminActivity from './AdminActivity'
import AdminApplications from './AdminApplications'
import AdminModeration from './AdminModeration'
import AdminOverview from './AdminOverview'
import AdminSongs from './AdminSongs'
import AdminUsers from './AdminUsers'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, Page: AdminOverview },
  { id: 'applications', label: 'Applications', icon: FileText, Page: AdminApplications },
  { id: 'moderation', label: 'Moderation', icon: ShieldAlert, Page: AdminModeration },
  { id: 'users', label: 'Users', icon: Users, Page: AdminUsers },
  { id: 'audio', label: 'Audio Tracks', icon: Music, Page: AdminSongs, adminOnly: true },
  { id: 'activity', label: 'Activity', icon: History, Page: AdminActivity, adminOnly: true },
]

/** The route lets only admins and moderators in. The open tab is in the address, so a reload keeps it. */
export default function AdminDashboard() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const tabs = TABS.filter((tab) => !tab.adminOnly || user.role === 'admin')
  const active = tabs.find((tab) => tab.id === params.get('tab')) || tabs[0]

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6">
      <header>
        <PageTitle>Admin Dashboard</PageTitle>
        <Note className="mt-1">Manage your platform&apos;s users and content</Note>
      </header>
      <nav aria-label="Dashboard sections" className="flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon }) => (
          <Chip key={id} icon={icon} active={id === active.id} aria-current={id === active.id ? 'page' : undefined} onClick={() => setParams(id === 'overview' ? {} : { tab: id })}>{label}</Chip>
        ))}
      </nav>
      <active.Page />
    </div>
  )
}
