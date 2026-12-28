import { smallImage, NO_COVER, onCoverError } from "../../utils/smallImage"
import React from 'react'
import { Heart, ListMusic } from 'lucide-react'
import { IconButton } from '../common/Button'

export default function SongInfo({ currentSong, isFavorite, onFavorite, onOpenQueue }) {
    const displayTitle = currentSong.title || "Unknown Title"
    const displayArtist = currentSong.artist || currentSong.singer || "Unknown Artist"
    const rawCover = currentSong.cover || currentSong.coverImageUrl
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
    const displayCover = rawCover
        ? rawCover.startsWith('/uploads/') ? `${API_BASE}${rawCover}` : rawCover
        : NO_COVER

    return (
        <div className="flex items-center justify-between sm:justify-start sm:gap-2 min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 sm:flex-initial">
                <div className="relative flex-shrink-0">
                    <img
                        src={smallImage(displayCover, 120)}
                        alt={displayTitle}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover shadow-md"
                        onError={onCoverError}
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

            <IconButton
                size="lg"
                label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                icon={Heart}
                active={isFavorite}
                activeLook="red"
                filled={isFavorite}
                onClick={onFavorite}
            />

            {/* On wider screens the button sits next to the volume */}
            <IconButton size="lg" label="Queue" icon={ListMusic} onClick={onOpenQueue} className="inline-flex sm:hidden" />
        </div>
    )
}