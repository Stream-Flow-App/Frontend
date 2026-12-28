import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminOverview from './AdminOverview';
import AdminUsersList from './AdminUsersList';
import AdminAudioList from './AdminAudioList';
import AdminModerationTab from './AdminModerationTab';
import AdminApplicationsList from './AdminApplicationsList';
import AdminActivity from './AdminActivity';
import { LayoutDashboard, Users, Music, ShieldAlert, FileText, History } from 'lucide-react';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, Page: AdminOverview },
  { id: 'applications', label: 'Applications', icon: FileText, Page: AdminApplicationsList },
  { id: 'moderation', label: 'Moderation', icon: ShieldAlert, Page: AdminModerationTab },
  { id: 'users', label: 'Users', icon: Users, Page: AdminUsersList },
  { id: 'audio', label: 'Audio Tracks', icon: Music, Page: AdminAudioList, adminOnly: true },
  { id: 'activity', label: 'Activity', icon: History, Page: AdminActivity, adminOnly: true },
];

/** AdminRoute lets only admins and moderators in. The open tab is in the address, so a reload keeps it. */
export default function AdminDashboard() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tabs = TABS.filter((tab) => !tab.adminOnly || user?.role === 'admin');
  const active = tabs.find((tab) => tab.id === params.get('tab')) || tabs[0];
  const { Page } = active;

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage your platform's users and content</p>
      </div>

      <nav aria-label="Dashboard sections" className="flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon }) => {
          const Icon = icon;
          return (<button
            key={id}
            onClick={() => setParams(id === 'overview' ? {} : { tab: id })}
            aria-current={active.id === id ? 'page' : undefined}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              active.id === id
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>);
        })}
      </nav>

      <div className="min-w-0"><Page /></div>
    </div>
  );
}
