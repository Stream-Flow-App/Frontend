import { api, WITH_FILE } from './client'
import { toList, toLists } from './shapes'

const AT = '/api/albums'

export const fetchPublicAlbums = async () => toLists((await api.get(`${AT}/public?t=${Date.now()}`)).data.albums)
export const fetchMyAlbums = async () => toLists((await api.get(`${AT}/me`)).data.albums)
export const fetchAlbum = async (id) => toList((await api.get(`${AT}/${id}`)).data.album)
export const createAlbum = (form) => api.post(AT, form, WITH_FILE)
export const updateAlbum = (id, form) => api.put(`${AT}/${id}`, form, WITH_FILE)
export const deleteAlbum = (id) => api.delete(`${AT}/${id}`)
