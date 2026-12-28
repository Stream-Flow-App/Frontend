/** "1 song", "4 songs" */
export const count = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`

export const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '')

export const titleCase = (text) => (text || '').trim().split(/\s+/).map(capitalize).join(' ')

/** "Amr Diab & 3 more" for a long list of artists */
export const shortArtists = (artists) => {
  const names = [...new Set((artists || '').replace(/\\?"/g, '').split(',').map((name) => name.trim()).filter(Boolean))]
  if (names.length === 0) return 'Unknown Artist'
  if (names.length > 4) return `${names.slice(0, 3).join(', ')} & ${names.length - 3} more`
  return names.length === 2 ? names.join(' & ') : names.join(', ')
}
