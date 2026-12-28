import { Heart, X } from 'lucide-react'
import { useFavorite } from '../../hooks/useFavorite'
import { IconButton } from '../common/Button'
import { Cover } from '../common/Picture'
import { CardTitle, Note } from '../common/Text'
import QueueList from './QueueList'

/** The song that plays, and what comes after it. Over the page on phones, beside it on wide screens. */
export default function RightSidebar({ song, isOpen, onClose }) {
  const { isFavorite, toggleFavorite } = useFavorite(song)
  return (
    <aside
      aria-label="Now playing"
      className={`fixed lg:static inset-0 z-50 lg:z-20 flex-shrink-0 overflow-hidden transition-all duration-300 ${isOpen ? 'lg:w-80' : 'invisible translate-x-full lg:translate-x-0 lg:w-0'}`}
    >
      <div className="h-full lg:w-80 flex flex-col bg-gray-50 dark:bg-gray-900 lg:border-l border-gray-200 dark:border-white/10">
        <div className="flex items-center justify-between min-h-[60px] px-4 lg:px-6 border-b lg:border-none border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold">Now Playing</h2>
          <IconButton size="lg" label="Close now playing" icon={X} onClick={onClose} className="inline-flex lg:hidden" />
        </div>

        {/* The room at the end is for the player, which floats above it on small screens */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 lg:px-6 pb-44 lg:pb-6 space-y-5">
          <Cover of={song} width={800} alt={`${song.title} cover`} className="w-full max-w-[12rem] lg:max-w-none mx-auto aspect-square rounded-2xl shadow-lg" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="truncate lg:text-xl">{song.title}</CardTitle>
              <Note className="truncate">{song.artist}</Note>
              <Note className="truncate">{[song.album, song.duration].filter(Boolean).join(' · ')}</Note>
            </div>
            <IconButton size="lg" label={isFavorite ? 'Remove from favorites' : 'Add to favorites'} icon={Heart} active={isFavorite} activeLook="red" filled={isFavorite} onClick={toggleFavorite} />
          </div>
          <div className="border-t border-gray-200 dark:border-white/10 pt-2"><QueueList /></div>
        </div>
      </div>
    </aside>
  )
}
