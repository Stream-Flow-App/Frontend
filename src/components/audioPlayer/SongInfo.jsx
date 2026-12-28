import { smallImage } from "../../utils/smallImage"
import React from 'react'
import { Heart, ListMusic } from 'lucide-react'

export default function SongInfo({ currentSong, isFavorite, onFavorite, onOpenQueue }) {
    const displayTitle = currentSong.title || "Unknown Title"
    const displayArtist = currentSong.artist || currentSong.singer || "Unknown Artist"
    const rawCover = currentSong.cover || currentSong.coverImageUrl
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
    const displayCover = rawCover
        ? rawCover.startsWith('/uploads/') ? `${API_BASE}${rawCover}` : rawCover
        : "https://placehold.co/48x48/EFEFEF/AAAAAA?text=Cover"

    return (
        <div className="flex items-center justify-between sm:justify-start sm:space-x-3 sm:w-50 sm:min-w-0">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                <div className="relative flex-shrink-0">
                    <img
                        src={smallImage(displayCover, 120)}
                        alt={displayTitle}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover shadow-md"
                        onError={(e) => {
                            e.target.src = "https://placehold.co/48x48/EFEFEF/AAAAAA?text=Cover"
                        }}
                    />
                </div>
                <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-xs sm:text-sm truncate" title={displayTitle}>
                        {displayTitle}
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 text-xs truncate" title={displayArtist}>
                        {displayArtist}
                    </p>
                </div>
            </div>

            <button
                onClick={onFavorite}
                className={`p-2 rounded-full transition-all duration-200 flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center ${isFavorite
                        ? "text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-900/20"
                        : "text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
            >
                <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
            </button>

            {/* On wider screens the button sits next to the volume */}
            <button
                onClick={onOpenQueue}
                className="sm:hidden p-2 rounded-full text-gray-500 dark:text-gray-400 flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label="Queue"
            >
                <ListMusic className="w-5 h-5" />
            </button>
        </div>
    )
}