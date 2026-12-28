import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Disc3, Music } from 'lucide-react'
import { fetchArtist } from '../../api/songs'
import { useLoad } from '../../hooks/useLoad'
import { idOf } from '../../utils/idOf'
import { count } from '../../utils/text'
import { PictureHeader } from '../common/Banner'
import { Button } from '../common/Button'
import { PageLoader } from '../common/Loading'
import { Avatar } from '../common/Picture'
import { EmptyState, ErrorState } from '../common/States'
import { Note, SectionTitle } from '../common/Text'
import ListCard from '../playlist/ListCard'
import SongGrid from '../songCard/SongGrid'

export default function ArtistPage() {
  const { username } = useParams()
  const { data, error } = useLoad(useCallback(() => fetchArtist(username), [username]), 'The profile you are looking for does not exist.')
  if (error) return <ErrorState title="Artist Not Found" action={<Button to="/">Go Home</Button>}>{error}</ErrorState>
  if (!data) return <PageLoader>Loading artist profile...</PageLoader>

  const { artist, songs, albums } = data
  return (
    <div className="space-y-8">
      <PictureHeader kind="Artist" title={artist.name} picture={<Avatar of={artist} size="xl" />}>
        <Note>@{artist.username}</Note>
        <p className="flex items-center justify-center sm:justify-start gap-4 text-sm font-medium text-gray-600 dark:text-gray-400">
          <span className="inline-flex items-center gap-1.5"><Music className="w-4 h-4" /> {count(songs.length, 'Track')}</span>
          {albums.length > 0 && <span className="inline-flex items-center gap-1.5"><Disc3 className="w-4 h-4" /> {count(albums.length, 'Album')}</span>}
        </p>
      </PictureHeader>

      {albums.length > 0 && (
        <section>
          <SectionTitle>Albums</SectionTitle>
          <div className="tiles">{albums.map((album) => <ListCard key={idOf(album)} list={album} kind="album" />)}</div>
        </section>
      )}

      <section>
        <SectionTitle>Popular Releases</SectionTitle>
        {songs.length > 0 ? <SongGrid songs={songs} /> : (
          <EmptyState icon={Music} title="No tracks yet">{artist.name} hasn&apos;t uploaded any public tracks.</EmptyState>
        )}
      </section>
    </div>
  )
}
