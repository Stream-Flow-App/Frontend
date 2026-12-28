import { useState } from 'react'
import { Clock, Disc3, Music, Play } from 'lucide-react'
import { fetchMyAlbums } from '../../api/albums'
import { fetchMyUploads } from '../../api/songs'
import { useAuth } from '../../context/useAuth'
import { useLoad } from '../../hooks/useLoad'
import { usePlaySong } from '../../hooks/usePlaySong'
import { useWindowEvent } from '../../hooks/useWindowEvent'
import { countByStatus, formatListenTime } from '../../utils/artistStats'
import { LIBRARY_CHANGED } from '../../utils/events'
import { idOf } from '../../utils/idOf'
import { Banner } from '../common/Banner'
import { Button } from '../common/Button'
import { StatCard } from '../common/Card'
import DataTable, { PlayCover, RowTitle } from '../common/DataTable'
import { TilesLoader } from '../common/Loading'
import { EmptyState, ErrorState } from '../common/States'
import { SectionTitle } from '../common/Text'
import SongGrid from '../songCard/SongGrid'
import SongModal from '../uploads/SongModal'

const LATEST = 10
const TOP = 5

const mostPlayed = (songs) => songs.filter((song) => song.status === 'approved' && song.plays > 0).sort((a, b) => b.plays - a.plays).slice(0, TOP)

/** A number that says what it is on a phone, where the table has no titles. */
const Amount = ({ icon, label, children }) => {
  const Icon = icon
  return <span className="inline-flex items-center gap-1 tabular-nums"><Icon className="md:hidden w-4 h-4 text-purple-500" aria-label={label} />{children}</span>
}

function PopularSongs({ songs }) {
  const playSong = usePlaySong()
  if (songs.length === 0) return null
  return (
    <section>
      <SectionTitle>Most Popular Songs</SectionTitle>
      <DataTable
        label="Most popular songs"
        rows={songs}
        keyOf={idOf}
        columns={[
          { head: '#', width: 'w-14', cell: (song, index) => <span className="inline-block w-5 text-center">{index + 1}</span> },
          { head: 'Song', main: true, cell: (song) => <RowTitle picture={<PlayCover song={song} onPlay={() => playSong(song, songs)} />} title={song.title} note={song.album || song.artist} /> },
          { head: 'Plays', right: true, width: 'w-28', cell: (song) => <Amount icon={Play} label="Plays">{song.plays.toLocaleString()}</Amount> },
          { head: 'Listen time', right: true, width: 'w-32', cell: (song) => <Amount icon={Clock} label="Listen time">{formatListenTime(song.totalListenSeconds)}</Amount> },
        ]}
      />
    </section>
  )
}

export default function ArtistHomePage() {
  const { user } = useAuth()
  const { data: songs, error, reload } = useLoad(fetchMyUploads, 'Failed to load your uploads')
  const { data: albums, reload: reloadAlbums } = useLoad(fetchMyAlbums) // without them the rest of the page still works
  const [editing, setEditing] = useState(null)
  useWindowEvent(LIBRARY_CHANGED, () => {
    reload()
    reloadAlbums()
  })

  // Nothing is known yet, or it could not be loaded: that is not the same as zero
  const show = (list, value) => (list ? value() : '–')
  const sum = (field) => songs.reduce((total, song) => total + song[field], 0)

  const latest = () => {
    if (error && !songs) return <ErrorState onRetry={reload}>{error}</ErrorState>
    if (!songs) return <TilesLoader count={5} />
    if (songs.length === 0) return <EmptyState icon={Music} title="No Uploads Yet">Use &quot;Upload Song&quot; in the menu to share your first track.</EmptyState>
    return <SongGrid songs={songs.slice(0, LATEST)} playlist={songs} onEdit={setEditing} />
  }

  return (
    <div className="space-y-8">
      <Banner title={`Welcome back, ${user.name || user.username}!`} note="See how your songs are doing and manage your uploads." />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        <StatCard icon={Play} label="Total Plays" value={show(songs, () => sum('plays').toLocaleString())} />
        <StatCard icon={Clock} tone="yellow" label="Listen Time" value={show(songs, () => formatListenTime(sum('totalListenSeconds')))} />
        <StatCard icon={Music} tone="blue" label="Songs" value={show(songs, () => songs.length)} note={songs && countByStatus(songs)} />
        <StatCard icon={Disc3} tone="green" label="Albums" value={show(albums, () => albums.length)} note={albums && countByStatus(albums)} />
      </div>
      <PopularSongs songs={mostPlayed(songs || [])} />
      <section>
        <SectionTitle action={songs?.length > 0 && <Button kind="text" size="sm" to="/uploads">See All</Button>}>Latest Uploads</SectionTitle>
        {latest()}
      </section>
      {editing && <SongModal song={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
