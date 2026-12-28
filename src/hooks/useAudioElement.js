import { useCallback, useEffect, useRef } from 'react'

/** The sound itself: one <audio> element that follows the song and volume. Answers { play, pause, seek }. */
export const useAudioElement = ({ song, startTime, volume, onTime, onEnded, onError }) => {
  const audioRef = useRef(null)
  const pendingTime = useRef(0) // where to start once the song is known
  const isSeeking = useRef(false)
  const latest = useRef({})
  useEffect(() => { latest.current = { startTime, volume, onTime, onEnded, onError } })

  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'auto'
    audioRef.current = audio

    const tellTime = () => latest.current.onTime(audio.currentTime, audio.duration)
    const listeners = {
      loadedmetadata: () => {
        if (pendingTime.current > 0) audio.currentTime = Math.min(pendingTime.current, audio.duration || 0)
        pendingTime.current = 0
      },
      // Until the song is known, the element reports 0 instead of the time to resume
      timeupdate: () => { if (!isSeeking.current && !pendingTime.current) tellTime() },
      seeking: () => { isSeeking.current = true },
      seeked: () => {
        isSeeking.current = false
        tellTime()
      },
      ended: () => latest.current.onEnded(),
      error: () => latest.current.onError(audio.error),
    }
    for (const [name, listener] of Object.entries(listeners)) audio.addEventListener(name, listener)
    return () => {
      for (const [name, listener] of Object.entries(listeners)) audio.removeEventListener(name, listener)
      audio.pause()
      audioRef.current = null
    }
  }, [])

  useEffect(() => { audioRef.current.volume = volume }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    const from = latest.current.startTime
    if (audio.src !== song.url) {
      pendingTime.current = from
      isSeeking.current = false
      audio.src = song.url
      audio.load()
    } else if (Math.abs(audio.currentTime - from) > 1) {
      // The same song again: the queue came back to it, or it goes on from another device
      audio.currentTime = from
    }
  }, [song])

  /** Answers whether the song plays. */
  const play = useCallback(async () => {
    try {
      audioRef.current.volume = latest.current.volume
      await audioRef.current.play()
      return true
    } catch (error) {
      return error.name === 'AbortError' // it was paused or replaced before it began
    }
  }, [])
  const pause = useCallback(() => audioRef.current?.pause(), [])
  const seek = useCallback((time) => {
    const audio = audioRef.current
    if (audio.duration) audio.currentTime = Math.max(0, Math.min(time, audio.duration))
    else pendingTime.current = time
  }, [])

  return { play, pause, seek }
}
