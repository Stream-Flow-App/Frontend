import { smallImage, NO_COVER, onCoverError } from "../../utils/smallImage"
import { Heart, X } from "lucide-react"
import QueueList from "./QueueList"
import { useMusic } from "../../context/MusicContext"
import { Button, IconButton } from "../common/Button"

export default function RightSidebar({ isOpen, onClose }) {
  const { state, handleToggleFavorite } = useMusic()

  const { currentSong } = state
  const isFavorite = currentSong && state.favorites.some((fav) => (fav.id || fav._id) === (currentSong.id || currentSong._id))

  const handleFavorite = () => {
    if (!currentSong) return
    handleToggleFavorite(currentSong)
  }

  const handleClose = () => {
    onClose()
  }

  // Don't render sidebar if no song is playing
  if (!currentSong) {
    return null
  }

  return (
    <>
      {/* MOBILE: Full-screen overlay on mobile */}
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-60 z-40 lg:hidden" onClick={handleClose} />}

      {/* MOBILE-FIRST: Full screen on mobile, sidebar on desktop */}
      <div className={`
        fixed lg:sticky inset-0 lg:inset-y-0 lg:right-0 z-50 lg:z-20 
        transition-all duration-300 ease-in-out
        ${isOpen
          ? "w-full lg:w-80 h-full"
          : "w-0 h-0 lg:h-full overflow-hidden"
        }
      `}>

        <div className={`
          w-full lg:w-80 h-full flex flex-col bg-gray-50 dark:bg-gray-900 
          lg:border-l border-gray-200/50 dark:border-gray-700/50 
          shadow-2xl transition-all duration-300
          ${isOpen ? "translate-x-0 opacity-100" : "translate-x-full lg:translate-x-full opacity-0"}
        `}>

          {/* MOBILE: Header with close button */}
          <div className="flex items-center justify-between p-4 lg:px-6 lg:pb-2 border-b border-gray-200/50 dark:border-gray-700/50 lg:border-none">
            <h2 className="text-lg font-semibold">Now Playing</h2>
            <IconButton size="lg" label="Close now playing" icon={X} onClick={handleClose} className="inline-flex lg:hidden" />

          </div>

          {/* Sidebar content */}
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">

            {/* Song Info */}
            <div className="p-4 lg:p-6 space-y-4 lg:space-y-6 overflow-y-auto flex-1">
              {/* Cover Image */}
              <div className="relative">
                <img
                  src={smallImage(currentSong.cover, 800) || NO_COVER}
                  onError={onCoverError}
                  alt={currentSong.title}
                  className="w-full aspect-square object-cover rounded-2xl shadow-lg max-w-[12rem] mx-auto lg:max-w-none"
                />
              </div>

              {/* Song Details */}
              <div className="space-y-3 lg:space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0 text-center lg:text-left">
                    <h3 className="text-xl lg:text-2xl font-bold truncate">{currentSong.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 truncate text-lg lg:text-base">{currentSong.artist}</p>
                    <p className="text-gray-500 dark:text-gray-500 text-sm truncate">{currentSong.album}</p>
                  </div>

                  {/* DESKTOP: Heart button on desktop */}
                  <div className="hidden lg:flex items-center space-x-2 ml-4">
                    <IconButton size="lg" label={isFavorite ? "Remove from favorites" : "Add to favorites"} icon={Heart} active={isFavorite} activeLook="red" filled={isFavorite} onClick={handleFavorite} />
                  </div>
                </div>

                {/* MOBILE: Favorite button centered below song info */}
                <div className="flex justify-center lg:hidden">
                  <Button kind={isFavorite ? "dangerSoft" : "secondary"} icon={Heart} onClick={handleFavorite}>{isFavorite ? "Remove from Favorites" : "Add to Favorites"}</Button>
                </div>

                {/* Duration */}
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200/50 dark:border-gray-700/50 lg:border-t-0 lg:pt-0">
                  <span>Duration</span>
                  <span className="font-mono">{currentSong.duration}</span>
                </div>
              </div>

              <div className="border-t border-gray-200/50 dark:border-gray-700/50 pt-2">
                <QueueList />
              </div>

              {/* Room for the player, which floats above the end of the list */}
              <div className="pb-40 lg:pb-24"></div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}