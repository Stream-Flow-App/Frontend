import { loadAllPages } from '../utils/libraryUtils'
import { api, publicApi } from './client'
import { toList, toLists } from './shapes'

const AT = '/api/playlists'
const PAGE_SIZE = 100 // the most the server gives at once

const listIn = ({ data }) => toList(data.playlist)

export const fetchMyPlaylists = async () => {
  const load = async (page) => (await api.get(`${AT}/me`, { params: { page, limit: PAGE_SIZE } })).data
  return toLists((await loadAllPages(load, PAGE_SIZE)).playlists)
}

export const fetchPublicPlaylists = async () => toLists((await publicApi.get(`${AT}/public`)).data.playlists)
export const fetchPlaylist = async (id) => listIn(await api.get(`${AT}/${id}`))

/** playlist: { name, description, isPublic, audio } */
export const createPlaylist = async (playlist) => listIn(await api.post(AT, playlist))
export const updatePlaylist = async (id, changes) => listIn(await api.put(`${AT}/${id}`, changes))
export const deletePlaylist = (id) => api.delete(`${AT}/${id}`)

export const addSong = async (id, songId) => listIn(await api.post(`${AT}/${id}/songs`, { songId }))
export const removeSong = async (id, songId) => listIn(await api.delete(`${AT}/${id}/songs/${songId}`))

/** Puts somebody's public playlist or album in my library. */
export const clonePlaylist = async (id) => listIn(await api.post(`${AT}/clone/${id}`))
