// components/songCard/SongInfo.jsx (Complete Implementation)
import React from 'react'
import { MoreHorizontal } from 'lucide-react'
import SongMenu from './SongMenu'
import { IconButton } from '../common/Button'

export default function SongInfo({
    displayTitle,
    displayArtist,
    rawArtist,
    displayDuration,
    isCurrentSong,
    isEditMode,
    isAuthenticated,
    showMenu,
    menuRef,
    onMenuToggle,
    onMenuOption,
    onAuthRequired,
    isInQueue,
    isUploaded,
    canRemoveFromPlaylist
}) {
    return (
        <div className="space-y-1">
            <h3
                className={`font-sans font-semibold text-sm truncate leading-tight ${isCurrentSong ? 'text-purple-600 dark:text-purple-400' : ''
                    }`}
                title={displayTitle}
            >
                {displayTitle}
            </h3>
            <p
                className="text-gray-600 dark:text-gray-400 text-xs truncate leading-tight"
                title={rawArtist}
            >
                {displayArtist}
            </p>
            <div className="flex items-center justify-between pt-0.5">
                <span className="text-gray-500 dark:text-gray-400 text-xs">
                    {displayDuration}
                </span>

                {/* More options menu */}
                {!isEditMode && (
                    <div className="relative" ref={menuRef}>
                        <IconButton
                            label={isAuthenticated ? "More options" : "Sign in for more options"}
                            icon={MoreHorizontal}
                            onClick={onMenuToggle}
                            aria-expanded={showMenu}
                            className="inline-flex -m-2"
                        />

                        {showMenu && (
                            <SongMenu
                                isAuthenticated={isAuthenticated}
                                isInQueue={isInQueue}
                                isUploaded={isUploaded}
                                canRemoveFromPlaylist={canRemoveFromPlaylist}
                                onMenuOption={onMenuOption}
                                onAuthRequired={onAuthRequired}
                            />
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
