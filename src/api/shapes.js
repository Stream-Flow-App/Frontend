// What the server sends, in the shape the pages use
import { API_BASE_URL } from '../utils/config.js'
import { mediaUrl, NO_COVER } from '../utils/media.js'
import { formatDuration } from '../utils/time.js'

/**
 * The server only streams hidden songs to people it can recognise, and an <audio> tag cannot say who it is.
 * Whoever receives a hidden song in a list is allowed to hear it, so it plays from its own file.
 */
const soundOf = ({ _id, isPrivate, status, audioUrl }) => {
  const isHidden = isPrivate || (status && status !== 'approved')
  return isHidden && /^https?:/.test(audioUrl || '') ? audioUrl : `${API_BASE_URL}/audios/stream/${_id}`
}

/** The names of a song as a list. The player's memory may still hold a song from before the lists. */
const namesOf = (list, text) => list || [text].flat().filter(Boolean)

export const toSong = (song) => song && {
  id: song._id,
  _id: song._id,
  title: song.title || 'Unknown Title',
  artist: namesOf(song.artists, song.singer).join(', ') || 'Unknown Artist',
  artists: namesOf(song.artists, song.singer),
  album: song.album || '',
  duration: formatDuration(song.duration),
  plays: song.listenTimes || 0,
  totalListenSeconds: song.totalListenSeconds || 0,
  cover: mediaUrl(song.coverImageUrl) || NO_COVER,
  url: soundOf(song),
  genre: namesOf(song.genres, song.genre).join(', '),
  genres: namesOf(song.genres, song.genre),
  category: song.category || '',
  isPrivate: song.isPrivate || false,
  status: song.status || 'approved',
  uploadedBy: song.uploadedBy,
  createdAt: song.createdAt,
}

export const toSongs = (songs) => (Array.isArray(songs) ? songs.map(toSong).filter(Boolean) : [])

/** An album or playlist. Its songs may still be only ids. */
export const toList = (list) => list && {
  ...list,
  ...(list.cover && { cover: mediaUrl(list.cover) || '' }),
  ...(Array.isArray(list.audio) && { audio: list.audio.map((song) => (song?._id ? toSong(song) : song)) }),
}

export const toLists = (lists) => (lists || []).map(toList)
