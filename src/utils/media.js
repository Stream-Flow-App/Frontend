import { API_BASE_URL } from './config.js'

/** What the server writes where there is no picture. */
const NOTHING = ['No Cover', 'No Profile Picture']

/** The full address of a picture or sound the server names, or null when it has none. */
export const mediaUrl = (path) => {
  if (!path || NOTHING.includes(path) || path.includes('default-profile')) return null
  if (/^(https?:|blob:|data:)/.test(path) || path.startsWith('/cover.svg')) return path
  const at = path.indexOf('/uploads/')
  return `${API_BASE_URL}${at > 0 ? path.slice(at) : `${path.startsWith('/') ? '' : '/'}${path}`}`
}

/**
 * Asks Cloudinary for a picture near the size it is shown at, in the best format the browser reads.
 * Any other address comes back unchanged.
 */
export const smallImage = (url, width) =>
  typeof url === 'string'
    ? url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`)
    : url

/** Shown when a song, album or playlist has no cover, or its cover does not load. */
export const NO_COVER = '/cover.svg'

export const coverOf = (item, width) => smallImage(mediaUrl(item?.cover || item?.coverImageUrl), width) || NO_COVER
