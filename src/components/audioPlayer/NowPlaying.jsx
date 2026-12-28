import { Heart, ListMusic } from 'lucide-react'
import { useFavorite } from '../../hooks/useFavorite'
import { IconButton } from '../common/Button'
import { Cover } from '../common/Picture'

export default function NowPlaying({ song, onOpenQueue }) {
  const { isFavorite, toggleFavorite } = useFavorite(song)
  return (
    <div className="flex items-center gap-2 bar-sm:gap-3 min-w-0">
      <Cover of={song} width={120} className="w-10 h-10 bar-sm:w-12 bar-sm:h-12 rounded-lg flex-shrink-0" />
      <div className="min-w-0 flex-1 bar-sm:flex-initial">
        <p className="font-semibold text-sm truncate" title={song.title}>{song.title}</p>
        <p className="text-xs truncate text-gray-600 dark:text-gray-400" title={song.artist}>{song.artist}</p>
      </div>
      <IconButton
        size="lg"
        label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        icon={Heart}
        active={isFavorite}
        activeLook="red"
        filled={isFavorite}
        onClick={toggleFavorite}
      />
      {/* On a wider bar the button sits next to the volume */}
      <IconButton size="lg" label="Queue" icon={ListMusic} onClick={onOpenQueue} className="inline-flex bar-sm:hidden" />
    </div>
  )
}
