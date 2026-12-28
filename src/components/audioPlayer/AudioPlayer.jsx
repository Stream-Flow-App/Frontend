import { useEffect, useRef } from 'react'
import { ListMusic, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import { useMusic } from '../../context/useMusic'
import { useAudioElement } from '../../hooks/useAudioElement'
import { useListenReport } from '../../hooks/useListenReport'
import { hasNextSong, hasPreviousSong } from '../../utils/queue'
import { IconButton } from '../common/Button'
import NowPlaying from './NowPlaying'
import SeekBar from './SeekBar'
import Volume from './Volume'

/** Connects the sound to the state: the state says what should happen, the element does it. */
const usePlayer = () => {
  const { state, dispatch } = useMusic()
  const { currentSong, isPlaying, repeatMode } = state
  const { countPlay, countTime } = useListenReport(currentSong)
  const elementRef = useRef(null)
  const setPlaying = (payload) => dispatch({ type: 'SET_PLAYING', payload })

  const seek = (time) => {
    elementRef.current.seek(time)
    dispatch({ type: 'SET_TIME', payload: time })
  }

  const element = useAudioElement({
    song: currentSong,
    startTime: state.currentTime,
    volume: state.volume,
    onTime: (time, duration) => {
      countTime(time)
      dispatch({ type: 'SET_TIME', payload: time })
      dispatch({ type: 'SET_DURATION', payload: duration })
    },
    onEnded: () => {
      if (repeatMode === 'one') {
        seek(0)
        elementRef.current.play()
      } else if (hasNextSong(state)) {
        dispatch({ type: 'PLAY_NEXT' })
      } else {
        setPlaying(false)
        dispatch({ type: 'SET_TIME', payload: 0 })
      }
    },
    onError: (error) => {
      console.error('The song cannot be played:', error)
      setPlaying(false)
    },
  })
  useEffect(() => { elementRef.current = element })

  const { play, pause } = element
  useEffect(() => {
    if (!isPlaying) return pause()
    play().then((plays) => {
      if (plays) countPlay()
      else dispatch({ type: 'SET_PLAYING', payload: false })
    })
  }, [isPlaying, currentSong, play, pause, countPlay, dispatch])

  return { state, dispatch, seek }
}

const REPEAT = { off: 'Off', all: 'All', one: 'One' }

export default function AudioPlayer({ isQueueOpen, onToggleQueue }) {
  const { state, dispatch, seek } = usePlayer()
  const { currentSong, isPlaying, isShuffled, repeatMode } = state
  const act = (type) => () => dispatch({ type })

  return (
    <div className="glass-panel relative px-2 py-1.5 bar-sm:px-4 bar-lg:px-6 short:py-1 w-full rounded-2xl sm:rounded-3xl flex flex-col bar-sm:grid bar-sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] bar-lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)_minmax(0,1fr)] bar-sm:items-center bar-sm:gap-4">
      <NowPlaying song={currentSong} onOpenQueue={onToggleQueue} />

      <div className="flex flex-col min-w-0">
        <div className="flex items-center justify-center gap-2 bar-sm:gap-1 bar-lg:gap-3">
          <IconButton size="lg" label="Shuffle" icon={Shuffle} active={isShuffled} aria-pressed={isShuffled} onClick={act('TOGGLE_SHUFFLE')} />
          <IconButton size="lg" label="Previous song" icon={SkipBack} onClick={act('PLAY_PREVIOUS')} disabled={!hasPreviousSong(state)} />
          <IconButton size="lg" kind="primary" label={isPlaying ? 'Pause' : 'Play'} icon={isPlaying ? Pause : Play} onClick={act('TOGGLE_PLAY')} />
          <IconButton size="lg" label="Next song" icon={SkipForward} onClick={act('PLAY_NEXT')} disabled={!hasNextSong(state)} />
          <IconButton size="lg" label={`Repeat: ${REPEAT[repeatMode]}`} icon={repeatMode === 'one' ? Repeat1 : Repeat} active={repeatMode !== 'off'} onClick={act('TOGGLE_REPEAT')} />
        </div>
        <SeekBar currentTime={state.currentTime} duration={state.duration} onSeek={seek} />
      </div>

      <div className="hidden bar-sm:flex items-center gap-1 bar-lg:gap-2 justify-end">
        <IconButton size="lg" label="Queue" icon={ListMusic} active={isQueueOpen} aria-expanded={isQueueOpen} onClick={onToggleQueue} />
        <Volume value={state.volume} onChange={(payload) => dispatch({ type: 'SET_VOLUME', payload })} />
      </div>
    </div>
  )
}
