// components/songCard/SongCover.jsx
import { smallImage, onCoverError } from "../../utils/smallImage"
import React from 'react'
import { Play, Pause, Heart, Edit2, ListMusic, Trash2 } from 'lucide-react'
import { IconButton } from '../common/Button'

export default function SongCover({
    displayCover,
    displayTitle,
    isUploaded,
    displayGenre,
    isInQueue,
    isCurrentSong,
    isEditMode,
    isHovered,
    isPlaying,
    isAuthenticated,
    isFavorite,
    onEditClick,
    onDeleteClick,
    onPlayPause,
    onFavorite,
    status
}) {
    return (
        <div className="relative mb-2 sm:mb-3">
            {/* Status badges */}
            <div className="absolute top-1 sm:top-2 left-1 sm:left-2 flex flex-col items-start gap-1 z-10">
                {displayGenre && (
                    <div className="bg-purple-600 text-white text-[11px] px-2 py-0.5 rounded-full font-medium">
                        {displayGenre}
                    </div>
                )}
                {/* Status Badge — only shown on the artist's own uploads page */}
                {isUploaded && status && (
                    <div className={`px-2 py-0.5 rounded-full text-[11px] font-medium text-white ${
                        status === 'approved' ? 'bg-emerald-700' :
                        status === 'rejected' ? 'bg-red-600' : 'bg-yellow-500 text-yellow-900'
                    }`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </div>
                )}
            </div>

            {/* Queue indicator */}
            {isInQueue && !isCurrentSong && (
                <div className="absolute top-1 sm:top-2 right-1 sm:right-2 bg-blue-500 text-white px-1 sm:px-1.5 py-0.5 rounded-full font-medium z-10 flex items-center">
                    <ListMusic className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                </div>
            )}

            <img
                src={smallImage(displayCover, 480)}
                alt={`${displayTitle} cover`}
                className="w-full aspect-square object-cover rounded-xl"
                onError={onCoverError}
            />

            {/* Edit mode overlay */}
            {isEditMode && (
                <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center gap-3">
                    <IconButton kind="primary" label="Edit song" icon={Edit2} onClick={onEditClick} />
                    <IconButton kind="danger" label="Delete song" icon={Trash2} onClick={onDeleteClick} />
                </div>
            )}

            {/* Play controls overlay */}
            {!isEditMode && (
                <div
                    className={`absolute inset-0 bg-black bg-opacity-40 rounded-xl flex items-center justify-center transition-opacity duration-200 focus-within:opacity-100 ${isHovered || isPlaying ? "opacity-100" : "opacity-0"
                        }`}
                >
                    <IconButton
                        kind={isAuthenticated ? "floating" : "primary"}
                        size="lg"
                        label={isAuthenticated ? (isPlaying ? "Pause" : "Play") : "Sign in to play music"}
                        icon={isAuthenticated && isPlaying ? Pause : Play}
                        onClick={onPlayPause}
                    />
                </div>
            )}

            {/* Favorite button */}
            {!isEditMode && (
                <IconButton
                    kind="cover"
                    label={!isAuthenticated ? "Sign in to add to favorites" : isFavorite ? "Remove from favorites" : "Add to favorites"}
                    icon={Heart}
                    active={isFavorite && isAuthenticated}
                    activeLook="redSolid"
                    filled={isFavorite && isAuthenticated}
                    onClick={onFavorite}
                    className="inline-flex absolute bottom-1 sm:bottom-2 right-1 sm:right-2"
                />
            )}
        </div>
    )
}