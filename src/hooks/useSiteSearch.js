import { useEffect, useState } from 'react'
import { searchEverything } from '../api/songs'

const WAIT = 500 // after the last letter

/** Searches songs, albums, people and playlists while somebody types. `results` is null without an answer. */
export const useSiteSearch = () => {
  const [text, setText] = useState('')
  const [results, setResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const query = text.trim()

  useEffect(() => {
    if (!query) {
      setResults(null)
      setIsSearching(false)
      return
    }
    let isLatest = true
    setIsSearching(true)
    const timer = setTimeout(async () => {
      const found = await searchEverything(query, 5).catch(() => null)
      if (!isLatest) return
      setResults(found && {
        albums: found.albums.slice(0, 3),
        users: found.users.slice(0, 3),
        songs: found.songs.slice(0, 5),
        playlists: found.playlists.slice(0, 3),
      })
      setIsSearching(false)
    }, WAIT)
    return () => {
      isLatest = false
      clearTimeout(timer)
    }
  }, [query])

  return { text, setText, results, isSearching }
}
