// components/songCard/SongMenu.jsx (Complete Implementation)  
import { useLayoutEffect, useRef } from 'react'
import { Plus, PlayCircle, Music, Trash2, Edit2, ListMinus } from 'lucide-react'
import { Button, MenuItem } from '../common/Button'

// Opens above its button. Moves right or below it where the page would cut it off.
const useOnScreen = () => {
    const ref = useRef(null)
    useLayoutEffect(() => {
        const menu = ref.current
        const page = menu.closest('main')?.getBoundingClientRect()
        if (!page) return
        const box = menu.getBoundingClientRect()
        if (box.left < page.left + 8) menu.style.right = `${box.left - page.left - 8}px`
        if (box.top < page.top + 8) Object.assign(menu.style, { bottom: 'auto', top: '100%', marginBottom: 0, marginTop: '0.5rem' })
    }, [])
    return ref
}

export default function SongMenu({
    isAuthenticated,
    isInQueue,
    isUploaded,
    canRemoveFromPlaylist,
    onMenuOption,
    onAuthRequired
}) {
    const ref = useOnScreen()

    if (!isAuthenticated) {
        return (
            <div ref={ref} className="absolute bottom-0 right-0 mb-8 w-52 menu z-20">
                <div className="px-3 py-2">
                    <p className="text-xs text-gray-600 dark:text-gray-400 text-center mb-3">
                        Sign in to access menu options
                    </p>
                    <Button
                        full
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation()
                            if (onAuthRequired) {
                                onAuthRequired('signin')
                            }
                        }}
                    >
                        Sign In
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div ref={ref} className="absolute bottom-0 right-0 mb-8 w-52 menu z-20">
            <MenuItem icon={Plus} onClick={(e) => onMenuOption("queue", e)} disabled={isInQueue}>{isInQueue ? "In Queue" : "Add to Queue"}</MenuItem>

            <MenuItem icon={PlayCircle} onClick={(e) => onMenuOption("play-next", e)}>Play Next</MenuItem>

            <hr className="my-1 border-gray-200 dark:border-white/10" />

            <MenuItem icon={Music} onClick={(e) => onMenuOption("playlist", e)}>Add to Playlist</MenuItem>

            {canRemoveFromPlaylist && (
                <MenuItem icon={ListMinus} onClick={(e) => onMenuOption("remove-from-playlist", e)}>Remove from Playlist</MenuItem>
            )}

            {isUploaded && (
                <>
                    <hr className="my-1 border-gray-200 dark:border-white/10" />
                    <MenuItem icon={Edit2} onClick={(e) => onMenuOption("edit", e)}>Edit</MenuItem>
                    <MenuItem icon={Trash2} onClick={(e) => onMenuOption("delete", e)} danger>Delete</MenuItem>
                </>
            )}
        </div>
    )
}