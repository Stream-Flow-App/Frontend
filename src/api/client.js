import axios from 'axios'
import { API_BASE_URL } from '../utils/config'
import { tellSignedOut } from '../utils/events'
import { forgetUser } from './storedUser'

const create = (options) => {
  const client = axios.create({ baseURL: API_BASE_URL, timeout: 10000, headers: { Accept: 'application/json' }, ...options })
  client.interceptors.response.use(undefined, (error) => {
    console.error(`${error.config?.method} ${error.config?.url} failed:`, error.response?.data || error.message)
    return Promise.reject(error)
  })
  return client
}

/** For what anybody may see. */
export const publicApi = create()

/** Says who is asking, with the sign-in cookie. */
export const api = create({ withCredentials: true })

const isSignedOut = ({ response }) =>
  response?.status === 401 || (response?.status === 403 && response.data?.message === 'Your account has been suspended.')

api.interceptors.response.use(undefined, (error) => {
  if (isSignedOut(error)) {
    forgetUser()
    tellSignedOut()
  }
  return Promise.reject(error)
})

/** The other end waits for a file as long as it takes. */
export const WITH_FILE = { timeout: 0 }

/** Turns a failed request into an error with words for the person. `words` can name them per status. */
export const explain = (error, fallback, words = {}) => {
  const { response, request } = error
  if (response) return new Error(words[response.status] || response.data?.message || fallback)
  return new Error(request ? 'Network error. Please check your internet connection.' : error.message || fallback)
}
