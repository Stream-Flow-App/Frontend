import { API_BASE_URL } from '../utils/config'

const ADDRESS = `${API_BASE_URL}/api/users/profile/playback`

/**
 * Save the player's song, time and queue.
 * Answers { saved, version }, or { conflict, version, lastPlayback } when another device saved later.
 * It is a fetch with keepalive, so that it still goes out while the tab closes.
 */
export const savePlayback = async (playback) => {
  try {
    const response = await fetch(ADDRESS, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      keepalive: true,
      body: JSON.stringify(playback),
    })
    return { ...(await response.json()), saved: response.ok, conflict: response.status === 409 }
  } catch (error) {
    // Saving happens in the background, so a failure waits for the next save
    console.error('Playback save error:', error)
    return { saved: false }
  }
}

/** What the account last played, on any device. Null when it cannot be read. */
export const fetchPlayback = async () => {
  try {
    const response = await fetch(ADDRESS, { credentials: 'include' })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}
