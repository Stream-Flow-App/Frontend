import { authApi } from './authUtils';
import { transformApiSong } from './apiUtils';

/** Songs in the shape the player and the edit form use. */
const withSongs = (data) => ({ ...data, audios: (data.audios || []).map(transformApiSong) });

/** What the server said went wrong, or a general text. */
export const problemOf = (error, otherwise) => error?.response?.data?.message || otherwise;

export const fetchAdminStats = async () => (await authApi.get('/api/admin/stats')).data;

export const fetchStaffActions = async (page = 1, limit = 20) => (await authApi.get('/api/admin/actions', { params: { page, limit } })).data;

export const fetchAdminUsers = async (search = '', page = 1, limit = 10, userType = 'users') => {
  try {
    const params = new URLSearchParams({ search, page, limit, userType });
    const response = await authApi.get(`/api/admin/users?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

export const deleteAdminUser = async (username) => {
  try {
    const response = await authApi.delete(`/api/admin/users/${encodeURIComponent(username)}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

export const fetchAdminAudios = async () => {
  try {
    const response = await authApi.get('/api/admin/audios');
    return withSongs(response.data);
  } catch (error) {
    console.error('Error fetching audios:', error);
    throw error;
  }
};

export const deleteAdminAudio = async (id, reason) => {
  try {
    const response = await authApi.delete(`/api/admin/audios/${id}`, { data: { reason } });
    return response.data;
  } catch (error) {
    console.error('Error deleting audio:', error);
    throw error;
  }
};

export const updateAdminUserBan = async (username, durationHours) => {
  try {
    const response = await authApi.put(`/api/admin/users/${encodeURIComponent(username)}/ban`, { durationHours });
    return response.data;
  } catch (error) {
    console.error('Error updating user ban:', error);
    throw error;
  }
};

export const updateAdminUserRole = async (username, role) => {
  try {
    const response = await authApi.put(`/api/admin/users/${encodeURIComponent(username)}/role`, { role });
    return response.data;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

export const fetchPendingAudios = async () => {
  try {
    const response = await authApi.get('/api/moderation/audios/pending');
    return withSongs(response.data);
  } catch (error) {
    console.error('Error fetching pending audios:', error);
    throw error;
  }
};

export const updateAudioStatus = async (id, status, reason) => {
  try {
    const response = await authApi.put(`/api/moderation/audios/${id}/status`, { status, reason });
    return response.data;
  } catch (error) {
    console.error('Error updating audio status:', error);
    throw error;
  }
};

export const fetchPendingAlbums = async () => {
  try {
    const response = await authApi.get('/api/admin/albums/pending');
    if (response.data.albums) {
      const { transformAlbum } = await import('./albumUtils');
      response.data.albums = response.data.albums.map(transformAlbum);
    }
    return response.data;
  } catch (error) {
    console.error('Error fetching pending albums:', error);
    throw error;
  }
};

export const updateAlbumStatus = async (id, status, reason) => {
  try {
    const action = status === 'approved' ? 'approve' : 'reject';
    const response = await authApi.patch(`/api/admin/album/${id}/${action}`, { reason });
    return response.data;
  } catch (error) {
    console.error(`Error updating album status (${status}):`, error);
    throw error;
  }
};
