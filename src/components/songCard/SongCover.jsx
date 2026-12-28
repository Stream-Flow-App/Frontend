import { Heart, ListMusic, Pause, Play } from 'lucide-react'
import { Badge, StatusBadge } from '../common/Badge'
import { IconButton } from '../common/Button'
import CoverActions from '../common/CoverActions'
import { Cover } from '../common/Picture'

const playLabel = (isAuthenticated, isPlaying) => {
  if (!isAuthenticated) return 'Sign in to play music'
  return isPlaying ? 'Pause' : 'Play'
}
const favoriteLabel = (isAuthenticated, isFavorite) => {
  if (!isAuthenticated) return 'Sign in to add to favorites'
  return isFavorite ? 'Remove from favorites' : 'Add to favorites'
}

/** `editing` is { onEdit, onDelete } in edit mode. */
export default function SongCover({ song, isAuthenticated, isPlaying, isFavorite, isWaiting, editing, onPlay, onFavorite }) {
  return (
    <div className="relative mb-3">
      <Cover of={song} alt={`${song.title} cover`} className="w-full aspect-square rounded-xl" />

      {editing ? <CoverActions what="song" {...editing} /> : (
        <>
          <div className={`absolute inset-0 rounded-xl bg-black/40 flex items-center justify-center transition-opacity focus-within:opacity-100 group-hover:opacity-100 ${isPlaying ? '' : 'opacity-0'}`}>
            <IconButton kind={isAuthenticated ? 'floating' : 'primary'} size="lg" label={playLabel(isAuthenticated, isPlaying)} icon={isPlaying ? Pause : Play} onClick={onPlay} />
          </div>
          <IconButton
            kind="cover"
            label={favoriteLabel(isAuthenticated, isFavorite)}
            icon={Heart}
            active={isFavorite}
            activeLook="redSolid"
            filled={isFavorite}
            onClick={onFavorite}
            className="inline-flex absolute bottom-2 right-2"
          />
        </>
      )}

      <div className="absolute top-2 left-2 flex flex-col items-start gap-1 pointer-events-none">
        {song.genre && <Badge tone="purple" onPicture>{song.genre}</Badge>}
        {song.isUploaded && <StatusBadge status={song.status} onPicture />}
      </div>
      {isWaiting && <div className="absolute top-2 right-2 pointer-events-none"><Badge tone="blue" onPicture icon={ListMusic}><span className="sr-only">In the queue</span></Badge></div>}
    </div>
  )
}
