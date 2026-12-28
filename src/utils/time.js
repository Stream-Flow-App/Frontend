const twoDigits = (number) => String(number).padStart(2, '0')

/** Seconds as 3:05 */
export const formatTime = (seconds) => {
  if (!seconds || !Number.isFinite(Number(seconds))) return '0:00'
  return `${Math.floor(seconds / 60)}:${twoDigits(Math.floor(seconds % 60))}`
}

/** Older songs have their length in seconds, newer ones in milliseconds. */
export const formatDuration = (length) => formatTime(length > 10000 ? length / 1000 : length)

/** 3:05 back to milliseconds, the way the server stores it */
export const durationToMs = (text) => {
  const [minutes, seconds] = String(text || '').split(':').map(Number)
  return ((minutes || 0) * 60 + (seconds || 0)) * 1000
}

export const formatDate = (date) => new Date(date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

/** Reads the length of a sound file, in milliseconds. */
export const readDuration = (file) => new Promise((resolve, reject) => {
  const audio = new Audio()
  const address = URL.createObjectURL(file)
  const done = (answer) => {
    URL.revokeObjectURL(address)
    answer()
  }
  audio.addEventListener('loadedmetadata', () => done(() => resolve(Math.floor(audio.duration) * 1000)))
  audio.addEventListener('error', () => done(() => reject(new Error('This audio file could not be read'))))
  audio.src = address
})
