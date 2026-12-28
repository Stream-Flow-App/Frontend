import { api, publicApi } from './client'

/** My request to become an artist, or null when I never sent one. */
export const fetchMyApplication = async () => {
  try {
    return (await api.get('/api/applications/mine')).data.application || null
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

/** application: { bio, socialLinks, portfolioLinks } */
export const sendApplication = (application) => api.post('/api/applications/apply', application)

export const fetchApplications = async () => (await api.get('/api/applications/admin')).data.applications
export const reviewApplication = (id, status, reviewNotes) => api.patch(`/api/applications/admin/${id}/review`, { status, reviewNotes })

/** message: { name, email, subject, message } */
export const sendSupportMessage = (message) => publicApi.post('/api/contact', message)
