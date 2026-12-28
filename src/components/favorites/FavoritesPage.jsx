import { Heart } from 'lucide-react'
import { useMusic } from '../../context/useMusic'
import { count } from '../../utils/text'
import { Button } from '../common/Button'
import { EmptyState } from '../common/States'
import { Note, PageTitle } from '../common/Text'
import SongGrid from '../songCard/SongGrid'

export default function FavoritesPage() {
  const { state: { favorites } } = useMusic()
  return (
    <div className="space-y-6">
      <header>
        <PageTitle>Liked Songs</PageTitle>
        <Note className="mt-1">{count(favorites.length, 'song')} in your favorites</Note>
      </header>
      {favorites.length > 0 ? <SongGrid songs={favorites} /> : (
        <EmptyState icon={Heart} tone="red" title="No liked songs yet" action={<Button to="/browse">Browse songs</Button>}>
          Songs you like will appear here. Click the heart icon on songs you love.
        </EmptyState>
      )}
    </div>
  )
}
