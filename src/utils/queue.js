// The player's queue. Every function takes the music state and returns the next one.
// A song is in the queue at most once, and queueIndex always points at the current song.

export const createSongId = (song) => song.id || song._id

export const normalizeSong = (song) => ({
  ...song, // Include any additional properties first
  title: song.title || 'Unknown Title',
  artist: song.artist || song.singer || 'Unknown Artist',
  album: song.album,
  duration: song.duration || '0:00',
  cover: song.cover || song.coverImageUrl,
  url: song.url || song.audioUrl,
  isUploaded: song.isUploaded || false,
  genre: song.genre,
  category: song.category,
  id: createSongId(song),
})

export const findSongIndex = (queue, songId) => queue.findIndex((song) => createSongId(song) === songId)

const shuffleArray = (array) => {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const once = (songs) => [...new Map(songs.map((song) => [createSongId(song), song])).values()]
const without = (songs, id) => songs.filter((song) => createSongId(song) !== id)
const currentId = (state) => (state.currentSong ? createSongId(state.currentSong) : null)
const insertAfter = (songs, id, song) => {
  const at = findSongIndex(songs, id) + 1
  return [...songs.slice(0, at), song, ...songs.slice(at)]
}

/** Puts a queue in place and points at the current song in it. */
const withQueue = (state, queue, originalPlaylist, changes) => {
  const next = { ...state, ...changes, queue, originalPlaylist, error: null }
  return { ...next, queueIndex: next.currentSong ? findSongIndex(queue, currentId(next)) : -1 }
}

/** Starts the song at this place in the queue from its beginning. */
const startAt = (state, queueIndex) => ({
  ...state,
  currentSong: normalizeSong(state.queue[queueIndex]),
  queueIndex,
  currentTime: 0,
  duration: 0,
  isPlaying: true,
  isSkipping: false,
  error: null,
  history: state.currentSong ? [state.currentSong, ...state.history.slice(0, 49)] : state.history,
})

/** Plays a song and makes its list the queue. */
export const playFromList = (state, { song, playlist = [], shouldShuffle = false }) => {
  if (!song) return { ...state, error: 'No song provided' }

  const currentSong = normalizeSong(song)
  const id = createSongId(currentSong)
  const isSameSong = currentId(state) === id
  const isShuffled = shouldShuffle || state.isShuffled
  let list = once(playlist.map(normalizeSong))
  if (findSongIndex(list, id) === -1) list = [currentSong, ...list]

  return withQueue(state, isShuffled ? [currentSong, ...shuffleArray(without(list, id))] : list, list, {
    currentSong,
    isShuffled,
    isPlaying: true,
    isSkipping: false,
    currentTime: isSameSong ? state.currentTime : 0,
    duration: isSameSong ? state.duration : 0,
    history: state.currentSong && !isSameSong ? [state.currentSong, ...state.history.slice(0, 49)] : state.history,
  })
}

/** Plays one song without losing the queue: it goes in right after the current song. */
export const playNow = (state, song) => {
  if (!song) return { ...state, error: 'No song provided' }
  const id = createSongId(song)
  if (id === currentId(state)) return { ...state, isPlaying: true, error: null }
  const next = findSongIndex(state.queue, id) > -1 ? state : addNext(state, song)
  return startAt(next, findSongIndex(next.queue, id))
}

export const playAt = (state, index) => (state.queue[index] ? startAt(state, index) : { ...state, error: 'Invalid queue index' })

/** Shuffle never runs out: at the end the queue is shuffled again. */
export const hasNextSong = ({ queue, queueIndex, repeatMode, isShuffled }) =>
  queueIndex > -1 && (queueIndex < queue.length - 1 || repeatMode === 'all' || (isShuffled && queue.length > 1))

export const playNext = (state) => {
  if (!hasNextSong(state)) return { ...state, isSkipping: false, error: 'No next song available' }
  if (state.queueIndex < state.queue.length - 1) return startAt(state, state.queueIndex + 1)
  if (!state.isShuffled) return startAt(state, 0)
  // Another round, in which the song that just ended does not come first
  const [first, ...rest] = shuffleArray(without(state.queue, currentId(state)))
  return startAt({ ...state, queue: [first, ...shuffleArray([...rest, state.currentSong])] }, 0)
}

export const playPrevious = (state) => {
  if (state.queueIndex === -1) return { ...state, isSkipping: false, error: 'No songs in queue' }
  // More than 3 seconds into a song, it starts again
  if (state.currentTime > 3) return { ...state, currentSong: { ...state.currentSong }, currentTime: 0, isSkipping: false, error: null }
  if (state.queueIndex > 0) return startAt(state, state.queueIndex - 1)
  if (state.repeatMode === 'all') return startAt(state, state.queue.length - 1)
  return { ...state, isSkipping: false, error: 'No previous song available' }
}

const unshuffle = (state, changes) => withQueue(state, [...state.originalPlaylist], state.originalPlaylist, { ...changes, isShuffled: false })

export const toggleShuffle = (state) => {
  if (state.queue.length === 0) return state
  if (state.isShuffled) return unshuffle(state)
  const others = shuffleArray(without(state.queue, currentId(state)))
  // Shuffle and repeat exclude each other
  return withQueue(state, state.currentSong ? [state.currentSong, ...others] : others, state.queue, { isShuffled: true, repeatMode: 'off' })
}

export const toggleRepeat = (state) => {
  const repeatMode = { off: 'all', all: 'one' }[state.repeatMode] || 'off'
  return repeatMode !== 'off' && state.isShuffled ? unshuffle(state, { repeatMode }) : { ...state, repeatMode, error: null }
}

export const addLast = (state, song) => {
  if (!song) return { ...state, error: 'No song provided' }
  const added = normalizeSong(song)
  if (findSongIndex(state.queue, added.id) > -1) return { ...state, error: 'Song already in queue' }
  return withQueue(state, [...state.queue, added], [...state.originalPlaylist, added], state.currentSong ? {} : { currentSong: added, currentTime: 0, duration: 0 })
}

/** Makes a song the next one. If it is in the queue already, it moves. */
export const addNext = (state, song) => {
  if (!song) return { ...state, error: 'No song provided' }
  if (!state.currentSong) return addLast(state, song)
  const added = normalizeSong(song)
  const id = currentId(state)
  if (added.id === id) return state
  return withQueue(state, insertAfter(without(state.queue, added.id), id, added), insertAfter(without(state.originalPlaylist, added.id), id, added))
}

/** Removes a song. If it is the current one, the player moves on to the song after it, or stops at the end. */
export const removeAt = (state, index) => {
  const removed = state.queue[index]
  if (!removed) return { ...state, error: 'Invalid queue index' }
  const id = createSongId(removed)
  const queue = without(state.queue, id)
  const originalPlaylist = without(state.originalPlaylist, id)
  if (id !== currentId(state)) return withQueue(state, queue, originalPlaylist)

  const following = queue[index]
  return withQueue(state, queue, originalPlaylist, {
    currentSong: following || queue[0] || null,
    isPlaying: state.isPlaying && !!following,
    currentTime: 0,
    duration: 0,
  })
}

export const move = (state, { from, to }) => {
  if (!state.queue[from] || !state.queue[to]) return { ...state, error: 'Invalid queue index' }
  const queue = [...state.queue]
  queue.splice(to, 0, ...queue.splice(from, 1))
  // Moving a shuffled song says nothing about the order from before
  return withQueue(state, queue, state.isShuffled ? state.originalPlaylist : queue)
}

/** Keeps only the song that is playing. */
export const clear = (state) => {
  const queue = state.currentSong ? [state.currentSong] : []
  return withQueue(state, queue, queue)
}

/** Takes over a saved state: from the last visit, or from another device. Without a song, it empties the player. */
export const resume = (state, { song = null, queue = [], originalIds = [], isShuffled = false, currentTime = 0, isPlaying = false } = {}) => {
  const currentSong = song && normalizeSong(song)
  let songs = once(queue.map(normalizeSong))
  if (currentSong && findSongIndex(songs, currentSong.id) === -1) songs = [currentSong, ...songs]
  const before = originalIds.map((id) => songs[findSongIndex(songs, id)]).filter(Boolean)
  const original = isShuffled ? once([...before, ...songs]) : songs
  return withQueue(state, songs, original, { currentSong, isShuffled, currentTime, isPlaying: isPlaying && !!currentSong, duration: 0, isSkipping: false })
}
