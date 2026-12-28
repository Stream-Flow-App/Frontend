import { useMemo, useRef, useState } from 'react'
import { SearchX } from 'lucide-react'
import { fetchPublicAlbums } from '../../api/albums'
import { fetchPublicPlaylists } from '../../api/playlists'
import { useLoad } from '../../hooks/useLoad'
import { useSongFeed } from '../../hooks/useSongFeed'
import { useWhenSeen } from '../../hooks/useWhenSeen'
import { artistChoices, genreChoices } from '../../utils/browse'
import { idOf } from '../../utils/idOf'
import { capitalize } from '../../utils/text'
import { Banner } from '../common/Banner'
import { Button } from '../common/Button'
import { Spinner, TilesLoader } from '../common/Loading'
import ScrollRow from '../common/ScrollRow'
import { EmptyState, ErrorState } from '../common/States'
import { Note, SectionTitle } from '../common/Text'
import ListCard from '../playlist/ListCard'
import SongGrid from '../songCard/SongGrid'
import { ChipFilter, PictureFilter } from './Filters'

const CATEGORIES = ['all', 'song', 'podcast', 'audiobook']
const FIRST_ALBUMS = 5

function FeaturedAlbums() {
  const { data: albums } = useLoad(fetchPublicAlbums)
  const [showsAll, setShowsAll] = useState(false)
  if (!albums?.length) return null
  return (
    <section>
      <SectionTitle action={albums.length > FIRST_ALBUMS && <Button kind="text" size="sm" onClick={() => setShowsAll(!showsAll)}>{showsAll ? 'Show Less' : 'See All'}</Button>}>Featured Albums</SectionTitle>
      <div className="tiles">{albums.slice(0, showsAll ? undefined : FIRST_ALBUMS).map((album) => <ListCard key={idOf(album)} list={album} kind="album" />)}</div>
    </section>
  )
}

function FeaturedPlaylists() {
  const { data: playlists } = useLoad(fetchPublicPlaylists)
  if (!playlists?.length) return null
  return (
    <section>
      <SectionTitle>Featured Playlists</SectionTitle>
      <ScrollRow className="gap-4 lg:gap-5">
        {playlists.map((playlist) => <div key={idOf(playlist)} className="w-44 sm:w-48 flex-shrink-0"><ListCard list={playlist} kind="playlist" /></div>)}
      </ScrollRow>
    </section>
  )
}

/** The end of the list. Coming near it loads the next songs. */
function FeedEnd({ feed }) {
  const ref = useWhenSeen(feed.loadMore)
  return (
    <div ref={ref} className="min-h-[5rem] flex items-center justify-center">
      {feed.isLoadingMore && <Spinner size="lg" />}
      {feed.hasFailed && <Button kind="secondary" onClick={feed.retry}>Load more songs</Button>}
      {!feed.hasMore && <Note>You&apos;ve reached the end!</Note>}
    </div>
  )
}

export default function HomePage() {
  const [filters, setFilters] = useState({ category: 'all', genre: 'all', artist: 'all' })
  const feed = useSongFeed(filters)
  const genres = useMemo(() => genreChoices(feed.names.genres, filters.genre), [feed.names, filters.genre])
  const artists = useMemo(() => artistChoices(feed.names.artists, filters.artist), [feed.names, filters.artist])
  const music = useRef(null)
  const choose = (name) => (value) => setFilters({ ...filters, [name]: value })

  const discover = () => {
    if (feed.isStarting) return <TilesLoader count={10} />
    if (feed.songs.length > 0) return <><SongGrid songs={feed.songs} /><FeedEnd feed={feed} /></>
    if (feed.hasFailed) return <ErrorState onRetry={feed.restart}>The songs could not be loaded.</ErrorState>
    return <EmptyState icon={SearchX} title="Nothing found">No items match the selected filters.</EmptyState>
  }

  return (
    <div className="space-y-8">
      <Banner big title="Welcome to StreamFlow" note="Discover, upload, and stream your favorite music with our hyper-modern platform.">
        <Button size="lg" onClick={() => music.current.scrollIntoView({ behavior: 'smooth' })} className="mt-6">Start Listening</Button>
      </Banner>

      <div ref={music} className="space-y-8">
        <ChipFilter name="Categories" items={CATEGORIES} value={filters.category} onChange={choose('category')} />
        <PictureFilter name="Genres" shape="wide" items={genres} value={filters.genre} onChange={choose('genre')} />
        <PictureFilter name="Artists" shape="round" items={artists} value={filters.artist} onChange={choose('artist')} />
        <FeaturedAlbums />
        <FeaturedPlaylists />
        <section>
          <SectionTitle>Discover {filters.category === 'all' ? 'Audios' : `${capitalize(filters.category)}s`}</SectionTitle>
          {discover()}
        </section>
      </div>
    </div>
  )
}
