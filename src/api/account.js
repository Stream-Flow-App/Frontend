import { api, explain, WITH_FILE } from './client'
import { forgetUser, storedUser, storeUser } from './storedUser'

const BUSY = 'Server error. Please try again later.'

export const registerUser = async ({ username, email, password }) => {
  try {
    const { data } = await api.post('/api/users/register', { username, email, password })
    return storeUser(data.data)
  } catch (error) {
    throw explain(error, 'Registration failed. Please try again.', { 409: 'Email or username already exists. Please try different credentials.', 500: BUSY })
  }
}

export const loginUser = async ({ email, password }, remember) => {
  try {
    const { data } = await api.post('/api/users/login', { email, password, ...(remember && { remember: 'on' }) })
    return storeUser(data.data)
  } catch (error) {
    throw explain(error, 'Login failed. Please try again.', { 401: 'Invalid email or password. Please try again.', 500: BUSY })
  }
}

/** Signing out always works here, also when the server cannot be reached. */
export const logoutUser = async () => {
  try {
    await api.get('/api/users/logout')
  } catch {
    // The client has logged it
  }
  forgetUser()
}

/** The person who is still signed in from last time, or null. */
export const resumeUser = async () => {
  const last = storedUser()
  if (!last) return null
  try {
    const { data } = await api.get('/api/users/profile/data')
    return data.user ? storeUser(data.user) : last
  } catch (error) {
    if (![401, 403].includes(error.response?.status)) return last // the server is away, not the person
    forgetUser()
    return null
  }
}

export const requestPasswordReset = async (email) => {
  try {
    return (await api.post('/api/users/forget-password', { email })).data.message || 'Reset link sent!'
  } catch (error) {
    throw explain(error, 'Failed to send reset link.')
  }
}

export const resetPassword = async (resetToken, password) => {
  try {
    return (await api.post('/api/users/reset-password', { resetToken, password })).data.message || 'Password reset successfully!'
  } catch (error) {
    throw explain(error, 'Failed to reset password.')
  }
}

export const changePassword = async (oldPassword, newPassword) => {
  try {
    return (await api.put('/api/users/change-password', { oldPassword, newPassword })).data.message
  } catch (error) {
    throw explain(error, 'Failed to change password. Please try again.')
  }
}

/** changes: { name, username, phone, profileImg }. What is left out stays as it is. Answers the whole user. */
export const updateProfile = async (changes) => {
  const form = new FormData()
  for (const [key, value] of Object.entries(changes)) {
    if (value || (key === 'phone' && value === '')) form.append(key, value)
  }
  try {
    const { data } = await api.put('/api/users/profile', form, WITH_FILE)
    return storeUser({ ...storedUser(), ...data.user })
  } catch (error) {
    throw explain(error, 'Profile update failed. Please try again.')
  }
}

/** The devices where this account is signed in. */
export const fetchSessions = async () => (await api.get('/api/users/sessions')).data.sessions

/** Signs out one device, or every other device when there is no id. */
export const endSession = async (id) => (await api.delete(id ? `/api/users/sessions/${id}` : '/api/users/sessions')).data.message
