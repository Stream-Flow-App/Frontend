import { api, publicApi, WITH_FILE } from './client'
import { toLists, toSong, toSongs } from './shapes'

/** filters: { page, limit, genre, category, artist, names }, where 'all' means any. With names, the genres and artists to choose from come along. */
const fetchSongs = async (filters) => {
  const { data } = await publicApi.get('/audios', { params: filters })
  return { songs: toSongs(data.audios || data.data?.audios), totalPages: data.totalPages || 1, names: data.names }
}

/** Tries again a few times: the server may just be waking up. */
export const fetchSongsWithRetry = async (filters, tries = 3) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetchSongs(filters)
    } catch (error) {
      if (attempt === tries) throw error
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt))
    }
  }
}

/** Songs, playlists, people and albums that match. */
export const searchEverything = async (query, limit) => {
  const { data } = await publicApi.get('/audios/search', { params: { q: query, limit } })
  return { songs: toSongs(data.audios), playlists: toLists(data.playlists), users: data.users || [], albums: toLists(data.albums) }
}

export const fetchMyUploads = async () => {
  const { data } = await api.get(`/audios/mine?t=${Date.now()}`)
  return toSongs(data.audios).map((song) => ({ ...song, isUploaded: true }))
}

export const uploadSong = async (form) => toSong((await api.post('/audios/upload', form, WITH_FILE)).data.audio)
export const updateSong = async (id, form) => toSong((await api.put(`/audios/${id}`, form, WITH_FILE)).data.audio)
export const deleteSong = (id) => api.delete(`/audios/${id}`)

export const fetchFavorites = async () => toSongs((await api.get('/api/users/favorites')).data.favorites)
export const toggleFavorite = (id) => api.post(`/api/users/favorites/${id}`, {})

// Counting happens in the background; when it fails, the client has logged it and nobody needs to know
const report = (id, news) => publicApi.post(`/audios/${id}/listen`, news).catch(() => {})
export const reportPlay = (id) => report(id, { isNewPlay: true })
export const reportListening = (id, listenedSeconds) => report(id, { listenedSeconds, isNewPlay: false })

/** An artist with their public songs and albums. */
export const fetchArtist = async (username) => {
  const { data } = await publicApi.get(`/api/users/public/${username}`)
  return { artist: data.user, songs: toSongs(data.audios), albums: toLists(data.albums) }
}
