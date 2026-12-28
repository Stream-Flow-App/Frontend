import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchSongsWithRetry } from '../api/songs'
import { idOf } from '../utils/idOf'

const PER_PAGE = 50
const NOTHING = { songs: [], names: { genres: [], artists: [] }, page: 0, pages: 1 }

/** The public songs that pass the filters, a page at a time. The old ones stay until the new ones are here. */
export const useSongFeed = ({ genre, category, artist }) => {
  const [feed, setFeed] = useState(NOTHING)
  const [loadingPage, setLoadingPage] = useState(1)
  const [hasFailed, setHasFailed] = useState(false)
  const asked = useRef(0)
  const dropAnswers = useCallback(() => { asked.current++ }, [])

  const load = useCallback(async (page) => {
    const mine = ++asked.current
    setLoadingPage(page)
    setHasFailed(false)
    try {
      const { songs, totalPages, names } = await fetchSongsWithRetry({ page, limit: PER_PAGE, genre, category, artist, names: page === 1 || undefined })
      if (mine !== asked.current) return
      setFeed((before) => ({
        page,
        pages: totalPages,
        names: names || before.names,
        songs: page === 1 ? songs : [...new Map([...before.songs, ...songs].map((song) => [idOf(song), song])).values()],
      }))
    } catch {
      if (mine !== asked.current) return
      setHasFailed(true)
    }
    setLoadingPage(null)
  }, [genre, category, artist])

  useEffect(() => {
    load(1)
    return dropAnswers
  }, [load, dropAnswers])

  const hasMore = feed.page < feed.pages
  const loadMore = useCallback(() => {
    if (!loadingPage && hasMore && !hasFailed) load(feed.page + 1)
  }, [load, loadingPage, hasMore, hasFailed, feed.page])

  return {
    songs: feed.songs,
    names: feed.names,
    hasMore,
    hasFailed,
    isStarting: loadingPage === 1,
    isLoadingMore: loadingPage > 1,
    loadMore,
    retry: () => load(feed.page + 1),
    restart: () => load(1),
  }
}
