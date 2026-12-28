import { api } from './client'
import { toLists, toSongs } from './shapes'

const userAt = (username) => `/api/admin/users/${encodeURIComponent(username)}`

export const fetchAdminStats = async () => (await api.get('/api/admin/stats')).data
export const fetchStaffActions = async (page) => (await api.get('/api/admin/actions', { params: { page, limit: 20 } })).data

/** group: 'users', 'artists' or 'mods'. Answers { users, totalPages, totalUsers }. */
export const fetchUsers = async ({ search, page, group }) =>
  (await api.get('/api/admin/users', { params: { search, page, limit: 10, userType: group } })).data
export const banUser = (username, durationHours) => api.put(`${userAt(username)}/ban`, { durationHours })
export const changeRole = (username, role) => api.put(`${userAt(username)}/role`, { role })

export const fetchAllSongs = async () => toSongs((await api.get('/api/admin/audios')).data.audios)
export const deleteAnySong = (id, reason) => api.delete(`/api/admin/audios/${id}`, { data: { reason } })

export const fetchPendingSongs = async () => toSongs((await api.get('/api/moderation/audios/pending')).data.audios)
export const fetchPendingAlbums = async () => toLists((await api.get('/api/admin/albums/pending')).data.albums)

/** status: 'approved' or 'rejected' */
export const reviewSong = (id, status, reason) => api.put(`/api/moderation/audios/${id}/status`, { status, reason })
export const reviewAlbum = (id, status, reason) => api.patch(`/api/admin/album/${id}/${status === 'approved' ? 'approve' : 'reject'}`, { reason })
