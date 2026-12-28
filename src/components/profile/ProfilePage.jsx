import { useEffect } from 'react'
import { CalendarDays, Heart, ListMusic, Music } from 'lucide-react'
import { fetchMyUploads } from '../../api/songs'
import { useAuth } from '../../context/useAuth'
import { useMusic } from '../../context/useMusic'
import { Banner } from '../common/Banner'
import { StatCard } from '../common/Card'
import { SectionTitle } from '../common/Text'
import ProfileEditor from './ProfileEditor'

export default function ProfilePage() {
  const { user } = useAuth()
  const { state, dispatch } = useMusic()
  const canUpload = user.role !== 'user'

  // The number of uploads comes from the same list as the uploads page
  useEffect(() => {
    if (canUpload) fetchMyUploads().then((songs) => dispatch({ type: 'SET_UPLOADS', payload: songs })).catch(() => {})
  }, [canUpload, dispatch])

  return (
    <div className="max-w-5xl mx-auto">
      <Banner className="h-40 sm:h-52" />
      <div className="px-3 sm:px-6 -mt-20 relative space-y-8">
        <ProfileEditor />
        <section>
          <SectionTitle>Your Music Journey</SectionTitle>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-4">
            <StatCard icon={Heart} tone="red" label="Favorites" value={state.favorites.length} />
            {canUpload && <StatCard icon={Music} tone="blue" label="Uploads" value={state.uploads.length} />}
            <StatCard icon={ListMusic} tone="green" label="Playlists" value={state.playlists.length} />
            {user.createdAt && <StatCard icon={CalendarDays} label="Member since" value={new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} />}
          </div>
        </section>
      </div>
    </div>
  )
}
