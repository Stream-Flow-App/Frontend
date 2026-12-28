import { useState, useRef, useEffect, useCallback } from 'react'

export const useAudioPlayer = (currentSong, startTime, volume, onTimeUpdate, onEnded, onError) => {
    const audioRef = useRef(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [isBuffering, setIsBuffering] = useState(false)
    const animationRef = useRef(null)
    const isSeekingRef = useRef(false)
    const startTimeRef = useRef(startTime)
    const pendingTimeRef = useRef(0) // where to start once the song is known

    // Initialize audio element
    useEffect(() => {
        if (!audioRef.current) {
            audioRef.current = new Audio()
            audioRef.current.preload = 'auto'
        }

        const currentAnimationRef = animationRef.current
        return () => {
            if (audioRef.current) {
                audioRef.current.pause()
                audioRef.current = null
            }
            if (currentAnimationRef) {
                cancelAnimationFrame(currentAnimationRef)
            }
        }
    }, [])

    // Use refs for callbacks so event listeners always call the latest version
    // This prevents stale closures when repeatMode, queueIndex etc. change
    const onEndedRef = useRef(onEnded)
    const onTimeUpdateRef = useRef(onTimeUpdate)
    const onErrorRef = useRef(onError)

    useEffect(() => { onEndedRef.current = onEnded }, [onEnded])
    useEffect(() => { onTimeUpdateRef.current = onTimeUpdate }, [onTimeUpdate])
    useEffect(() => { onErrorRef.current = onError }, [onError])
    useEffect(() => { startTimeRef.current = startTime }, [startTime])

    // Handle audio events - attach ONCE, use refs to always get latest callback
    useEffect(() => {
        const audio = audioRef.current
        if (!audio) return

        const handleLoadedData = () => {
            setIsLoaded(true)
            setIsBuffering(false)
        }

        const handleLoadedMetadata = () => {
            if (pendingTimeRef.current > 0) audio.currentTime = Math.min(pendingTimeRef.current, audio.duration || 0)
            pendingTimeRef.current = 0
        }

        const handleLoadStart = () => {
            setIsBuffering(true)
        }

        const handleTimeUpdate = () => {
            // Until the song is known, the element reports 0 instead of the time to resume
            if (!isSeekingRef.current && !pendingTimeRef.current && onTimeUpdateRef.current) {
                onTimeUpdateRef.current(audio.currentTime, audio.duration)
            }
        }

        const handleEnded = () => {
            if (onEndedRef.current) onEndedRef.current()
        }

        const handleError = (e) => {
            console.error('Audio error:', e)
            setIsLoaded(false)
            setIsBuffering(false)
            if (onErrorRef.current) onErrorRef.current(e)
        }

        const handleSeeking = () => {
            isSeekingRef.current = true
        }

        const handleSeeked = () => {
            isSeekingRef.current = false
            if (onTimeUpdateRef.current) {
                onTimeUpdateRef.current(audio.currentTime, audio.duration)
            }
        }

        // Add all event listeners
        audio.addEventListener('loadeddata', handleLoadedData)
        audio.addEventListener('loadedmetadata', handleLoadedMetadata)
        audio.addEventListener('loadstart', handleLoadStart)
        audio.addEventListener('timeupdate', handleTimeUpdate)
        audio.addEventListener('ended', handleEnded)
        audio.addEventListener('error', handleError)
        audio.addEventListener('seeking', handleSeeking)
        audio.addEventListener('seeked', handleSeeked)

        return () => {
            audio.removeEventListener('loadeddata', handleLoadedData)
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
            audio.removeEventListener('loadstart', handleLoadStart)
            audio.removeEventListener('timeupdate', handleTimeUpdate)
            audio.removeEventListener('ended', handleEnded)
            audio.removeEventListener('error', handleError)
            audio.removeEventListener('seeking', handleSeeking)
            audio.removeEventListener('seeked', handleSeeked)
        }
    }, []) // Empty deps — attach once, refs handle the latest callbacks

    // Update volume separately to avoid re-triggering song load
    useEffect(() => {
        const audio = audioRef.current
        if (audio) {
            audio.volume = volume
        }
    }, [volume])

    // Load new song
    useEffect(() => {
        const audio = audioRef.current
        if (!audio || !currentSong) return

        let audioUrl = currentSong.url || currentSong.audioUrl
        // Prefix relative /uploads/ paths with the backend API base URL
        // since the files are served by the Express server, not Vite
        if (audioUrl && audioUrl.startsWith('/uploads/')) {
            const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
            audioUrl = `${apiBase}${audioUrl}`
        }
        
        if (audio.src !== audioUrl) {
            setIsLoaded(false)
            setIsBuffering(true)
            pendingTimeRef.current = startTimeRef.current
            audio.src = audioUrl
            audio.load()
        } else {
            // Same URL but currentSong reference changed (e.g. queue looped back to the same song, or it
            // continues from another device). The state says where it goes on.
            if (Math.abs(audio.currentTime - startTimeRef.current) > 1) {
                audio.currentTime = startTimeRef.current
            }
        }
    }, [currentSong])

    // Control functions
    const play = useCallback(async () => {
        const audio = audioRef.current
        if (!audio) return false

        try {
            audio.volume = volume
            await audio.play()
            return true
        } catch (error) {
            // Ignore AbortError caused by React Strict Mode unmounting or intentional pause
            if (error.name === 'AbortError') {
                console.log('Play request aborted (usually safe to ignore).')
                return true // Return true so callers don't falsely revert the playing state
            }
            console.error('Play error:', error)
            if (onError) onError(error)
            return false
        }
    }, [volume, onError])

    const pause = useCallback(() => {
        const audio = audioRef.current
        if (!audio) return

        try {
            audio.pause()
        } catch (error) {
            console.error('Pause error:', error)
        }
    }, [])

    const seek = useCallback((time) => {
        const audio = audioRef.current
        if (!audio) return
        if (!isLoaded) {
            pendingTimeRef.current = time
            return
        }

        try {
            audio.currentTime = Math.max(0, Math.min(time, audio.duration || 0))
        } catch (error) {
            console.error('Seek error:', error)
        }
    }, [isLoaded])

    const setVolume = useCallback((newVolume) => {
        const audio = audioRef.current
        if (!audio) return

        try {
            audio.volume = Math.max(0, Math.min(1, newVolume))
        } catch (error) {
            console.error('Volume error:', error)
        }
    }, [])

    return {
        play,
        pause,
        seek,
        setVolume,
        isLoaded,
        isBuffering,
        audioRef
    }
}

export const useAudioControls = (musicState, musicDispatch, audioPlayer) => {
    const { currentSong, isPlaying } = musicState

    const handlePlayPause = useCallback(async () => {
        if (!currentSong) return

        if (isPlaying) {
            audioPlayer.pause()
            musicDispatch({ type: 'SET_PLAYING', payload: false })
        } else {
            const success = await audioPlayer.play()
            if (success) {
                musicDispatch({ type: 'SET_PLAYING', payload: true })
            }
        }
    }, [currentSong, isPlaying, audioPlayer, musicDispatch])

    const handleSeek = useCallback((time) => {
        audioPlayer.seek(time)
        musicDispatch({ type: 'SET_TIME', payload: time })
    }, [audioPlayer, musicDispatch])

    const handleVolumeChange = useCallback((volume) => {
        audioPlayer.setVolume(volume)
        musicDispatch({ type: 'SET_VOLUME', payload: volume })
    }, [audioPlayer, musicDispatch])

    return {
        handlePlayPause,
        handleSeek,
        handleVolumeChange
    }
}

export const useVolumeControl = () => {
    const [showVolumeSlider, setShowVolumeSlider] = useState(false)
    const [isMobile, setIsMobile] = useState(false)
    const modalRef = useRef(null)
    const buttonRef = useRef(null)

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 640)
        }

        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                modalRef.current && !modalRef.current.contains(event.target) &&
                buttonRef.current && !buttonRef.current.contains(event.target)
            ) {
                setShowVolumeSlider(false)
            }
        }

        if (showVolumeSlider) {
            document.addEventListener('mousedown', handleClickOutside)
            document.addEventListener('touchstart', handleClickOutside)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('touchstart', handleClickOutside)
        }
    }, [showVolumeSlider])

    return {
        showVolumeSlider,
        setShowVolumeSlider,
        isMobile,
        modalRef,
        buttonRef
    }
}

export const useSeekBar = (currentTime, duration, onSeek) => {
    const [isDragging, setIsDragging] = useState(false)
    const [dragValue, setDragValue] = useState(0)

    const progressPercentage = duration && duration > 0
        ? Math.max(0, Math.min(100, (currentTime / duration) * 100))
        : 0

    const handleSeekStart = useCallback((e) => {
        setIsDragging(true)
        const newTime = parseFloat(e.target.value)
        setDragValue(newTime)
    }, [])

    const handleSeekChange = useCallback((e) => {
        if (!isDragging) return
        const newTime = parseFloat(e.target.value)
        setDragValue(newTime)
    }, [isDragging])

    const handleSeekEnd = useCallback((e) => {
        if (!isDragging) return

        const newTime = parseFloat(e.target.value)
        const clampedTime = Math.max(0, Math.min(newTime, duration || 0))

        onSeek(clampedTime)
        setIsDragging(false)
        setDragValue(0)
    }, [isDragging, duration, onSeek])

    const displayTime = isDragging ? dragValue : currentTime

    return {
        isDragging,
        progressPercentage,
        displayTime,
        handleSeekStart,
        handleSeekChange,
        handleSeekEnd
    }
}