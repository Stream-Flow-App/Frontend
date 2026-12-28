import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useMusic } from '../context/MusicContext'
import { transformApiSong } from '../utils/apiUtils'
import { fetchPlayback, savePlayback } from '../utils/authUtils'
import { createSongId } from '../utils/queue'

const SAVE_DELAY = 1000
const SAVE_EVERY = 30000
const CHECK_AT_MOST_EVERY = 10000

// Names this tab towards the server. A reload keeps the name; a duplicated tab gets its own.
const TAB = (() => {
  const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload'
  const name = (isReload && sessionStorage.getItem('playerTab')) || `${Date.now()}-${Math.random().toString(36).slice(2)}`
  sessionStorage.setItem('playerTab', name)
  return name
})()

const toState = (saved) => ({
  song: transformApiSong(saved.songId),
  queue: (saved.queue || []).map(transformApiSong).filter(Boolean),
  originalIds: saved.originalQueue || [],
  isShuffled: !!saved.isShuffled,
  currentTime: saved.currentTime || 0,
})

/**
 * Keeps the player's song, time and queue in the account, and picks them up again on the next visit or device.
 * Every save names the save it builds on, so the server can refuse one from a tab that missed something.
 * In that case nothing is overwritten: `other` holds what the other device saved, and the listener chooses.
 */
export const usePlaybackSync = () => {
  const { user } = useAuth()
  const { state, dispatch } = useMusic()
  const { currentSong, queue, originalPlaylist, isShuffled, isPlaying } = state
  const username = user?.username || null // the only name for a person that every answer of the server has

  const [other, setOther] = useState(null)
  const stateRef = useRef(state)
  const otherRef = useRef(null)
  const ownerRef = useRef(null) // whose music is in the player
  const signedInRef = useRef(false)
  const versionRef = useRef(0) // the last save this tab knows about
  const sentRef = useRef('')
  const justLoadedRef = useRef(false)
  const busyRef = useRef(false)
  const againRef = useRef(false)
  const checkedAtRef = useRef(0)

  useEffect(() => { stateRef.current = state }, [state])

  const offer = useCallback((found) => {
    otherRef.current = found
    setOther(found)
  }, [])

  const take = useCallback(({ version, lastPlayback }, isPlayingNow = false) => {
    versionRef.current = version
    justLoadedRef.current = !isPlayingNow
    offer(null)
    dispatch({ type: 'RESUME', payload: lastPlayback ? { ...toState(lastPlayback), isPlaying: isPlayingNow } : {} })
  }, [dispatch, offer])

  /** Somebody else saved after this tab did. */
  const meet = useCallback((found) => {
    if (!found.lastPlayback) versionRef.current = found.version // nothing there to continue with
    else if (!stateRef.current.currentSong) take(found)
    else offer(found)
  }, [offer, take])

  const snapshot = useCallback(() => {
    const now = stateRef.current
    if (!now.currentSong) return null
    return {
      songId: createSongId(now.currentSong),
      currentTime: Math.floor(now.currentTime),
      queue: now.queue.map(createSongId),
      isShuffled: now.isShuffled,
      originalQueue: now.isShuffled ? now.originalPlaylist.map(createSongId) : [],
    }
  }, [])

  const save = useCallback(async ({ force = false, leaving = false } = {}) => {
    const body = snapshot()
    if (!body || !signedInRef.current || (otherRef.current && !force)) return
    const content = JSON.stringify(body)
    if (content === sentRef.current && !force) return
    if (busyRef.current && !leaving) {
      againRef.current = true
      return
    }

    const owner = ownerRef.current
    busyRef.current = true
    sentRef.current = content
    const answer = await savePlayback({ ...body, tab: TAB, ...(!force && { version: versionRef.current }) })
    busyRef.current = false
    if (ownerRef.current !== owner) return // somebody else signed in meanwhile

    if (answer.saved) {
      versionRef.current = Math.max(versionRef.current ?? 0, answer.version ?? 0)
    } else {
      sentRef.current = ''
      if (answer.conflict) {
        meet(answer)
        if (!answer.lastPlayback) againRef.current = true
      }
    }
    if (againRef.current) {
      againRef.current = false
      save()
    }
  }, [meet, snapshot])

  // Pick up where this person stopped, once per sign-in
  useEffect(() => {
    const wasSignedIn = signedInRef.current
    const isSamePerson = wasSignedIn || ownerRef.current === username // a new name while signed in is no new person
    signedInRef.current = !!username
    if (!username) return
    ownerRef.current = username
    if (isSamePerson) return
    sentRef.current = ''
    const lastPlayback = user.lastPlayback && typeof user.lastPlayback.songId === 'object' ? user.lastPlayback : null
    take({ version: lastPlayback ? lastPlayback.version : 0, lastPlayback })
  }, [username, user, take])

  // Save soon after every change
  useEffect(() => {
    // Only looking is not a change: another device may still be playing
    if (justLoadedRef.current) {
      justLoadedRef.current = false
      sentRef.current = JSON.stringify(snapshot())
      return
    }
    if (!currentSong) return
    const timer = setTimeout(save, SAVE_DELAY)
    return () => clearTimeout(timer)
  }, [currentSong, queue, originalPlaylist, isShuffled, isPlaying, save, snapshot])

  // Save the time now and then while playing
  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(save, SAVE_EVERY)
    return () => clearInterval(timer)
  }, [isPlaying, save])

  const check = useCallback(async () => {
    if (!signedInRef.current || Date.now() - checkedAtRef.current < CHECK_AT_MOST_EVERY) return
    checkedAtRef.current = Date.now()
    const owner = ownerRef.current
    const found = await fetchPlayback()
    if (!found || ownerRef.current !== owner || !(found.version > (versionRef.current ?? 0))) return
    if (found.savedBy === TAB) versionRef.current = found.version
    else meet(found)
  }, [meet])

  // Save when leaving the tab (phones may never say that it closes), and look for news when coming back
  useEffect(() => {
    const onVisibility = () => (document.visibilityState === 'hidden' ? save({ leaving: true }) : check())
    const onLeave = () => save({ leaving: true })
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onLeave)
    window.addEventListener('focus', check)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onLeave)
      window.removeEventListener('focus', check)
    }
  }, [save, check])

  const continueHere = useCallback(async () => {
    // The other device may have moved on since it was found
    const latest = await fetchPlayback()
    const found = latest?.lastPlayback ? latest : otherRef.current
    if (found) take(found, true)
  }, [take])

  const keepThis = useCallback(() => {
    versionRef.current = otherRef.current?.version ?? versionRef.current
    offer(null)
    save({ force: true })
  }, [offer, save])

  return { other: other && transformApiSong(other.lastPlayback.songId), continueHere, keepThis }
}
