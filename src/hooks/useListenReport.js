import { useCallback, useEffect, useRef } from 'react'
import { reportListening, reportPlay } from '../api/songs'
import { idOf } from '../utils/idOf'

const REPORT_EVERY = 10 // seconds

/** Counts plays and listened seconds for the artist. */
export const useListenReport = (song) => {
  const id = idOf(song)
  const heard = useRef({ lastTime: 0, seconds: 0 })
  const countedId = useRef(null)

  useEffect(() => { heard.current = { lastTime: 0, seconds: 0 } }, [song])

  const countPlay = useCallback(() => {
    if (countedId.current === id) return
    countedId.current = id
    reportPlay(id)
  }, [id])

  const countTime = useCallback((time) => {
    const now = heard.current
    const step = time - now.lastTime
    now.lastTime = time
    if (step > 0 && step < 2) now.seconds += step // a longer step is a jump
    if (now.seconds < REPORT_EVERY) return
    reportListening(id, Math.floor(now.seconds))
    now.seconds = 0
  }, [id])

  return { countPlay, countTime }
}
