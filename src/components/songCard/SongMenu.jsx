// components/songCard/SongMenu.jsx (Complete Implementation)  
import React from 'react'
import { Plus, PlayCircle, Music, Trash2, Edit2, ListMinus } from 'lucide-react'

export default function SongMenu({
    isAuthenticated,
    isInQueue,
    isUploaded,
    canRemoveFromPlaylist,
    onMenuOption,
    onAuthRequired
}) {
    if (!isAuthenticated) {
        return (
            <div className="absolute bottom-0 right-0 mb-8 w-40 sm:w-44 bg-white dark:bg-[#262626] rounded-xl shadow-xl border border-gray-200 dark:border-white/10 py-1 z-20">
                <div className="px-3 py-2">
                    <p className="text-xs text-gray-600 dark:text-gray-400 text-center mb-3">
                        Sign in to access menu options
                    </p>
                    <button
                        onClick={(e) => {
                            e.stopPropagation()
                            if (onAuthRequired) {
                                onAuthRequired('signin')
                            }
                        }}
                        className="btn-primary w-full !py-2"
                    >
                        Sign In
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="absolute bottom-0 right-0 mb-8 w-40 sm:w-44 bg-white dark:bg-[#262626] rounded-xl shadow-xl border border-gray-200 dark:border-white/10 py-1 z-20">
            <button
                onClick={(e) => onMenuOption("queue", e)}
                disabled={isInQueue}
                className={`w-full text-left px-3 py-2 text-[13px] transition-colors flex items-center space-x-2 ${isInQueue
                        ? "text-gray-400 cursor-not-allowed"
                        : "hover:bg-gray-100 dark:hover:bg-white/10"
                    }`}
            >
                <Plus className="w-4 h-4 flex-shrink-0" />
                <span>{isInQueue ? "In Queue" : "Add to Queue"}</span>
            </button>

            <button
                onClick={(e) => onMenuOption("play-next", e)}
                className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center space-x-2"
            >
                <PlayCircle className="w-4 h-4 flex-shrink-0" />
                <span>Play Next</span>
            </button>

            <hr className="my-1 border-gray-200 dark:border-white/10" />

            <button
                onClick={(e) => onMenuOption("playlist", e)}
                className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center space-x-2"
            >
                <Music className="w-4 h-4 flex-shrink-0" />
                <span>Add to Playlist</span>
            </button>

            {canRemoveFromPlaylist && (
                <button
                    onClick={(e) => onMenuOption("remove-from-playlist", e)}
                    className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center space-x-2"
                >
                    <ListMinus className="w-4 h-4 flex-shrink-0" />
                    <span>Remove from Playlist</span>
                </button>
            )}

            {isUploaded && (
                <>
                    <hr className="my-1 border-gray-200 dark:border-white/10" />
                    <button
                        onClick={(e) => onMenuOption("edit", e)}
                        className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center space-x-2 text-gray-700 dark:text-gray-300"
                    >
                        <Edit2 className="w-4 h-4 flex-shrink-0" />
                        <span>Edit</span>
                    </button>
                    <button
                        onClick={(e) => onMenuOption("delete", e)}
                        className="w-full text-left px-3 py-2 text-[13px] hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors flex items-center space-x-2"
                    >
                        <Trash2 className="w-4 h-4 flex-shrink-0" />
                        <span>Delete</span>
                    </button>
                </>
            )}
        </div>
    )
}