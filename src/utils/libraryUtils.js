// Rules about playlists and saved copies, kept apart from the pages so they can be tested.
const idOf = (x) => String(x?._id ?? x?.id ?? (typeof x === 'string' ? x : ''))

/** True when this person made the playlist or album. Never true when either side is unknown. */
export const isOwnedBy = (list, user) => {
  if (!list?.owner || !user) return false
  const mine = idOf(user)
  if (mine && idOf(list.owner) === mine) return true
  return Boolean(user.username) && list.owner.username === user.username
}

/** The copy somebody saved of this album or playlist. The thing itself is never its own copy. */
export const savedCopyOf = (id, playlists) => playlists?.find((p) => p.originalId === id && idOf(p) !== id)

/** The songs of a list that are loaded. The library gives only their ids, so `isPartial` means that the rest is still on its way. */
export const songsIn = (list) => {
  const all = (list?.audio || list?.songs || []).filter(Boolean)
  const songs = all.filter((song) => typeof song === 'object')
  return { songs, count: all.length, isPartial: songs.length < all.length }
}

/** What the artist should know about an album of theirs. An album that is public with an edit in review says so. */
export const reviewLabel = (album) => {
  if (!album?.status) return ''
  const status = album.status.charAt(0).toUpperCase() + album.status.slice(1)
  return album.isLive ? `Edit ${album.status}` : status
}

/** The server writes "No Description" where there is none. */
export const descriptionOf = (list) => (list?.description === 'No Description' ? '' : list?.description || '')

/** What the server said went wrong, or our own words. */
export const reasonOf = (error, fallback) => error?.response?.data?.message || fallback

/** Loads every page of a list, each item once. `load(page)` answers { playlists, totalCount }. */
export const loadAllPages = async (load, size) => {
  const first = await load(1)
  const pages = Math.ceil((first.totalCount || 0) / size)
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => load(i + 2)))
  const all = new Map([first, ...rest].flatMap((r) => r.playlists || []).map((p) => [idOf(p), p]))
  return { ...first, playlists: [...all.values()] }
}
