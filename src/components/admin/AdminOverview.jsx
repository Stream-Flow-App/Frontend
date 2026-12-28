import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Disc, FileText, Music, ShieldAlert, Users } from 'lucide-react';
import { authApi } from '../../utils/authUtils';
import { fetchAdminStats, fetchPendingAlbums, fetchPendingAudios } from '../../utils/adminApiUtils';
import { Failed, Loading } from './AdminParts';

const Card = ({ title, value, icon, color, to }) => {
  const Icon = icon;
  const body = (
    <>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <p className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</p>
      </div>
      <div className={`p-3 rounded-lg flex-shrink-0 ${color}`}><Icon className="w-5 h-5 sm:w-6 sm:h-6" /></div>
    </>
  );
  const look = 'panel p-4 sm:p-6 flex items-center justify-between gap-4';
  return to
    ? <Link to={to} className={`${look} hover:border-purple-500 dark:hover:border-purple-500 transition-colors`}>{body}</Link>
    : <div className={look}>{body}</div>;
};

export default function AdminOverview() {
  const [numbers, setNumbers] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [totals, applications, songs, albums] = await Promise.all([
        fetchAdminStats(),
        authApi.get('/api/applications/admin').then((r) => r.data.applications.length),
        fetchPendingAudios().then((d) => d.audios.length),
        fetchPendingAlbums().then((d) => d.totalCount),
      ]);
      setNumbers({ ...totals, applications, songs, albums });
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (failed) return <Failed onRetry={load}>The numbers could not be loaded.</Failed>;
  if (!numbers) return <Loading />;

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
        <h2 className="mb-4 text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Waiting for Review</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5">
          <Card title="Artist Applications" value={numbers.applications} icon={FileText} to="/admin?tab=applications" color="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" />
          <Card title="Songs" value={numbers.songs} icon={ShieldAlert} to="/admin?tab=moderation" color="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" />
          <Card title="Albums" value={numbers.albums} icon={Disc} to="/admin?tab=moderation&view=albums" color="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" />
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Platform Totals</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
          <Card title="Users" value={numbers.users} icon={Users} color="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" />
          <Card title="Audio Tracks" value={numbers.audios} icon={Music} color="bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400" />
        </div>
      </section>
    </div>
  );
}
