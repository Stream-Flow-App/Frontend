import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1 } from 'lucide-react'
import { IconButton } from '../common/Button'

const REPEAT = { off: 'Off', all: 'All', one: 'One' }

export default function PlayerControls({
    isPlaying,
    isShuffled,
    repeatMode,
    isSkipping,
    hasNext,
    hasPrevious,
    onPlayPause,
    onSkipNext,
    onSkipPrevious,
    onShuffle,
    onRepeat
}) {
    return (
        <div className="flex items-center justify-center gap-2 sm:gap-1 lg:gap-3 flex-shrink-0">
            <IconButton size="lg" label="Shuffle" icon={Shuffle} active={isShuffled} aria-pressed={isShuffled} onClick={onShuffle} disabled={isSkipping} />
            <IconButton size="lg" label="Previous song" icon={SkipBack} onClick={onSkipPrevious} disabled={isSkipping || !hasPrevious()} />
            <IconButton size="lg" kind="primary" label={isPlaying ? 'Pause' : 'Play'} icon={isPlaying ? Pause : Play} onClick={onPlayPause} disabled={isSkipping} />
            <IconButton size="lg" label="Next song" icon={SkipForward} onClick={onSkipNext} disabled={isSkipping || !hasNext()} />
            <IconButton size="lg" label={`Repeat: ${REPEAT[repeatMode] || 'Off'}`} icon={repeatMode === 'one' ? Repeat1 : Repeat} active={repeatMode === 'one' || repeatMode === 'all'} onClick={onRepeat} disabled={isSkipping} />
        </div>
    )
}
