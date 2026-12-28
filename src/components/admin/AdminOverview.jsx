import { Disc3, FileText, Music, ShieldAlert, Users } from 'lucide-react'
import { fetchAdminStats, fetchPendingAlbums, fetchPendingSongs } from '../../api/admin'
import { fetchApplications } from '../../api/applications'
import { useLoad } from '../../hooks/useLoad'
import { StatCard } from '../common/Card'
import { PageLoader } from '../common/Loading'
import { ErrorState } from '../common/States'
import { SectionTitle } from '../common/Text'

const loadNumbers = async () => {
  const [totals, applications, songs, albums] = await Promise.all([fetchAdminStats(), fetchApplications(), fetchPendingSongs(), fetchPendingAlbums()])
  return { users: totals.users, audios: totals.audios, applications: applications.length, songs: songs.length, albums: albums.length }
}

export default function AdminOverview() {
  const { data: numbers, error, reload } = useLoad(loadNumbers, 'The numbers could not be loaded.')
  if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>
  if (!numbers) return <PageLoader />

  const value = (name) => numbers[name].toLocaleString()
  return (
    <div className="space-y-8">
      <section>
        <SectionTitle>Waiting for Review</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:gap-5">
          <StatCard label="Artist Applications" value={value('applications')} icon={FileText} to="/admin?tab=applications" />
          <StatCard label="Songs" value={value('songs')} icon={ShieldAlert} tone="yellow" to="/admin?tab=moderation" />
          <StatCard label="Albums" value={value('albums')} icon={Disc3} tone="green" to="/admin?tab=moderation&view=albums" />
        </div>
      </section>
      <section>
        <SectionTitle>Platform Totals</SectionTitle>
        <div className="grid grid-cols-2 gap-4 lg:gap-5">
          <StatCard label="Users" value={value('users')} icon={Users} tone="blue" />
          <StatCard label="Audio Tracks" value={value('audios')} icon={Music} tone="red" />
        </div>
      </section>
    </div>
  )
}
