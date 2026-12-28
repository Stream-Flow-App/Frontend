// Who was signed in last, so that a visitor's page does not ask the server first. The sign-in itself is a cookie.
const KEY = 'userData'

export const isStoredUserKey = (key) => key === KEY

export const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export const storeUser = (user) => {
  localStorage.setItem(KEY, JSON.stringify(user))
  return user
}

export const forgetUser = () => localStorage.removeItem(KEY)
